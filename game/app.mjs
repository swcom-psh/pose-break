import {levels, practice, createCourse, approachingWalls, template, blend, judge, playerGuide, framingHint, PoseHold} from "./pose.mjs";
import {stage, comparison, portrait, goalPreview, mirrorJoints} from "./art.mjs";
import {captureHint, demoProfile} from "./avatar.mjs";
import {easePhotoBody} from "./photo.mjs";
import {ArcadeAudio} from "./audio.mjs";
import {Camera, errorMessage} from "./camera.mjs";

const el = id => document.getElementById(id);
const camera=new Camera(el("webcam")), audio=new ArcadeAudio();
const screens=["home","setup","play","result"];
let view="home", demo=false, paused=false, round=-1, elapsed=0, resultTime=0;
const hold=new PoseHold();
let outcomes=[], ready=0, returning=false, missingSince=null;
let body=null, check=null, profile=null, deviceId="", connection=0, resultReason="";
let previous=performance.now(), lastTick=0, setupIssue="", glimpse=0;
let displayBody=null;
const setText=(id,text)=>{if(el(id).textContent!==text)el(id).textContent=text;};
let level=levels.normal, course=[];
const currentRound=()=>round<0?practice:course[round];
const currentWall=()=>currentRound().wall;
const scoringWindow=()=>round<0||level===levels.easy?2:level===levels.normal?1.65:1.35;
const continuous=()=>round>=0 && level.visibleWalls>1;
const verdictDuration=()=>continuous() ? (hold.locked ? .74 : 1.12) : 2.15;
const framing=guide=>framingHint(guide,camera.video.videoWidth,camera.video.videoHeight);
const activeAudio=()=>{void audio.unlock().then(()=>{if(view==="play"&&!paused)audio.start();});};
const difficulty=el("difficulty");
const selectedLevel=()=>levels[difficulty.querySelector("input:checked").value];
function describeDifficulty(){
  const {hint,times,visibleWalls}=selectedLevel();
  setText("difficulty-hint",hint+" · "+(visibleWalls===1?"벽 하나씩":"최대 "+visibleWalls+"개 연속")+" · "+times[0].toFixed(1)+"~"+times.at(-1).toFixed(1)+"초");
  const character=el("character-mode").value==="winter"?"겨울 캐릭터":"내 카메라 모습";
  for(const label of document.querySelectorAll(".selection"))label.textContent=selectedLevel().name+" · "+character;
}
for(const [id,option] of Object.entries(levels)){
  const label=document.createElement("label"),radio=document.createElement("input"),name=document.createElement("span");
  radio.type="radio";radio.name="difficulty";radio.value=id;radio.checked=option===level;
  name.textContent=option.name;label.append(radio,name);el("difficulty-options").append(label);
}
difficulty.addEventListener("change",describeDifficulty);describeDifficulty();
el("character-mode").addEventListener("change",describeDifficulty);
const options=el("options-modal");
for(const id of ["home-options","result-options"])el(id).onclick=()=>options.showModal();
el("options-done").onclick=()=>options.close();
const settings=document.querySelector(".topbar nav");
const topbar=document.querySelector(".topbar");
function show(name) {
  if(name!==view && view==="play") {
    const previousCanvas=el("stage");
    previousCanvas.width=previousCanvas.width;
  }
  document.body.dataset.view=name;
  const settingsHost=name==="play"?el("pause-modal").querySelector(".sheet"):topbar;
  if(settings.parentElement!==settingsHost)settingsHost.append(settings);
  if(name!=="play")el("assist").open=false;
  view=name; for(const key of screens) el(key).hidden=key!==name;
  camera.video.hidden=name==="play"&&demo;
  if(name!=="setup"){el("capture-still").hidden=true;el("capture-still").width=1;}
  const host=el(name==="play"?"play-cam":"setup-cam");
  if(camera.video.parentElement!==host){
    host.append(camera.video);
    if(camera.stream)void camera.video.play().catch(()=>{});
  }
}
function resetHold(){hold.reset();missingSince=null;}
function clearProfile(){
  profile=null;body=null;displayBody=null;check=null;
  camera.resetFigure();
  for(const id of ["portrait","target","setup-joints","play-joints"]){const c=el(id);c.getContext("2d").clearRect(0,0,c.width,c.height)}
  el("portrait").hidden=true;el("retake").hidden=true;
  el("capture-still").hidden=true;el("capture-still").width=1;
}
function home() {
  connection++;camera.stop();clearProfile();audio.stop();ready=0;returning=false;paused=false;demo=false;
  if(el("pause-modal").open)el("pause-modal").close();
  show("home");el("start").focus({preventScroll:true});
}
function setupFailure(error) {
  el("setup-cam").classList.remove("camera-ready");
  camera.stop();setupIssue=errorMessage(error);ready=0;
  setText("ready-status","카메라를 확인해 주세요");setText("ready-help",setupIssue);
  el("retry").hidden=false;
}
async function updateDevices(token) {
  const devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput");
  if(token!==connection||view!=="setup")return;
  const select=el("devices");select.replaceChildren();
  for(const [i,device] of devices.entries()) {
    const option=document.createElement("option");option.value=device.deviceId;
    option.textContent=device.label||("웹캠 "+(i+1));select.append(option);
  }
  const active=camera.stream?.getVideoTracks()[0]?.getSettings().deviceId;
  if(active){select.value=active;deviceId=active;}
  el("device-label").hidden=devices.length<2;
}
async function setup(id="") {
  const token=++connection;
  ready=0;setupIssue="";demo=false;audio.stop();show("setup");
  el("setup-cam").classList.remove("camera-ready");
  const winter=profile===demoProfile;
  setText("setup-title",winter?"캐릭터와 동작 맞추기":profile?"내 캐릭터 준비 완료":"내 캐릭터 만들기");
  el("retry").hidden=true;el("device-label").hidden=true;
  setText("ready-status","카메라 준비 중…");
  setText("ready-help","카메라 사용을 허용해 주세요. 가운데 선 한 사람의 동작을 읽습니다.");
  try {
    let opened;
    try {opened=await camera.open(id,!winter);}
    catch(error) {
      if(id && ["OverconstrainedError","NotFoundError"].includes(error.name) && token===connection) opened=await camera.open("",!winter);
      else throw error;
    }
    if(!opened||view!=="setup"||token!==connection)return;
    el("setup-cam").classList.add("camera-ready");
    if(profile?.photo)camera.photo=profile.photo;
    setText("ready-help",profile?"카메라를 정면으로 보고 얼굴과 양팔이 보이게 서 주세요.":"머리부터 발끝까지 보이게 서서 양팔을 옆으로 펴 주세요.");
    if(winter){el("portrait").hidden=false;portrait(el("portrait"),profile);}
    await updateDevices(token).catch(()=>{});
  } catch(error) {if(token===connection&&view==="setup")setupFailure(error);}
}
function playRound(carry=0) {
  elapsed=carry;resultTime=0;resultReason="";lastTick=0;resetHold();check=null;
  body=demo?template("rest"):camera.sample?.body;
  el("lost").hidden=true;el("verdict").hidden=true;
  show("play");el("play").classList.toggle("demo-play",demo);el("demo-camera").hidden=!demo;
  setText("round-label",round<0?"연습 벽":"라운드 "+(round+1)+" / "+course.length);
  const marks=el("course-marks");
  marks.replaceChildren(...course.map((_,index)=>{
    const mark=document.createElement("i");
    if(index===round)mark.className="current";
    if(index<outcomes.length)mark.className=outcomes[index]?"passed":"missed";
    return mark;
  }));
  setText("score","통과 "+outcomes.filter(Boolean).length+"개");
  setText("pose-name",currentWall().name);
  goalPreview(el("goal-preview"),currentWall());
  const next=round<0?[]:course.slice(round+1,round+level.visibleWalls);
  el("next-walls").replaceChildren(...next.map(({wall})=>{
    const label=document.createElement("li");label.textContent=wall.name;return label;
  }));
  el("upcoming").hidden=next.length===0;
  const tilt=currentWall().tilt;
  el("head-cue").hidden=tilt===undefined;
  if(tilt!==undefined)setText("head-cue",tilt<0?"고개 ↙ 왼쪽":"고개 ↘ 오른쪽");
  setText("mode-label",(demo?"자동 시범":profile===demoProfile?"겨울 캐릭터":"내 모습")+" · "+level.name);el("mode-label").classList.toggle("demo",demo);
  audio.start();audio.effect("start");glimpse=0;
}
function launch(isDemo) {
  activeAudio();outcomes=[];round=-1;paused=false;returning=false;
  level=selectedLevel();course=createCourse(level);
  clearProfile();
  if(isDemo){connection++;camera.stop();demo=true;profile=demoProfile;playRound();}
  else{
    if(el("character-mode").value==="winter")profile=demoProfile;
    void setup(deviceId);
  }
}
function finishWall() {
  const win=hold.locked;
  if(round>=0)outcomes.push(win);
  if(round>=0)el("course-marks").children[round].className=win?"passed":"missed";
  resultReason=win?(round<0?"이제 실전이에요!":"벽을 돌파했어요!"):(check?.ok?"벽이 닿기 직전에 조금 더 유지해요":(check?.hint||currentWall().hint));
  setText("verdict-title",win?"돌파!":"풍덩!");
  setText("verdict-note",resultReason);
  el("verdict").classList.toggle("miss",!win);el("verdict").hidden=false;
  setText("score","통과 "+outcomes.filter(Boolean).length+"개");
  audio.effect(win?"pass":"miss");resultTime=verdictDuration();
}
function finishGame() {
  camera.stop();clearProfile();audio.stop();audio.effect("finish");show("result");
  const total=outcomes.filter(Boolean).length;
  setText("result-tag",level.name+" · "+(demo?"자동 시범 결과":"도전 결과"));
  setText("result-heading",total===course.length?"퍼펙트 돌파!":"도전 완료!");
  setText("round-count",String(course.length));
  setText("total",String(total));setText("next",demo?"직접 도전하기":"다음 참가자 시작");
  const list=el("results-list");list.replaceChildren();
  course.forEach(({wall:w},i)=>{
    const li=document.createElement("li"),pose=document.createElement("canvas"),label=document.createElement("b"),status=document.createElement("span");
    pose.setAttribute("aria-hidden","true");label.textContent=w.name;status.textContent=outcomes[i]?"통과":"실패";
    li.classList.toggle("miss",!outcomes[i]);li.append(pose,label,status);list.append(li);goalPreview(pose,w);
  });
  el("next").focus({preventScroll:true});
}
function pause() {
  if(view!=="play"||paused)return;
  paused=true;if(!resultTime)resetHold();
  audio.stop();el("pause-modal").showModal();el("resume").focus();
}
function resume() {
  if(!paused)return;
  paused=false;el("pause-modal").close();previous=performance.now();activeAudio();
}
function toggleSound() {
  audio.enable(!audio.enabled);el("sound").setAttribute("aria-pressed",String(audio.enabled));
  el("sound").querySelector("span").textContent=audio.enabled?"사운드 켜짐":"사운드 꺼짐";activeAudio();
}
async function fullScreen() {
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    setText("toast","브라우저에서 F11을 눌러 전체 화면으로 전환하세요.");
    el("toast").hidden=false;setTimeout(()=>el("toast").hidden=true,3500);
  }
}
el("sound").onclick=toggleSound;el("fullscreen").onclick=fullScreen;el("play-fullscreen").onclick=fullScreen;
document.addEventListener("fullscreenchange",()=>{
  const label=document.fullscreenElement?"화면 축소":"전체 화면";
  el("play-fullscreen").setAttribute("aria-label",label);el("play-fullscreen").title=label;el("fullscreen").querySelector("span").textContent=label;
});
new ResizeObserver(()=>{if(view==="play")goalPreview(el("goal-preview"),currentWall());}).observe(el("goal-preview"));
el("start").onclick=()=>launch(false);el("demo").onclick=()=>launch(true);el("next").onclick=()=>launch(false);
el("setup-home").onclick=home;el("result-home").onclick=home;el("quit").onclick=home;
el("retry").onclick=()=>void setup(deviceId);el("devices").onchange=e=>void setup(e.target.value);
el("retake").onclick=()=>{
  connection++;clearProfile();ready=0;camera.anchor=null;camera.locked=false;setText("setup-title","내 캐릭터 만들기");
};
el("pause").onclick=pause;el("resume").onclick=resume;
el("pause-modal").addEventListener("cancel",e=>{e.preventDefault();resume();});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
document.addEventListener("keydown",e=>{
  if(options.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==="SELECT")return;
  if(e.key.toLowerCase()==="m"){toggleSound();return;}
  if(e.key.toLowerCase()==="f"){e.preventDefault();void fullScreen();return;}
  if(e.code==="Space" && !["INPUT","SUMMARY","BUTTON"].includes(e.target.tagName) && !settings.contains(e.target) && (view==="play"||["home","result"].includes(view))){
    if(paused && e.target.id==="quit")return;
    e.preventDefault();
    if(paused)resume();else if(view==="play")pause();else launch(false);
  } else if(e.key==="Escape"&&view==="play"&&!paused){e.preventDefault();pause();}
});
function acquire(now) {
  try{return camera.read(now);}
  catch(error) {
    if(view==="play"){returning=true;audio.stop();show("setup");}
    setupFailure(error);return null;
  }
}
async function takePhoto(){
  const token=connection;
  setText("ready-status","내 모습을 오리는 중…");
  setText("ready-help","잠시만 그대로 서 주세요.");
  try{
    const next=await camera.capture();
    if(token!==connection||view!=="setup")return;
    ready=0;
    if(!next){
      setText("ready-status","전신을 다시 맞춰 주세요");
      setText("ready-help","양팔을 옆으로 펴고 머리와 발이 모두 보이게 서 주세요.");
      return;
    }
    profile=next;displayBody=profile.photo.rest;camera.locked=true;camera.photo=profile.photo;
    const cutout=profile.photo.still,still=el("capture-still");
    still.width=cutout.width;still.height=cutout.height;
    still.getContext("2d").drawImage(cutout,0,0);still.hidden=false;
    el("portrait").hidden=false;el("retake").hidden=false;portrait(el("portrait"),profile);
    setText("setup-title","내 캐릭터 완성!");setText("ready-status","촬영한 모습을 확인해 주세요");
    setText("ready-help","다시 찍으려면 ‘전신 다시 촬영’을 누르세요.");audio.effect("tick");
  }catch(error){if(token===connection&&view==="setup")setupFailure(error);}
}
function updateSetup(now) {
  if(camera.capturing)return;
  const oldFrame=camera.frameAt;
  const sample=acquire(now);
  if(!camera.active||setupIssue)return;
  if(!sample){
    if(now-camera.frameAt>1500)ready=0;
    return;
  }
  let issue=sample.issue||"";
  mirrorJoints(el("setup-joints"),sample,camera.video);
  if(profile===demoProfile && sample.body)portrait(el("portrait"),profile,sample.body);
  if(!issue && !profile)issue=captureHint(camera.marks);
  if(!issue && sample.estimated)issue="얼굴과 양손이 보이게 서 주세요.";
  if(issue){
    ready=0;
    el("capture-still").hidden=true;
    setText("ready-status",profile?"얼굴과 양손을 보여 주세요":"머리부터 발끝까지 보여 주세요");
    setText("ready-help",issue);return;
  }
  const gap=(now-oldFrame)/1000;
  ready=gap>1.5 || sample.changedSubject ? 0 : ready+Math.min(.35,gap);
  if(!profile){
    setText("ready-status","전신 촬영까지 "+Math.max(1,Math.ceil(1.6-ready)));
    setText("ready-help","얼굴은 정면으로, 양팔은 몸에서 떼고 잠시 멈춰 주세요.");
    if(ready>=1.6){
      void takePhoto();
    }
    return;
  }
  setText("ready-status",(returning?"게임 재개까지 ":"연습 시작까지 ")+Math.max(1,Math.ceil(2.5-ready)));
  setText("ready-help",framing(playerGuide(sample,currentWall().id))||(profile===demoProfile?"카메라를 정면으로 보세요. 내 팔을 들면 캐릭터도 같은 쪽 팔을 들어요.":"이제 얼굴과 양손만 보이면 됩니다. 그대로 있으면 시작해요."));
  if(ready>=2.5){
    camera.locked=true;
    if(returning){returning=false;resetHold();show("play");audio.start();}
    else playRound();
  }
}
function updatePlay(now,dt) {
  const {wall,seconds:length}=currentRound();
  let issue="",fresh=false;
  if(!resultTime){
    if(demo){
      body=blend(template("rest"),template(round===2?"rest":wall.id),Math.max(0,Math.min(1,(elapsed-.5)/.75)));
      fresh=true;
    }else{
      fresh=!!acquire(now);
      if(view!=="play")return;
      const sample=camera.sample;
      issue=now-camera.frameAt>550?"카메라 영상을 기다리고 있어요":sample?.issue||"";
      if(!issue && !sample?.body)issue="카메라를 정면으로 봐 주세요.";
      if(!issue && wall.tilt!==undefined && !sample.body.face)issue="양쪽 눈이 보이게 얼굴을 카메라 쪽으로 돌려 주세요.";
      body=sample?.body||null;
    }
    missingSince=issue?(missingSince??now):null;
    const waiting=issue && (now-missingSince>=200 || now-camera.frameAt>550);
    el("lost").hidden=!waiting;
    check=!issue&&body?judge(body,wall.id):null;
    if(fresh && length-elapsed<=scoringWindow())hold.update(Boolean(check?.ok&&(demo||!camera.sample.estimated)),now);
    if(!waiting){
      elapsed=Math.min(length,elapsed+dt);
      const countdown=Math.ceil(length-elapsed);
      if(countdown!==lastTick && countdown<=3 && countdown>0)audio.effect("tick");
      lastTick=countdown;
      if(elapsed>=length)finishWall();
    }
  }else{
    resultTime-=dt;
    if(resultTime<=0){
      if(round===course.length-1){finishGame();return;}
      const carry=continuous()?verdictDuration()-resultTime:0;
      round++;playRound(carry);return;
    }
  }
  const remaining=Math.max(0,length-elapsed),outcome=resultTime>0?(hold.locked?"pass":"miss"):null;
  const after=outcome?verdictDuration()-resultTime:0;
  el("verdict").hidden=!outcome || (outcome==="miss" && after<.44);
  setText("clock",outcome?(hold.locked?"통과":"입수"):remaining.toFixed(1)+"초");
  const alignHint=check?.ok && remaining>scoringWindow()?"좋아요! 그 자세를 유지해요":check?.hint;
  setText("feedback",outcome?resultReason:hold.locked?"자세 성공!":issue && !el("lost").hidden?issue:glimpse<.65?wall.hint:alignHint||wall.hint);
  if(!issue)glimpse+=dt;
  el("meter").style.transform="scaleX("+Math.min(1,hold.seconds/.4)+")";
  const line=round<0?[{wall,remaining}]:approachingWalls(course,round,elapsed+after,level.visibleWalls);
  displayBody=demo?body:easePhotoBody(displayBody,body,dt);
  stage(el("stage"),{profile,wall,body:displayBody,live:camera.figure,check,line,outcome,after});
  if(el("assist").open){
    comparison(el("target"),profile,wall,displayBody,check,camera.figure);
    if(!demo)mirrorJoints(el("play-joints"),now-camera.frameAt<550?camera.sample:null,camera.video,check);
  }
}
function frame(now) {
  const dt=Math.min(.18,Math.max(0,(now-previous)/1000));previous=now;
  if(!document.hidden){
    if(view==="setup")updateSetup(now);
    else if(view==="play"&&!paused)updatePlay(now,dt);
  }
  requestAnimationFrame(frame);
}
window.addEventListener("pagehide",home);
document.getElementById("boot-message")?.remove();
requestAnimationFrame(frame);
