import {walls, levels, practice, createCourse, approachingWalls, template, blend, hasLegs, judge, playerGuide, framingHint, PoseHold, gateTiming, wallAward, easeBody} from "./pose.mjs";
import {stage, comparison, portrait, goalPreview, lobbyPreview} from "./art.mjs";
import {winterProfile} from "./avatar.mjs";
import {racers,selectRacer,randomRacer} from "./winter-player.mjs";
import {ArcadeAudio} from "./audio.mjs";
import {Camera, errorMessage} from "./camera.mjs";

import {matchStats,recordScore,resultTitle} from "./match.mjs";

const el = id => document.getElementById(id);
const camera=new Camera(el("webcam")), audio=new ArcadeAudio();
const screens=["home","setup","play","result"];
let view="home", demo=false, paused=false, round=-1, elapsed=0, resultTime=0;
const hold=new PoseHold();
let outcomes=[], ready=0, returning=false, missingSince=null;
let body=null, check=null, deviceId="", connection=0, resultReason="";
let previous=performance.now(), lastStep=-1, setupIssue="", glimpse=0;
let displayBody=null,demoStart=null,demoCarry=0;
const setText=(id,text)=>{if(el(id).textContent!==text)el(id).textContent=text;};
let level=levels.normal, course=[], fullCourse=false, legsReady=0;
const movementRange=()=>el("movement-range").querySelector("input:checked").value;
const rangeCopy={
  auto:"발목까지 보이면 전신 코스, 상체만 보이면 팔 코스로 시작해요.",
  full:"무릎과 양쪽 발목까지 보이게 서 주세요. 다리 자세도 점수에 들어가요.",
  upper:"얼굴과 양팔로 플레이해요. 앉아서도 참여할 수 있어요."
};
let player=0,firstResults=[];
const activeRange=()=>player===2?(fullCourse?"full":"upper"):movementRange();
function selectCourse(full){
  if(player===2)return;
  fullCourse=full;
  course=createCourse(level,Math.random,full);
}
const currentRound=()=>round<0?practice:course[round];
const currentWall=()=>currentRound().wall;
let verdict=null;
const gradeName={perfect:"퍼펙트",pass:"통과",miss:"실패"};
function verdictDuration(){
  if(round<0)return 1.05;
  return verdict?.grade==="miss" ? .88 : currentRound().beat;
}
const score=()=>outcomes.reduce((sum,wall)=>sum+wall.points,0);
const framing=guide=>framingHint(guide,camera.video.videoWidth,camera.video.videoHeight);
const activeAudio=()=>{void audio.unlock().then(()=>{if(view==="play"&&!paused)audio.start();});};
const difficulty=el("difficulty");
const selectedLevel=()=>levels[difficulty.querySelector("input:checked").value];
function describeDifficulty(){
  const {name,hint,bpm,visibleWalls}=selectedLevel();
  setText("difficulty-hint",hint+" · "+bpm+" BPM · "+(visibleWalls===1?"벽 하나씩":"최대 "+visibleWalls+"개 연속"));
  const rangeName=el("movement-range").querySelector("input:checked + span").textContent;
  for(const label of document.querySelectorAll(".selection"))label.textContent=name+" · "+rangeName;

}
for(const [id,option] of Object.entries(levels)){
  const label=document.createElement("label"),radio=document.createElement("input"),name=document.createElement("span");
  radio.type="radio";radio.name="difficulty";radio.value=id;radio.checked=option===level;
  name.textContent=option.name;label.append(radio,name);el("difficulty-options").append(label);
}
difficulty.addEventListener("change",describeDifficulty);describeDifficulty();
el("movement-range").onchange=()=>{setText("range-hint",rangeCopy[movementRange()]);describeDifficulty();};
el("movement-range").onchange();
const options=el("options-modal");
for(const id of ["home-options","result-options"])el(id).onclick=()=>options.showModal();
el("options-done").onclick=el("options-close").onclick=()=>options.close();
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
}
const lobbyWalls=[...walls.filter(w=>w.legs),...walls.filter(w=>!w.legs)];
const gallery=el("pose-modal");
const duel=el("duel-modal");
const covers=new Map([...document.querySelectorAll("[data-cover]")].map(img=>[img.dataset.cover,img]));
const badges={
  fox:["북극여우",.693,.195,.315],panther:["흑표범",.695,.187,.285],
  panda:["레서판다",.698,.18,.313],bunny:["눈토끼",.682,.192,.316]
};
function racerPicker(group,initial,changed){
  let choice=initial;
  const status=document.createElement("span");
  status.setAttribute("role","status");
  status.className="visually-hidden";
  function pick(next){
    choice=next;
    for(const button of group.querySelectorAll("[data-racer]")){
      button.setAttribute("aria-pressed",String(button.dataset.racer===next));
    }
    status.textContent=badges[next][0]+" 선택";
  }
  for(const id of [...racers,"random"]){
    const btn=document.createElement("button"),random=id==="random";
    btn.type="button";btn.dataset.racer=id;
    if(random){
      btn.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 8h3q4 0 8 7l2 3q4 6 7 6h4m-5-5 5 5-5 5M4 24h3q3 0 6-5m5-7q3-4 6-4h4m-5-5 5 5-5 5" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>';
    }else{
      const face=document.createElement("canvas"),img=covers.get(id);
      face.width=face.height=160;face.setAttribute("aria-hidden","true");
      const [,x,y,scale]=badges[id];
      function draw(){
        const side=scale*img.naturalHeight;
        face.getContext("2d").drawImage(img,x*img.naturalWidth-side/2,y*img.naturalHeight-side/2,side,side,0,0,160,160);
      }
      if(img.naturalWidth)draw();else img.addEventListener("load",draw,{once:true});
      btn.append(face);
    }
    btn.append(random?"랜덤":badges[id][0]);
    btn.onclick=()=>{
      pick(random?randomRacer(choice):id);
      changed?.(choice);
    };
    group.append(btn);
  }
  group.append(status);
  pick(initial);
  return {pick,get selected(){return choice;}};
}
const solo=racerPicker(el("pick-solo"),racers[0],id=>{
  el("key-art").removeAttribute("id");
  for(const [key,img] of covers)img.hidden=key!==id;
  covers.get(id).id="key-art";
  selectRacer(id);first.pick(id);
  if(second.selected===id)second.pick(racers.find(key=>key!==id));
  showLobbyPose();
});
const first=racerPicker(el("pick-first"),racers[0]);
const second=racerPicker(el("pick-second"),racers[1]);
el("racers-atlas").addEventListener("load",()=>{if(gallery.open)showLobbyPose();});
el("duel").onclick=()=>{
  setText("duel-level",selectedLevel().name+" · "+el("movement-range").querySelector("input:checked + span").textContent);
  setText("match-guide",movementRange()==="auto"?"1P의 준비 자세로 두 사람의 코스가 정해져요. 2P는 잠시 카메라 옆에 서 주세요.":"카메라 앞에 1P만 서 주세요. 첫 경기가 끝나면 자리를 바꿔요.");
  duel.showModal();
};
el("duel-close").onclick=()=>duel.close();
el("duel-start").onclick=()=>{duel.close();launch(false,1);};
let lobbyIndex=0;
function showLobbyPose(step=0){
  lobbyIndex=(lobbyIndex+step+lobbyWalls.length)%lobbyWalls.length;
  const wall=lobbyWalls[lobbyIndex];
  setText("lobby-name",wall.name);setText("pose-index",(lobbyIndex+1)+" / "+lobbyWalls.length);
  goalPreview(el("lobby-pose"),wall);
  if(gallery.open){
    setText("pose-title",wall.name);
    setText("pose-count",(wall.legs?"전신":"상체")+" · "+(lobbyIndex+1)+" / "+lobbyWalls.length);
    setText("pose-tip",wall.hint);
    lobbyPreview(el("study-canvas"),wall);
  }
}
el("pose-prev").onclick=el("study-prev").onclick=()=>showLobbyPose(-1);
el("pose-next").onclick=el("study-next").onclick=()=>showLobbyPose(1);
el("pose-open").onclick=()=>{gallery.showModal();showLobbyPose();};
el("pose-close").onclick=()=>gallery.close();
gallery.addEventListener("keydown",event=>{
  if(event.key==="ArrowRight"||event.key==="ArrowLeft"){
    event.preventDefault();showLobbyPose(event.key==="ArrowRight"?1:-1);
  }
});
new ResizeObserver(()=>{if(gallery.open)showLobbyPose();}).observe(el("study-canvas"));
el("ice-surface").addEventListener("load",()=>{if(gallery.open)showLobbyPose();});
new ResizeObserver(()=>{if(view==="home")showLobbyPose();}).observe(el("lobby-pose"));
showLobbyPose();
function resetHold(){hold.reset();missingSince=null;}
function resetCharacter(){
  body=null;displayBody=null;check=null;
  for(const id of ["portrait","target"]){const c=el(id);c.width=c.width;}
}
function home() {
  player=0;firstResults=[];course=[];
  connection++;camera.stop();resetCharacter();audio.stop();ready=0;returning=false;paused=false;demo=false;
  if(el("pause-modal").open)el("pause-modal").close();
  selectRacer(solo.selected);
  show("home");showLobbyPose();el("start").focus({preventScroll:true});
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
  ready=0;legsReady=0;setupIssue="";demo=false;displayBody=null;audio.stop();show("setup");
  portrait(el("portrait"),winterProfile);
  el("setup-cam").classList.remove("camera-ready");
  setText("ready-player",player?player+"P 준비 · "+level.name:"경기 준비");
  setText("setup-title",player===2?"2P 차례예요":"카메라 맞추기");
  el("retry").hidden=true;el("device-label").hidden=true;
  setText("ready-status","카메라 준비 중…");
  setText("ready-help","카메라 사용을 허용해 주세요. 처음에는 동작 인식 파일을 불러오는 데 시간이 걸려요.");
  try {
    let opened;
    try {opened=await camera.open(id);}
    catch(error) {
      if(id && ["OverconstrainedError","NotFoundError"].includes(error.name) && token===connection) opened=await camera.open("");
      else throw error;
    }
    if(!opened||view!=="setup"||token!==connection)return;
    el("setup-cam").classList.add("camera-ready");
    setText("ready-help",rangeCopy[activeRange()]);
    portrait(el("portrait"),winterProfile);
    await updateDevices(token).catch(()=>{});
  } catch(error) {if(token===connection&&view==="setup")setupFailure(error);}
}
function showTarget(wall,label){
  setText("cue-label",label);setText("pose-name",wall.name);
  goalPreview(el("goal-preview"),wall);
  el("head-cue").hidden=wall.tilt===undefined&&!wall.legs;
  if(wall.legs)setText("head-cue",wall.legHint);
  if(wall.tilt!==undefined)setText("head-cue",wall.tilt<0?"고개 ↙ 왼쪽":"고개 ↘ 오른쪽");
}
function targetOnCard(){return verdict&&course[round+1]?course[round+1].wall:currentWall();}
function showScore(){
  setText("score",score()+"점");
  const combo=outcomes.at(-1)?.combo||0;
  el("combo").hidden=combo<2;setText("combo",combo+" 콤보");
  el("duel-live").hidden=!player;
  if(player===1)setText("duel-live","1P");
  if(player===2){
    const {margin}=matchStats(firstResults,outcomes);
    setText("duel-live",!outcomes.length?"2P · 1P 기록 "+firstResults.reduce((n,r)=>n+r.points,0)+"점":
      "2P · "+(margin===0?"동점":Math.abs(margin)+"점 "+(margin>0?"앞섬":"뒤짐")));
  }
}
function playRound(carry=0) {
  elapsed=carry;resultTime=0;resultReason="";verdict=null;resetHold();check=null;
  demoCarry=carry;
  demoStart=demo?(displayBody||template("rest")):null;
  body=demo?demoStart:camera.sample?.body;
  el("lost").hidden=true;el("verdict").hidden=true;
  show("play");
  setText("round-label",round<0?"연습 벽":"라운드 "+(round+1)+" / "+course.length);
  const marks=el("course-marks");
  marks.replaceChildren(...course.map((_,index)=>{
    const mark=document.createElement("i");
    if(index===round)mark.className="current";
    if(index<outcomes.length)mark.className=outcomes[index].grade==="miss"?"missed":"passed";
    return mark;
  }));
  showScore();showTarget(currentWall(),round===course.length-1?"마지막 벽":"이번 자세");
  el("runway").style.setProperty("--zone",100*(1-3/currentRound().beats)+"%");
  const next=round<0?[]:course.slice(round+1,round+level.visibleWalls);
  el("next-walls").replaceChildren(...next.map(({wall})=>{
    const label=document.createElement("li");label.textContent=wall.name;return label;
  }));
  el("upcoming").hidden=next.length===0;
  setText("mode-label",(demo?"시범 · ":"")+level.name+" · "+(fullCourse?"전신":"상체"));
  audio.start();glimpse=0;
}
function launch(isDemo,turn=0) {
  activeAudio();outcomes=[];lastStep=-1;round=-1;paused=false;returning=false;
  player=turn;
  selectRacer([solo,first,second][turn].selected);
  if(turn!==2){firstResults=[];level=selectedLevel();course=[];fullCourse=false;}
  resetCharacter();
  if(isDemo){connection++;camera.stop();demo=true;selectCourse(movementRange()!=="upper");playRound();}
  else void setup(deviceId);
}
function finishWall() {
  verdict=wallAward(hold.grade(elapsed*1000),outcomes.at(-1)?.combo||0);
  const {grade,combo,points}=verdict,win=grade!=="miss";
  if(round>=0){
    outcomes.push(verdict);el("course-marks").children[round].className=win?"passed":"missed";
  }
  resultReason=round<0?"이제 실전이에요!":win?"+"+points+"점"+(combo>1?" · "+combo+" 콤보":""):(check?.hint||currentWall().hint);
  setText("verdict-title",grade==="perfect"?"퍼펙트!":win?"돌파!":"미스!");
  setText("verdict-note",resultReason);el("verdict").className="verdict "+grade;el("verdict").hidden=false;
  showScore();audio.effect(grade);resultTime=verdictDuration();
  if(course[round+1]){
    showTarget(course[round+1].wall,round===course.length-2?"다음 · 마지막 벽":"다음 자세");
    el("upcoming").hidden=true;
  }

}
function finishGame() {
  camera.stop();resetCharacter();audio.stop();audio.effect("finish");show("result");
  const total=outcomes.filter(w=>w.grade!=="miss").length;
  setText("final-points",String(score()));
  setText("best-combo",String(Math.max(0,...outcomes.map(w=>w.combo))));
  setText("result-tag",level.name+" · "+(demo?"자동 시범 결과":"도전 결과"));
  setText("result-heading",resultTitle(outcomes));
  setText("round-count",String(course.length));
  setText("total",String(total));setText("next",demo?"직접 도전하기":"다음 참가자 시작");
  el("result-options").hidden=player===1;
  el("versus-score").hidden=player!==2;
  el("result-stats").hidden=player===2;
  el("score-caption").hidden=el("final-points").parentElement.hidden=player===2;
  el("match-note").hidden=demo;
  setText("round-heading",player===2?"라운드별 점수":"라운드 기록");
  setText("score-caption",player===1?"1P 점수":"최종 점수");
  if(!demo){
    const key=level.bpm+"."+(fullCourse?"full":"upper");
    let record;
    try{record=recordScore(localStorage,key,score());}catch{/* Storage is optional. */}
    setText("result-tag",level.name+" · "+(fullCourse?"전신":"상체")+(player?" · 친구와 대결":" · 도전 결과"));
    el("match-note").hidden=!player&&!record;
    if(record)setText("match-note",(record.updated?"오늘 최고 기록 경신! ":"이 기기 오늘 최고 ")+record.best+"점");
    if(player===1){
      firstResults=outcomes.slice();
      setText("result-heading","2P와 교대하세요");
      setText("match-note","2P도 같은 순서와 속도로 도전해요.");
      setText("next","2P 시작");
    }else if(player===2){
      const {a,b,margin,winner}=matchStats(firstResults,outcomes);
      setText("result-heading",winner?winner+"P 승리!":"무승부!");
      setText("first-score",a+"점");setText("second-score",b+"점");
      el("versus-score").dataset.winner=String(winner);
      setText("match-note",winner?Math.abs(margin)+"점 차이로 승부가 났어요.":"두 사람의 점수가 같아요.");
      setText("next","한 판 더 대결");
    }
  }
  const list=el("results-list");list.replaceChildren();
  course.forEach(({wall:w},i)=>{
    const li=document.createElement("li"),pose=document.createElement("canvas"),label=document.createElement("b"),status=document.createElement("span");
    pose.setAttribute("aria-hidden","true");label.textContent=w.name;status.textContent=gradeName[outcomes[i].grade]+" · "+outcomes[i].points+"점";
    if(player===2)status.textContent="1P "+firstResults[i].points+"  ·  2P "+outcomes[i].points;
    li.className=player===2?"duel-line":outcomes[i].grade;li.append(pose,label,status);list.append(li);goalPreview(pose,w);
  });
  el("next").focus({preventScroll:true});
}
function pause() {
  if(view!=="play"||paused)return;
  paused=true;if(!resultTime)hold.interrupt();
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
new ResizeObserver(()=>{if(view==="play")goalPreview(el("goal-preview"),targetOnCard());}).observe(el("goal-preview"));
el("start").onclick=()=>launch(false);el("demo").onclick=()=>launch(true);el("next").onclick=()=>launch(false,player===1?2:player===2?1:0);
el("setup-home").onclick=home;el("result-home").onclick=home;el("quit").onclick=home;
el("retry").onclick=()=>void setup(deviceId);el("devices").onchange=e=>void setup(e.target.value);
el("pause").onclick=pause;el("resume").onclick=resume;
el("pause-modal").addEventListener("cancel",e=>{e.preventDefault();resume();});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
document.addEventListener("keydown",e=>{
  if(options.open||gallery.open||duel.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==="SELECT")return;
  if(e.key.toLowerCase()==="m"){toggleSound();return;}
  if(e.key.toLowerCase()==="f"){e.preventDefault();void fullScreen();return;}
  if(e.code==="Space" && !["INPUT","SUMMARY","BUTTON"].includes(e.target.tagName) && !settings.contains(e.target) && (view==="play"||["home","result"].includes(view))){
    if(paused && e.target.id==="quit")return;
    e.preventDefault();
    if(paused)resume();else if(view==="play")pause();else if(view==="result")el("next").click();else launch(false);
  } else if(e.key==="Escape"&&view==="play"&&!paused){e.preventDefault();pause();}
});
function acquire(now) {
  try{return camera.read(now);}
  catch(error) {
    if(view==="play"){returning=true;audio.stop();show("setup");}
    setupFailure(error);return null;
  }
}
function updateSetup(now,dt) {
  const oldFrame=camera.frameAt;
  const sample=acquire(now);
  if(!camera.active||setupIssue)return;
  const measured=camera.sample?.body;
  if(measured){
    displayBody=easeBody(displayBody,measured,dt);
    portrait(el("portrait"),winterProfile,displayBody);
  }
  if(!sample){
    if(now-camera.frameAt>550){ready=0;legsReady=0;}
    return;
  }
  const mode=activeRange(),legsVisible=hasLegs(sample.body);
  const needFeet=returning?!!currentWall().legs:mode==="full";
  const issue=sample.issue||(sample.estimated?"양손이 보이게 서 주세요.":"")||
    (needFeet&&!legsVisible?"무릎과 양쪽 발목이 보이게 한 걸음 뒤로 가 주세요.":"");
  if(issue){
    ready=0;legsReady=0;setText("ready-status",needFeet&&!legsVisible?"양쪽 발목까지 보여 주세요":"얼굴과 양손을 보여 주세요");setText("ready-help",issue);return;
  }
  const gap=(now-oldFrame)/1000;
  ready=gap>.6||sample.changedSubject?0:ready+Math.min(.25,gap);
  legsReady=legsVisible&&gap<=.6&&!sample.changedSubject?legsReady+Math.min(.25,gap):0;
  setText("ready-status",(returning?"게임 재개까지 ":"연습 시작까지 ")+Math.max(1,Math.ceil(1.6-ready)));
  setText("ready-help",framing(playerGuide(sample,currentWall().id))||(mode==="auto"?(legsReady>=.65?"발목까지 인식했어요. 전신 코스를 준비해요.":rangeCopy.auto):rangeCopy[mode]));
  if(ready>=1.6){
    camera.locked=true;
    if(returning){returning=false;hold.interrupt();missingSince=null;show("play");audio.start();}
    else{selectCourse(mode==="full"||(mode==="auto"&&legsReady>=.65));playRound();}
  }
}
function playBeat(gate,at){
  const {step,beatsLeft}=gateTiming(gate,at);
  if(step===lastStep)return;
  lastStep=step;
  audio.pulse(step,gate.beat,at<gate.seconds && beatsLeft<=3 && step%2===0);
}
const beatLights=[...document.querySelectorAll(".beats i")];
function updatePlay(now,dt) {
  const gate=currentRound(),{wall,seconds:length}=gate;
  let fresh=false,issue="";
  if(demo){
    const pose=round===2?"rest":wall.id;
    const progress=(elapsed-(round<0?gate.beat*.5:demoCarry))/(gate.beat*1.3);
    body=blend(demoStart,template(pose),Math.min(1,Math.max(0,progress)));
    if(round===3)body=blend(body,template("rest"),Math.max(0,Math.min(1,(elapsed-length+.48)/.23)));
    fresh=true;
  }else{
    fresh=!!acquire(now);if(view!=="play")return;
    const sample=camera.sample;body=sample?.body;
    issue=now-camera.frameAt>550?"카메라 영상을 기다리고 있어요":sample?.issue||"";
    if(!issue && !body)issue="카메라를 정면으로 봐 주세요.";
    if(!issue && wall.legs&&!hasLegs(body))issue="무릎과 양쪽 발목을 화면 안에 넣어 주세요.";
    if(!issue && wall.tilt!==undefined && !body.face)issue="양쪽 눈이 보이게 카메라를 봐 주세요.";
  }
  if(!verdict){
    missingSince=issue?(missingSince??now):null;
    const waiting=issue && ((wall.legs&&!hasLegs(body))||now-missingSince>=200 || now-camera.frameAt>550);
    if(waiting)setText("lost",wall.legs&&!hasLegs(body)?"발목 확인 중 · 시간 멈춤":"위치 확인 중 · 시간 멈춤");
    el("lost").hidden=!waiting;check=!issue&&body?judge(body,wall.id):null;
    if(waiting){hold.interrupt();}
    else{
      elapsed=Math.min(length,elapsed+dt);
      const timing=gateTiming(gate,elapsed);
      if(fresh && timing.open)hold.update(Boolean(check?.ok&&(demo||!camera.sample.estimated)),elapsed*1000);
      playBeat(gate,elapsed);
      if(elapsed>=length)finishWall();
    }
  }else{
    resultTime-=dt;
    const carry=verdictDuration()-resultTime;
    playBeat(gate,length+carry);
    if(resultTime<=0){
      if(round===course.length-1){finishGame();return;}
      const nextElapsed=round<0?0:carry;
      round++;playRound(nextElapsed);return;
    }
  }
  const timing=gateTiming(gate,elapsed),outcome=verdict?(verdict.grade==="miss"?"miss":"pass"):null;
  const after=verdict?verdictDuration()-resultTime:0;
  el("verdict").hidden=!verdict;
  setText("clock",verdict?gradeName[verdict.grade]:timing.remaining.toFixed(1)+"초");
  const phase=verdict?"impact":timing.open?"close":"read";
  el("play").dataset.phase=phase;
  const locked=hold.locked&&!verdict;
  el("play").classList.toggle("secured",locked);
  if(!verdict)setText("cue-label",locked?"통과 확보!":round===course.length-1?"마지막 벽":"이번 자세");
  const signal=verdict?(course[round+1]?"다음 자세 준비":"도전 완료"):timing.open?["","하나","둘","셋"][timing.beatsLeft]+" · 유지!":"자세 보기";
  setText("timing-label",signal);
  for(const [i,beat] of beatLights.entries())beat.classList.toggle("on",i<timing.beatsLeft);
  el("timing-cursor").style.left=Math.min(100,100*elapsed/length)+"%";
  let hint=wall.hint;
  if(glimpse>=.55 && check){
    hint=check.hint;
    if(check.ok && round<0 && !timing.open)hint="셋·둘·하나 동안 이 자세를 유지해요";
    if(hold.locked)hint="벽이 닿을 때까지 버티면 퍼펙트!";
  }
  if(!el("lost").hidden)hint=issue;
  if(verdict)hint=course[round+1]?.wall.hint||resultReason;
  setText("feedback",hint);
  if(!issue)glimpse+=dt;
  el("meter").style.transform="scaleX("+(verdict?0:Math.min(1,hold.seconds/.4))+")";
  const line=round<0?[{wall,remaining:timing.remaining}]:approachingWalls(course,round,elapsed+after,level.visibleWalls);
  if(el("lost").hidden)displayBody=easeBody(displayBody,body,dt);
  stage(el("stage"),{profile:winterProfile,wall,body:displayBody,check,line,outcome,after,locked,perfect:verdict?.grade==="perfect"});
  if(el("assist").open)comparison(el("target"),winterProfile,targetOnCard(),displayBody,verdict?null:check);
}
function frame(now) {
  const dt=Math.min(.18,Math.max(0,(now-previous)/1000));previous=now;
  if(!document.hidden){
    if(view==="setup")updateSetup(now,dt);
    else if(view==="play"&&!paused)updatePlay(now,dt);
  }
  requestAnimationFrame(frame);
}
window.addEventListener("pagehide",home);
document.getElementById("boot-message")?.remove();
document.body.dataset.view=view;
requestAnimationFrame(frame);
