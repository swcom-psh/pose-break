// Left and right always refer to the mirror image on the projector.
export const sides = ["l","r"];
export const walls = [
  {id:"t",group:"basic",name:"비행기",arms:[[180,180],[0,0]],hint:"양팔을 어깨 높이에서 옆으로 쭉!"},
  {id:"goal",group:"basic",name:"골대",arms:[[180,-90],[0,-90]],hint:"팔꿈치는 옆으로, 두 손은 위로!"},
  {id:"victory",group:"basic",name:"승리의 V",arms:[[-135,-135],[-45,-45]],hint:"양팔을 대각선 위로 활짝 펼쳐요!"},
  {id:"lowWings",group:"basic",name:"낮은 날개",arms:[[145,145],[35,35]],hint:"양팔을 펴서 사선 아래로 내려요!"},
  {id:"cheer",group:"basic",name:"만세",arms:[[-94,-94],[-86,-86]],hint:"양팔을 머리 위로 곧게 뻗어요!"},
  {id:"tray",group:"basic",name:"쟁반 들기",arms:[[96,180],[84,0]],hint:"팔꿈치는 허리 옆에, 두 손은 바깥으로!"},
  {id:"cactus",group:"basic",name:"선인장",arms:[[142,-86],[38,-94]],hint:"팔꿈치는 사선 아래로 벌리고 두 손은 위로 세워요!"},
  {id:"cross",group:"basic",name:"가슴 앞 X",arms:[[92,-30],[88,-150]],hint:"팔꿈치를 내리고 두 팔을 가슴 앞에서 X자로 겹쳐요!"},
  {id:"heart",group:"arms",name:"머리 위 하트",arms:[[-114,-22],[-66,-158]],hint:"팔꿈치를 둥글게 벌려 머리 위로 하트!"},
  {id:"archer",group:"arms",name:"활쏘기",arms:[[180,180],[0,-155]],hint:"왼팔은 옆으로 뻗고 오른손은 턱 쪽으로 당겨요!"},
  {id:"wave",group:"arms",name:"한 손 인사",arms:[[108,94],[0,-85]],hint:"왼팔은 내리고 오른팔을 접어 손을 들어요!"},
  {id:"robot",group:"arms",name:"로봇",arms:[[180,90],[0,-90]],hint:"양 팔꿈치를 벌리고 왼손은 아래, 오른손은 위!"},
  {id:"phone",group:"tilt",name:"여보세요",arms:[[-166,-44],[0,0]],tilt:-23,hint:"왼쪽 귀에 전화! 고개도 화면 왼쪽으로"},
  {id:"scales",group:"tilt",name:"기울어진 저울",arms:[[136,180],[-40,0]],tilt:22,hint:"왼팔은 낮게, 오른팔은 높게! 고개도 오른쪽으로"},
  {id:"bolt",group:"advanced",name:"번개",arms:[[-145,-145],[8,-120]],tilt:23,hint:"왼팔은 대각선, 오른팔은 접고 고개는 오른쪽!"},
  {id:"cat",group:"advanced",name:"고양이 발",arms:[[-143,82],[-37,98]],tilt:-21,hint:"팔꿈치를 올리고 손은 아래로! 고개는 왼쪽"},
  {id:"disco",group:"advanced",name:"디스코",arms:[[141,6],[-50,-50]],tilt:-22,hint:"왼손은 허리, 오른팔은 사선 위! 고개는 왼쪽"},
  {id:"compass",group:"advanced",name:"풍차",arms:[[-133,-133],[44,44]],tilt:22,hint:"왼팔은 사선 위, 오른팔은 사선 아래! 고개는 오른쪽"},
  {id:"salute",group:"advanced",name:"경례",arms:[[108,96],[-31,-147]],tilt:21,hint:"왼팔은 내리고 오른손은 관자놀이로! 고개는 오른쪽"},
  {id:"surfer",group:"advanced",name:"파도타기",arms:[[142,178],[-45,-126]],tilt:-23,hint:"왼팔은 낮게 펼치고 오른팔은 머리 위로 접어요. 고개는 왼쪽!"}
];
export const practice={wall:walls.find(w=>w.id==="t"),seconds:5.5,beat:.55,beats:10,startBeat:0};
export const levels={
  easy:{name:"쉬움",bpm:100,beats:[10,9,8,7,6],visibleWalls:1,hint:"양팔 기본 동작",groups:["basic","basic","basic","basic","basic"]},
  normal:{name:"보통",bpm:110,beats:[9,8,7,6,5],visibleWalls:2,hint:"서로 다른 팔 동작과 고개 기울이기",groups:["basic","arms","arms","arms","tilt"]},
  hard:{name:"어려움",bpm:120,beats:[8,7,6,5,4],visibleWalls:3,hint:"빠른 팔·고개 조합",groups:["arms","tilt","advanced","advanced","advanced"]}
};

export function createCourse(level,random=Math.random){
  const used=new Set([practice.wall.id]);
  const beat=60/level.bpm;
  let startBeat=0;
  return level.groups.map((group,index)=>{
    const choices=walls.filter(w=>w.group===group && !used.has(w.id));
    const wall=choices[Math.floor(random()*choices.length)];
    used.add(wall.id);
    const beats=level.beats[index],gate={wall,seconds:beat*beats,beat,beats,startBeat};
    startBeat+=beats;return gate;
  });
}

// The same countdown follows each wall while it is in the distance, during
// feedback for the previous gate, and after it becomes the scored target.
export function approachingWalls(course,index,elapsed,visible){
  const line=[];
  let arrival=-elapsed;
  for(let i=index;i<Math.min(course.length,index+visible);i++){
    arrival+=course[i].seconds;
    line.push({wall:course[i].wall,remaining:Math.max(0,arrival),number:i+1});
  }
  return line;
}

const poses=new Map(walls.map(w=>[w.id,w]));
poses.set("rest",{arms:[[122,100],[58,80]]});
const point=(x,y)=>({x,y});
const rad=angle=>angle*Math.PI/180;
const direction=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const extend=(p,angle,len)=>point(p.x+Math.cos(rad(angle))*len,p.y+Math.sin(rad(angle))*len);
function rotate(p,pivot,angle){
  const dx=p.x-pivot.x,dy=p.y-pivot.y,c=Math.cos(rad(angle)),s=Math.sin(rad(angle));
  return point(pivot.x+dx*c-dy*s,pivot.y+dx*s+dy*c);
}
export function headRoll(body){return body?.face ? direction(body.head,body.face) : null;}

function goalFrom(actual,id){
  const pose=poses.get(id), goal={...actual};
  for(const [i,s] of sides.entries()){
    const [upper,lower]=pose.arms[i];
    const shoulder=actual[s+"s"],elbow=actual[s+"e"],wrist=actual[s+"w"];
    goal[s+"e"]=extend(shoulder,upper,distance(shoulder,elbow));
    goal[s+"w"]=extend(goal[s+"e"],lower,distance(elbow,wrist));
    if(actual[s+"f"]){
      const hand=actual[s+"f"];
      goal[s+"f"]=extend(goal[s+"w"],lower+direction(wrist,hand)-direction(elbow,wrist),distance(wrist,hand));
    }
  }
  if(pose.tilt!==undefined){
    const pivot=point((actual.ls.x+actual.rs.x)/2,(actual.ls.y+actual.rs.y)/2-.025);
    goal.head=rotate(actual.head,pivot,pose.tilt-(headRoll(actual)??0));
    goal.face=extend(goal.head,pose.tilt,.105);
  }
  return goal;
}
export function template(id){
  const body={head:point(0,-.60),face:point(.105,-.60),ls:point(-.19,-.34),rs:point(.19,-.34),
    lb:point(-.155,.02),rb:point(.155,.02)};
  for(const s of sides){
    body[s+"e"]=extend(body[s+"s"],90,.31);
    body[s+"w"]=extend(body[s+"e"],90,.30);
  }
  return goalFrom(body,id);
}
export function blend(a,b,t){
  return Object.fromEntries(Object.keys(a).map(k=>[k,point(a[k].x+(b[k].x-a[k].x)*t,a[k].y+(b[k].y-a[k].y)*t)]));
}

// Follow fast swings immediately, filtering jitter along each limb's shortest arc.
export function easeBody(previous,target,dt){
  if(!previous||!target)return target||previous;
  const result={...target};
  function follow(a,b){
    const delta=((b-a+540)%360)-180;
    return a+delta*(1-Math.exp(-dt/(Math.abs(delta)>26?.032:.062)));
  }
  for(const s of sides){
    for(const [a,b] of [["s","e"],["e","w"]]){
      const from=s+a,to=s+b;
      result[to]=extend(result[from],follow(direction(previous[from],previous[to]),direction(target[from],target[to])),distance(target[from],target[to]));
    }
  }
  if(previous.face&&target.face)result.face=extend(target.head,follow(headRoll(previous),headRoll(target)),distance(target.head,target.face));
  return result;
}

function visible(p){
  return p && (p.visibility??1)>=.48 && p.x>.005 && p.x<.995 && p.y>.005 && p.y<.995;
}
const centerPrompt="화면 가운데에서 카메라를 봐 주세요";
// Select one torso by position and apparent size. Once play starts, require continuity.
export function pickPlayer(detections,previous,locked){
  const candidates=[];
  for(const marks of detections){
    const left=marks[11],right=marks[12];
    if(!visible(left)||!visible(right)||!visible(marks[0]))continue;
    const size=left.x-right.x;
    if(size<.045)continue;
    const x=(left.x+right.x)/2,y=(left.y+right.y)/2;
    const anchor={x,y,size};
    const gap=previous ? Math.hypot(x-previous.x,y-previous.y)/previous.size+
      .8*Math.abs(Math.log(size/previous.size)) : Infinity;
    const rank=Math.abs(x-.5)-.22*Math.log(size);
    candidates.push({marks,anchor,gap,rank});
  }
  if(previous){
    const near=candidates.filter(c=>{
      const sizeRatio=c.anchor.size/previous.size;
      return c.gap<.86 && (!locked || (sizeRatio>=.72 && sizeRatio<=1.38));
    }).sort((a,b)=>a.gap-b.gap);
    if(near.length){
      if(near.length>1 && near[1].gap-near[0].gap<.18)return {issue:"참가자 한 명만 화면 가운데에 서 주세요"};
      return near[0];
    }
  }
  if(locked)return {issue:"참가자가 원래 위치로 돌아오면 이어집니다"};
  const central=candidates.filter(c=>Math.abs(c.anchor.x-.5)<.26).sort((a,b)=>a.rank-b.rank);
  if(!central.length)return {issue:centerPrompt};
  if(central.length>1 && central[1].rank-central[0].rank<.065)return {issue:"참가자 한 명만 화면 가운데에 서 주세요"};
  return {...central[0],changed:true};
}

export function readBody(marks,width,height){
  if(!marks?.length)return {issue:centerPrompt};
  const mirror=p=>point((1-p.x)*width,p.y*height);
  const raw={};
  for(const [name,index] of [["head",0],["ls",11],["rs",12],["le",13],["re",14],["lw",15],["rw",16]]){
    if(!visible(marks[index]))return {issue:"얼굴과 양손을 화면 안에 넣어 주세요"};
    raw[name]=mirror(marks[index]);
  }
  const span=raw.rs.x-raw.ls.x;
  if(span<height*.05)return {issue:"양어깨가 보이게 카메라를 정면으로 봐 주세요"};
  const bellyY=(raw.ls.y+raw.rs.y)/2+span*.95;
  raw.lb=point(raw.ls.x+.08*span,bellyY);
  raw.rb=point(raw.rs.x-.08*span,bellyY);
  for(const [s,index] of [["l",19],["r",20]])if(visible(marks[index]))raw[s+"f"]=mirror(marks[index]);
  // Optional face axis. The eyes or ears supply roll even when the hips are outside the image.
  for(const [l,r] of [[2,5],[7,8]]){
    if(!visible(marks[l])||!visible(marks[r]))continue;
    const a=mirror(marks[l]),b=mirror(marks[r]);
    if(b.x-a.x<span*.09)continue;
    raw.face=extend(raw.head,direction(a,b),span*.105/.38);
    break;
  }
  const cx=(raw.ls.x+raw.rs.x)/2,cy=(raw.ls.y+raw.rs.y)/2,pixelsPerUnit=span/.38;
  const body=Object.fromEntries(Object.entries(raw).map(([k,p])=>[k,point((p.x-cx)/pixelsPerUnit,(p.y-cy)/pixelsPerUnit-.34)]));
  return {raw,body,cx,cy,pixelsPerUnit};
}

// Preserve small movements while suppressing idle jitter. Predictions are for
// drawing only. Keep the time of the last measurement per joint, not per frame.
export class JointTracker{
  constructor(){this.reset();}
  reset(){this.history=[];}
  read(marks,width,height,now){
    const span=Math.max(.04,marks[11].x-marks[12].x);
    const filtered=marks.slice();
    let estimated=false;
    for(const i of [0,2,5,7,8,11,12,13,14,15,16,19,20]){
      const p=marks[i],last=this.history[i],age=last?now-last.time:Infinity;
      const travel=p&&last?Math.hypot(p.x-last.x,(p.y-last.y)*height/width)/span:Infinity;
      const inFrame=p&&p.x>.005&&p.x<.995&&p.y>.005&&p.y<.995;
      if(visible(p)||(inFrame&&age<=160&&p.visibility>=.35&&travel<.22)){
        const tau=travel>.16?0:50*(1-travel/.16);
        const a=age>240||tau<=0?1:1-Math.exp(-age/Math.max(1,tau));
        const x=last?last.x+(p.x-last.x)*a:p.x,y=last?last.y+(p.y-last.y)*a:p.y;
        this.history[i]={x,y,time:now};filtered[i]={...p,x,y,visibility:Math.max(.48,p.visibility??1)};
      }else if(i>=13&&i<=16&&age<205){
        filtered[i]={x:last.x,y:last.y,visibility:.48};estimated=true;
      }
    }
    return {...readBody(filtered,width,height),estimated};
  }
}

export class PoseHold{
  constructor(){this.reset();}
  reset(){this.locked=false;this.interrupt();}
  interrupt(){this.seconds=0;this.last=null;this.lastGood=null;this.previousGood=false;}
  update(ok,now){
    const gap=this.last===null?Infinity:now-this.last;
    if(gap>420 || (!this.previousGood && now-this.lastGood>230))this.seconds=0;
    if(ok){
      if(this.previousGood&&gap<=420)this.seconds+=Math.min(gap,180)/1000;
      this.lastGood=now;
    }else if(now-this.lastGood>230)this.seconds=0;
    this.previousGood=ok;this.last=now;
    if(this.seconds>=.4)this.locked=true;
  }
  grade(now){
    if(!this.locked)return "miss";
    return this.previousGood && this.seconds>=.64 && now-this.lastGood<=210?"perfect":"pass";
  }
}

export function gateTiming(gate,elapsed){
  const remaining=Math.max(0,gate.seconds-elapsed);
  const beatsLeft=Math.max(0,Math.ceil(remaining/gate.beat-1e-8));
  return {remaining,beatsLeft,open:beatsLeft<=3,step:Math.floor((gate.startBeat+elapsed/gate.beat)*2+1e-8)};
}

export function wallAward(grade,previousCombo){
  if(grade==="miss")return {grade,combo:0,points:0};
  return {grade,combo:previousCombo+1,points:(grade==="perfect"?160:100)+25*previousCombo};
}
export function playerGuide(sample,id){
  return {cx:sample.cx,cy:sample.cy,pixelsPerUnit:sample.pixelsPerUnit,actual:sample.body,goal:goalFrom(sample.body,id)};
}
export function framingHint(guide,width,height){
  const {goal,cx,cy,pixelsPerUnit:unit}=guide;
  for(const k of ["head","le","re","lw","rw"]){
    const p=goal[k],x=cx+p.x*unit,y=cy+(p.y+.34)*unit;
    const rx=(k==="head"?.14:.07)*unit,ry=(k==="head"?.17:.07)*unit;
    if(x-rx<0 || x+rx>width)return "양팔을 펼 자리가 필요해요. 화면 가운데에서 한 걸음 뒤로 가 주세요.";
    if(y-ry<0)return "올린 손과 머리가 들어오게 한 걸음 뒤로 가 주세요.";
    if(y+ry>height)return "팔꿈치와 손이 보이게 한 걸음 뒤로 가 주세요.";
  }
  return "";
}
const angleError=(a,b)=>Math.abs(((a-b+540)%360)-180);
export function judge(body,id){
  const pose=poses.get(id),bad=[];
  for(const [i,s] of sides.entries()){
    const upper=direction(body[s+"s"],body[s+"e"]),lower=direction(body[s+"e"],body[s+"w"]);
    const upperError=angleError(upper,pose.arms[i][0]),lowerError=angleError(lower,pose.arms[i][1]);
    const shoulder=body[s+"s"],elbow=body[s+"e"],wrist=body[s+"w"];
    const upperLen=distance(shoulder,elbow),foreLen=distance(elbow,wrist);
    const targetElbow=extend(shoulder,pose.arms[i][0],upperLen);
    const targetHand=extend(targetElbow,pose.arms[i][1],foreLen);
    const closeHand=distance(wrist,targetHand)<(upperLen+foreLen)*.24;
    if(!((upperError<=28 && lowerError<=26) || (closeHand && upperError<=39 && lowerError<=41)))bad.push(s);
  }
  const roll=headRoll(body);
  const head=pose.tilt!==undefined && (roll===null||angleError(roll,pose.tilt)>13);
  let hint="좋아요! 그대로 유지하세요";
  if(head)hint=roll===null ? "눈과 귀가 보이게 정면을 봐 주세요" : "고개를 화면 "+(pose.tilt<0?"왼쪽":"오른쪽")+"으로 살짝 기울여요";
  if(bad.length===1){
    const s=bad[0],i=s==="l"?0:1,elbow=body[s+"e"],hand=body[s+"w"];
    const shoulder=body[s+"s"];
    const targetElbow=extend(shoulder,pose.arms[i][0],distance(shoulder,elbow));
    const targetHand=extend(targetElbow,pose.arms[i][1],distance(elbow,hand));
    const dx=targetHand.x-hand.x,dy=targetHand.y-hand.y;
    const which=i?"오른":"왼";
    hint=Math.hypot(dx,dy)<.14?which+"쪽 팔꿈치를 그림에 맞춰요":
      Math.abs(dy)>Math.abs(dx)?which+"손을 조금 "+(dy<0?"올려요":"내려요"):
      which+"손을 "+(dx<0?"왼쪽":"오른쪽")+"으로 옮겨요";
  }
  if(bad.length===2)hint=pose.hint;
  return {ok:!bad.length&&!head,bad,head,hint};
}
