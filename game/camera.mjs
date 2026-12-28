import {JointTracker,pickPlayer} from "./pose.mjs";
let assetsPromise,modelPromise;
function loadAssets(){
  if(!assetsPromise)assetsPromise=(async()=>{
    const {FilesetResolver,PoseLandmarker}=await import("./vendor/vision_bundle.mjs");
    const embedded=globalThis.poseBreakOffline;
    const wasm=embedded
      ? await embedded.wasm(await FilesetResolver.isSimdSupported())
      : await FilesetResolver.forVisionTasks(new URL("./vendor/wasm",import.meta.url).href);
    const base=embedded
      ? {modelAssetBuffer:await embedded.model()}
      : {modelAssetPath:new URL("./assets/pose_landmarker_lite.task",import.meta.url).href};
    return {PoseLandmarker,wasm,base};
  })().catch(error=>{assetsPromise=null;throw error;});
  return assetsPromise;
}
async function detector(delegate){
  const {PoseLandmarker,wasm,base}=await loadAssets();
  return PoseLandmarker.createFromOptions(wasm,{runningMode:"VIDEO",numPoses:3,outputSegmentationMasks:false,
    minPoseDetectionConfidence:.52,minPosePresenceConfidence:.52,minTrackingConfidence:.52,baseOptions:{...base,delegate}});
}
async function loadModel(cpuOnly=false) {
  // Serialize mode changes when a camera is reopened during initialization.
  const previous=modelPromise;
  const pending=(async()=>{
    const current=previous && await previous.catch(()=>null);
    if(current && (!cpuOnly||current.delegate==="CPU"))return current;
    current?.model.close();
    if(!cpuOnly){
      try{return {model:await detector("GPU"),delegate:"GPU"};}
      catch{/* Some school PCs have WebGL disabled. */}
    }
    return {model:await detector("CPU"),delegate:"CPU"};
  })();
  modelPromise=pending;
  try{return await pending;}
  catch(error){if(modelPromise===pending)modelPromise=null;throw error;}
}
export class Camera {
  constructor(video) {
    this.video=video;
    this.tracker=new JointTracker();
    this.token=0;
    this.anchor=null;this.locked=false;
  }
  stop() {
    this.token++;
    if(this.stream) for(const track of this.stream.getTracks()) track.stop();
    this.stream=null;this.video.srcObject=null;this.active=false;
    this.stalledAt=null;this.lastTime=-1;this.frameAt=-Infinity;this.lastAttempt=-Infinity;
    this.anchor=null;this.locked=false;this.marks=null;
    this.tracker.reset();this.recovering=false;this.modelError=null;
    this.sample={issue:"화면 가운데에서 카메라를 봐 주세요"};
  }
  async open(id) {
    this.stop();const token=this.token;
    if(!navigator.mediaDevices?.getUserMedia) throw new Error("카메라를 사용할 수 없어요. Chrome이나 Edge에서 게임의 HTTPS 주소를 열어 주세요.");
    const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{
      width:{ideal:640},height:{ideal:360},frameRate:{ideal:24,max:30},
      ...(id?{deviceId:{exact:id}}:{facingMode:"user"})}});
    if(token!==this.token){stream.getTracks().forEach(track=>track.stop());return false;}
    this.stream=stream;this.video.srcObject=stream;
    try {
      await this.video.play();
      if(token!==this.token)return false;
      const {model,delegate}=await loadModel();
      if(token!==this.token)return false;
      this.model=model;this.delegate=delegate;this.active=true;
      return true;
    } catch(error) {if(token===this.token)this.stop();throw error;}
  }
  read(now) {
    if(this.modelError)throw this.modelError;
    if(!this.active||this.recovering)return;
    if(this.stream.getVideoTracks()[0]?.readyState==="ended") throw new Error("카메라 연결이 끊겼어요. 웹캠을 확인하고 다시 연결해 주세요.");
    if(this.video.readyState<2||this.video.currentTime===this.lastTime){
      this.stalledAt??=now;
      if(now-this.stalledAt>=5000)throw new Error("카메라 영상이 멈췄어요. 웹캠을 확인하고 ‘다시 연결’을 눌러 주세요.");
      return;
    }
    this.stalledAt=null;
    if(now-this.lastAttempt<32)return;
    this.lastTime=this.video.currentTime;this.lastAttempt=now;
    const consume=result=>{
      const selected=pickPlayer(result.landmarks,this.anchor,this.locked);
      this.marks=selected.marks||null;
      if(!this.marks){this.tracker.reset();this.sample={issue:selected.issue};return;}
      this.anchor=selected.anchor;
      if(selected.changed)this.tracker.reset();
      this.sample=this.tracker.read(this.marks,this.video.videoWidth,this.video.videoHeight,now);
      this.sample.changedSubject=!!selected.changed;
    };
    try{this.model.detectForVideo(this.video,this.nextTimestamp(now),consume);}
    catch(error){
      if(this.delegate!=="GPU")throw error;
      const token=this.token;
      this.recovering=true;
      void loadModel(true).then(({model,delegate})=>{
        if(this.token===token){this.model=model;this.delegate=delegate;this.recovering=false;}
      }).catch(failure=>{if(this.token===token)this.modelError=failure;});
      return;
    }
    this.frameAt=now;
    return this.sample;
  }
  nextTimestamp(now){
    this.modelTimestamp=Math.max(now,(this.modelTimestamp??-1)+1);
    return this.modelTimestamp;
  }
}
export function errorMessage(error) {
  const messages={
    NotAllowedError:"주소창의 카메라 권한을 허용하고 ‘다시 연결’을 눌러 주세요.",
    NotFoundError:"웹캠을 노트북에 연결하고 ‘다시 연결’을 눌러 주세요.",
    NotReadableError:"카메라를 사용 중인 다른 앱을 닫고 다시 연결해 주세요.",
    OverconstrainedError:"선택한 웹캠을 찾을 수 없어요. 연결을 확인해 주세요."
  };
  return messages[error.name] || (error.message?.match(/[가-힣]/) ? error.message : "동작 인식에 필요한 파일을 열지 못했어요. 인터넷 연결을 확인하고 ‘다시 연결’을 눌러 주세요.");
}
