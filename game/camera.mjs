import {JointTracker,pickPlayer} from "./pose.mjs";
import {captureHint,captureProfile} from "./avatar.mjs";
import {makePhotoRig} from "./photo.mjs";
import {liveFigure} from "./foreground.mjs";

let assetsPromise,modelPromise,photoModelPromise;
function loadAssets(){
  if(!assetsPromise)assetsPromise=(async()=>{
    const {FilesetResolver,PoseLandmarker}=await import("./vendor/vision_bundle.mjs");
    const embedded=globalThis.poseBreakOffline;
    const wasm=embedded
      ? await embedded.wasm(await FilesetResolver.isSimdSupported())
      : await FilesetResolver.forVisionTasks("./vendor/wasm");
    const base=embedded
      ? {modelAssetBuffer:await embedded.model()}
      : {modelAssetPath:"./assets/pose_landmarker_lite.task"};
    return {PoseLandmarker,wasm,base};
  })().catch(error=>{assetsPromise=null;throw error;});
  return assetsPromise;
}
async function detector(mode,delegate,withMasks=true){
  const {PoseLandmarker,wasm,base}=await loadAssets();
  return PoseLandmarker.createFromOptions(wasm,{runningMode:mode,numPoses:3,outputSegmentationMasks:withMasks,
    minPoseDetectionConfidence:.52,minPosePresenceConfidence:.52,minTrackingConfidence:.52,baseOptions:{...base,delegate}});
}
async function loadModel(withMasks,cpuOnly=false) {
  // Serialize mode changes when a camera is reopened during initialization.
  const previous=modelPromise;
  const pending=(async()=>{
    const current=previous && await previous.catch(()=>null);
    if(current && current.withMasks===withMasks && (!cpuOnly||current.delegate==="CPU"))return current;
    current?.model.close();
    if(!withMasks&&!cpuOnly){
      try{return {model:await detector("VIDEO","GPU",false),withMasks,delegate:"GPU"};}
      catch{/* Some school PCs have WebGL disabled. */}
    }
    return {model:await detector("VIDEO","CPU",withMasks),withMasks,delegate:"CPU"};
  })();
  modelPromise=pending;
  try{return await pending;}
  catch(error){if(modelPromise===pending)modelPromise=null;throw error;}
}
function loadPhotoModel(){
  if(!photoModelPromise)photoModelPromise=detector("IMAGE","CPU").catch(error=>{photoModelPromise=null;throw error;});
  return photoModelPromise;
}
export class Camera {
  constructor(video) {
    this.video=video;
    this.tracker=new JointTracker();
    this.token=0;
    this.frame=document.createElement("canvas");
    this.frameContext=this.frame.getContext("2d",{willReadFrequently:true});
    this.anchor=null;this.locked=false;
  }
  stop() {
    this.token++;
    if(this.stream) for(const track of this.stream.getTracks()) track.stop();
    this.stream=null;this.video.srcObject=null;this.active=false;
    this.lastTime=-1;this.frameAt=-Infinity;this.lastAttempt=-Infinity;
    this.frameContext.clearRect(0,0,this.frame.width,this.frame.height);
    this.anchor=null;this.locked=false;this.marks=null;
    this.tracker.reset();this.recovering=false;this.modelError=null;
    this.resetFigure();
    this.sample={issue:"화면 가운데에서 카메라를 봐 주세요"};
  }
  resetFigure(){
    this.photo=null;this.figure=null;this.matteCache={};
    this.colorFrame=null;
  }
  async open(id,withMasks=true) {
    this.stop();const token=this.token;
    if(!navigator.mediaDevices?.getUserMedia) throw new Error("로컬 실행 파일로 게임을 열어 주세요.");
    const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{
      width:{ideal:1280},height:{ideal:720},frameRate:{ideal:24,max:30},
      ...(id?{deviceId:{exact:id}}:{facingMode:"user"})}});
    if(token!==this.token){stream.getTracks().forEach(track=>track.stop());return false;}
    this.stream=stream;this.video.srcObject=stream;
    try {
      await this.video.play();
      const {model,delegate}=await loadModel(withMasks);
      if(token!==this.token)return false;
      this.model=model;this.delegate=delegate;this.active=true;
      return true;
    } catch(error) {if(token===this.token)this.stop();throw error;}
  }
  read(now) {
    if(this.modelError)throw this.modelError;
    if(!this.active||this.capturing||this.recovering)return;
    if(this.stream.getVideoTracks()[0]?.readyState==="ended") throw new Error("카메라 연결이 끊겼어요. 웹캠을 확인하고 다시 연결해 주세요.");
    if(this.video.readyState<2||this.video.currentTime===this.lastTime||now-this.lastAttempt<32)return;
    this.lastTime=this.video.currentTime;this.lastAttempt=now;
    // Keep inference bounded while the display uses the original camera resolution.
    const factor=Math.min(1,640/Math.max(this.video.videoWidth,this.video.videoHeight));
    const width=Math.max(1,Math.round(this.video.videoWidth*factor));
    const height=Math.max(1,Math.round(this.video.videoHeight*factor));
    if(this.frame.width!==width || this.frame.height!==height) {
      this.frame.width=width;
      this.frame.height=height;
    }
    let color=this.video;
    if(this.photo){
      const scale=Math.min(1,960/Math.max(this.video.videoWidth,this.video.videoHeight));
      const cw=Math.round(this.video.videoWidth*scale),ch=Math.round(this.video.videoHeight*scale);
      if(this.colorFrame?.width!==cw||this.colorFrame.height!==ch){
        this.colorFrame=document.createElement("canvas");this.colorFrame.width=cw;this.colorFrame.height=ch;
      }
      color=this.colorFrame;color.getContext("2d").drawImage(this.video,0,0,cw,ch);
    }
    this.frameContext.drawImage(color,0,0,width,height);
    const consume=result=>{
      const selected=pickPlayer(result.landmarks,this.anchor,this.locked);
      this.marks=selected.marks||null;
      if(!this.marks){this.tracker.reset();this.sample={issue:selected.issue};return;}
      this.anchor=selected.anchor;
      if(selected.changed)this.tracker.reset();
      this.sample=this.tracker.read(this.marks,this.video.videoWidth,this.video.videoHeight,now);
      this.sample.changedSubject=!!selected.changed;
      if(this.photo){
        const index=result.landmarks.indexOf(this.marks);
        const live=liveFigure(color,this.marks,result.segmentationMasks?.[index],this.photo,this.matteCache);
        if(live)this.figure=live;
      }
    };
    try{this.model.detectForVideo(this.frame,this.nextTimestamp(now),consume);}
    catch(error){
      if(this.delegate!=="GPU")throw error;
      const token=this.token;
      this.recovering=true;
      void loadModel(false,true).then(({model,delegate})=>{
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
  async capture(){
    if(!this.active||this.capturing)return null;
    const token=this.token,anchor=this.anchor;
    const shot=document.createElement("canvas");
    const scale=Math.min(1,1280/Math.max(this.video.videoWidth,this.video.videoHeight));
    shot.width=Math.max(1,Math.round(this.video.videoWidth*scale));
    shot.height=Math.max(1,Math.round(this.video.videoHeight*scale));
    shot.getContext("2d",{willReadFrequently:true}).drawImage(this.video,0,0,shot.width,shot.height);
    this.capturing=true;
    try{
      // The frozen frame and its matte are processed once, independently
      // of the live tracking graph and the device's GPU texture readback.
      const model=await loadPhotoModel();
      if(token!==this.token)return null;
      let profile=null;
      model.detect(shot,result=>{
        const selected=pickPlayer(result.landmarks,anchor,true);
        if(!selected.marks||captureHint(selected.marks))return;
        const index=result.landmarks.indexOf(selected.marks);
        const photo=makePhotoRig(shot,selected.marks,result.segmentationMasks?.[index]);
        if(photo)profile={...captureProfile(selected.marks,shot),photo};
      });
      return profile;
    }finally{
      shot.width=1;shot.height=1;
      this.capturing=false;
    }
  }
}
export function errorMessage(error) {
  const messages={
    NotAllowedError:"주소창의 카메라 권한을 허용하고 ‘다시 연결’을 눌러 주세요.",
    NotFoundError:"웹캠을 노트북에 연결하고 ‘다시 연결’을 눌러 주세요.",
    NotReadableError:"카메라를 사용 중인 다른 앱을 닫고 다시 연결해 주세요.",
    OverconstrainedError:"선택한 웹캠을 찾을 수 없어요. 연결을 확인해 주세요."
  };
  return messages[error.name] || (error.message?.match(/[가-힣]/) ? error.message : "인식 모델을 열지 못했어요. 게임 폴더 전체를 압축 해제했는지 확인해 주세요.");
}
