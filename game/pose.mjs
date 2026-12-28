// Left and right always refer to the mirror image on the projector.
export const sides = ["l","r"];
export const walls = [
  {id:"t",group:"basic",name:"비행기",arms:[[180,180],[0,0]],hint:"양팔을 어깨 높이에서 옆으로 쭉!"},
  {id:"goal",group:"basic",name:"골대",arms:[[180,-90],[0,-90]],hint:"팔꿈치는 옆으로, 두 손은 위로!"},
  {id:"victory",group:"basic",name:"승리의 V",arms:[[-135,-135],[-45,-45]],hint:"양팔을 대각선 위로 활짝 펼쳐요!"},
  {id:"lowWings",group:"basic",name:"낮은 날개",arms:[[145,145],[35,35]],hint:"양팔을 펴서 사선 아래로 내려요!"},
  {id:"tray",group:"basic",name:"쟁반 들기",arms:[[125,-151],[55,-29]],hint:"팔꿈치를 낮게 벌리고 손을 바깥 위쪽으로 펼쳐요."},
  {id:"cactus",group:"basic",name:"선인장",arms:[[140,-92],[40,-88]],hint:"팔꿈치를 낮게 벌리고 양손을 위로 세워요."},
  {id:"wingtip",group:"basic",name:"한쪽 날개",arms:[[180,180],[55,55]],hint:"왼팔은 수평으로, 오른팔은 사선 아래로 뻗어요."},
  {id:"beacon",group:"arms",name:"등대",arms:[[164,-98],[-46,-46]],hint:"왼쪽 팔꿈치를 벌려 손을 세우고 오른팔을 사선 위로 뻗어요."},
  {id:"wave",group:"arms",name:"한 손 인사",arms:[[129,112],[0,-84]],hint:"왼팔은 아래로 펴고 오른쪽 팔꿈치를 옆으로 벌려 인사해요."},
  {id:"robot",group:"arms",name:"신호등",arms:[[180,90],[0,-90]],hint:"두 팔꿈치를 옆으로 펴고 왼손은 아래, 오른손은 위로!"},
  {id:"hook",group:"arms",name:"갈고리",arms:[[180,-96],[0,0]],hint:"왼팔을 옆으로 굽혀 세우고 오른팔은 수평으로 펴요."},
  {id:"kite",group:"tilt",name:"연날리기",arms:[[-148,-176],[52,26]],tilt:23,hint:"왼손을 높이, 오른손을 낮게 펴고 고개는 오른쪽으로."},
  {id:"scales",group:"tilt",name:"기울어진 저울",arms:[[136,175],[-35,-1]],tilt:-22,hint:"왼팔은 낮게, 오른팔은 높게! 고개는 왼쪽으로."},
  {id:"bolt",group:"advanced",name:"번개",arms:[[-145,-145],[36,-78]],tilt:23,hint:"왼팔을 사선 위로 뻗고 오른쪽 팔꿈치를 낮춰요. 고개는 오른쪽!"},
  {id:"bell",group:"advanced",name:"종 모양",arms:[[-165,88],[-15,92]],tilt:-21,hint:"팔꿈치를 양옆으로 높이 벌리고 손을 내려요. 고개는 왼쪽!"},
  {id:"compass",group:"advanced",name:"풍차",arms:[[-133,-133],[44,44]],tilt:22,hint:"왼팔은 사선 위, 오른팔은 사선 아래! 고개는 오른쪽."},
  {id:"switch",group:"advanced",name:"갈림길",arms:[[180,-91],[45,90]],tilt:-21,hint:"왼손은 높이 세우고 오른손은 아래로 내려요. 고개는 왼쪽."},
  {id:"star",group:"stance",name:"눈별",arms:[[-141,-141],[-39,-39]],legs:[[125,113],[55,67]],legHint:"양발을 넓게 벌려요",hint:"팔을 V자로 펴고 두 발도 넓게 벌려 별을 만들어요."},
  {id:"ski",group:"stance",name:"스키 턴",arms:[[155,167],[25,13]],legs:[[137,77],[43,103]],legHint:"양 무릎을 굽혀요",hint:"양손을 낮게 벌리고 발을 벌린 채 무릎을 바깥쪽으로 굽혀요."},
  {id:"edgeL",group:"stride",name:"왼쪽 글라이드",arms:[[172,156],[-27,-55]],legs:[[137,128],[80,86]],legHint:"왼발을 옆으로 뻗어요",hint:"오른발로 서고 왼발은 옆으로 살짝 들어요. 오른손은 높이!"},
  {id:"edgeR",group:"stride",name:"오른쪽 글라이드",arms:[[-153,-125],[8,24]],legs:[[100,94],[43,52]],legHint:"오른발을 옆으로 뻗어요",hint:"왼발로 서고 오른발은 옆으로 살짝 들어요. 왼손은 높이!"},
  {id:"kneeL",group:"balance",name:"왼쪽 허들",arms:[[180,180],[0,-88]],legs:[[160,87],[85,88]],legHint:"왼쪽 무릎을 들어요",hint:"오른발로 서서 왼쪽 무릎을 옆으로 들어요. 오른손을 세워요."},
  {id:"kneeR",group:"balance",name:"오른쪽 허들",arms:[[180,-92],[0,0]],legs:[[95,92],[20,93]],legHint:"오른쪽 무릎을 들어요",hint:"왼발로 서서 오른쪽 무릎을 옆으로 들어요. 왼손을 세워요."}
];
export const practice={wall:walls.find(w=>w.id==="t"),seconds:5.5,beat:.55,beats:10,startBeat:0};
export const levels={
  easy:{name:"쉬움",bpm:100,beats:[10,9,8,7,6],visibleWalls:1,hint:"양팔 기본 동작",groups:["basic","basic","basic","basic","basic"],fullGroups:["basic","stance","basic","basic","basic"]},
  normal:{name:"보통",bpm:110,beats:[9,8,7,6,5],visibleWalls:2,hint:"서로 다른 팔 동작과 고개 기울이기",groups:["basic","arms","arms","arms","tilt"],fullGroups:["basic","stance","arms","stride","tilt"]},
  hard:{name:"어려움",bpm:120,beats:[8,7,6,5,4],visibleWalls:3,hint:"빠른 팔·고개 조합",groups:["arms","tilt","advanced","advanced","advanced"],fullGroups:["stance","arms","stride","advanced","balance"]}
};

export function createCourse(level,random=Math.random,fullBody=false){
  const used=new Set([practice.wall.id]);
  const beat=60/level.bpm;
  let startBeat=0;
  return (fullBody?level.fullGroups:level.groups).map((group,index)=>{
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
  if(hasLegs(actual)){
    for(const [i,s] of sides.entries()){
      const angles=pose.legs?.[i]||(i?[78,86]:[102,94]);
      goal[s+"k"]=extend(actual[s+"h"],angles[0],distance(actual[s+"h"],actual[s+"k"]));
      goal[s+"a"]=extend(goal[s+"k"],angles[1],distance(actual[s+"k"],actual[s+"a"]));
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
    body[s+"h"]=body[s+"b"];
    body[s+"k"]=extend(body[s+"h"],90,.44);
    body[s+"a"]=extend(body[s+"k"],90,.43);
    body[s+"e"]=extend(body[s+"s"],90,.31);
    body[s+"w"]=extend(body[s+"e"],90,.30);
  }
  return goalFrom(body,id);
}
const segments=[["s","e"],["e","w"],["h","k"],["k","a"]];
const angleGap=(a,b)=>((b-a+540)%360)-180;
const mix=(a,b,t)=>a+(b-a)*t;

// Rotate a constant-length limb around its parent. Interpolating the wrist
// position directly collapses the forearm on a half-turn.
export function blend(a,b,t){
  if(t<=0)return a;
  if(t>=1)return b;
  const pose={...b};
  for(const k of ["head","ls","rs","lh","rh","lb","rb"]){
    if(a[k]&&b[k])pose[k]=point(mix(a[k].x,b[k].x,t),mix(a[k].y,b[k].y,t));
  }
  for(const s of sides)for(const [p,q] of segments){
    const from=s+p,to=s+q;
    if(!a[from]||!b[from]||!a[to]||!b[to])continue;
    const start=direction(a[from],a[to]);
    let delta=angleGap(start,direction(b[from],b[to]));
    if(Math.abs(delta)>179.999){
      // On a half-turn sweep the forearm outside the torso.
      if((s==="l"?1:-1)*Math.cos(rad(start+delta/2))>0)delta=-delta;
    }
    pose[to]=extend(pose[from],start+delta*t,mix(distance(a[from],a[to]),distance(b[from],b[to]),t));
  }
  if(a.face&&b.face){
    const start=headRoll(a);
    pose.face=extend(pose.head,start+angleGap(start,headRoll(b))*t,mix(distance(a.head,a.face),distance(b.head,b.face),t));
  }
  return pose;
}

// Velocity is transient display state. Measurements and scoring never read it.
const velocities=new WeakMap();
const neutralLegs=template("rest");
export function easeBody(previous,target,dt){
  if(!target)return previous;
  if(!previous)return {...target};
  if(!(dt>0))return previous;
  const result={...target},last=velocities.get(previous)||{},next={};
  const step=Math.min(dt,1/20);
  function follow(key,a,b,speed=840){
    const gap=angleGap(a,b);
    if(Math.abs(gap)<.005){next[key]=0;return b;}
    const v=last[key]||0;
    // Exact critically damped update. Small changes suppress landmark jitter,
    // while a deliberate reach follows quickly, at a bounded angular speed.
    const omega=28+19*Math.min(1,Math.max(0,(Math.abs(gap)-1)/12));
    const decay=Math.exp(-omega*step),d=v-omega*gap;
    let move=gap+(-gap+d*step)*decay;
    let velocity=(v-omega*d*step)*decay;
    if(move*gap>=gap*gap){move=gap;velocity=0;}
    next[key]=Math.max(-speed,Math.min(speed,velocity));
    return a+Math.max(-speed*step,Math.min(speed*step,move));
  }
  const middle=point((target.ls.x+target.rs.x)/2,(target.ls.y+target.rs.y)/2);
  const tilt=follow("shoulders",direction(previous.ls,previous.rs),direction(target.ls,target.rs),230);
  const half=distance(target.ls,target.rs)/2;
  result.ls=extend(middle,tilt+180,half);
  result.rs=extend(middle,tilt,half);
  const visibleLegs=hasLegs(target);
  const missing=visibleLegs?0:(last.missing||0)+dt;
  next.missing=missing;
  for(const s of sides){
    for(const [a,b] of segments){
      const from=s+a,to=s+b,isLeg=a==="h"||a==="k";
      if(isLeg&&!visibleLegs&&!hasLegs(previous))continue;
      const start=isLeg&&!hasLegs(previous)?neutralLegs:previous;
      const goal=isLeg&&!visibleLegs?(missing<.12?start:neutralLegs):target;
      if(isLeg&&a==="h")result[from]=goal[from];
      const len=distance(goal[from],goal[to]);
      const prior=direction(start[from],start[to]);
      const angle=follow(to,prior,len>.025?direction(goal[from],goal[to]):prior,isLeg?580:840);
      result[to]=extend(result[from],angle,len>.025?len:distance(start[from],start[to]));
    }
  }
  if(previous.face||target.face){
    const roll=follow("roll",headRoll(previous)??0,headRoll(target)??0,270);
    result.face=extend(target.head,roll,.105);
  }
  velocities.set(result,next);
  return result;
}

function visible(p){
  return p && (p.visibility??1)>=.48 && p.x>.005 && p.x<.995 && p.y>.005 && p.y<.995;
}
export function hasLegs(body){
  return !!(body?.lh&&body.lk&&body.la&&body.rh&&body.rk&&body.ra);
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
  const legMarks=[["lh",23],["rh",24],["lk",25],["rk",26],["la",27],["ra",28]];
  if(legMarks.every(([,i])=>visible(marks[i])&&(marks[i].visibility??1)>=.60)){
    const lower=Object.fromEntries(legMarks.map(([key,i])=>[key,mirror(marks[i])]));
    if(sides.every(s=>distance(lower[s+"h"],lower[s+"k"])>span*.17 && distance(lower[s+"k"],lower[s+"a"])>span*.17))
      Object.assign(raw,lower);
  }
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
    for(const i of [0,2,5,7,8,11,12,13,14,15,16,19,20,23,24,25,26,27,28]){
      const p=marks[i],last=this.history[i],age=last?now-last.time:Infinity;
      const travel=p&&last?Math.hypot(p.x-last.x,(p.y-last.y)*height/width)/span:Infinity;
      const inFrame=p&&p.x>.005&&p.x<.995&&p.y>.005&&p.y<.995;
      if((visible(p)&&(i<23||(p.visibility??1)>=.60))||(i<23&&inFrame&&age<=160&&p.visibility>=.35&&travel<.22)){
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
  const badLegs=[];
  if(pose.legs){
    for(const [i,s] of sides.entries()){
      if(!hasLegs(body)){badLegs.push(s);continue;}
      const thigh=direction(body[s+"h"],body[s+"k"]),shin=direction(body[s+"k"],body[s+"a"]);
      if(angleError(thigh,pose.legs[i][0])>19 || angleError(shin,pose.legs[i][1])>20)badLegs.push(s);
    }
    if(badLegs.length)hint=hasLegs(body)?pose.legHint:"무릎과 양쪽 발목을 화면 안에 넣어 주세요";
  }
  return {ok:!bad.length&&!head&&!badLegs.length,bad,badLegs,head,hint};
}
