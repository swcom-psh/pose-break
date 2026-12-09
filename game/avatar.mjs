import {drawWinterPlayer,winterProportions} from "./winter-player.mjs";
import {headRoll} from "./pose.mjs";
import {drawPhoto,photoJoints} from "./photo.mjs";

const limit=(value,min,max)=>Math.min(max,Math.max(min,value));
const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const shown=p=>p && (p.visibility??1)>=.52 && p.x>.012 && p.x<.988 && p.y>.012 && p.y<.99;

export function captureHint(marks){
  if(!marks || ![0,11,12,13,14,15,16].every(i=>shown(marks[i])))return "카메라 정면에서 양손을 몸 옆으로 살짝 벌려 주세요.";
  if(![23,24,25,26,27,28].every(i=>shown(marks[i])) ||
     ![[29,31],[30,32]].every(pair=>pair.some(i=>shown(marks[i]))))
    return "무릎과 양발까지 보이도록 뒤로 가 주세요.";
  const eyesY=shown(marks[2])&&shown(marks[5])?(marks[2].y+marks[5].y)/2:marks[0].y;
  const shouldersY=(marks[11].y+marks[12].y)/2;
  if(eyesY-(shouldersY-eyesY)*.65<.005)return "머리 위에 여백이 보이도록 카메라를 맞춰 주세요.";
  if(Math.min(marks[27].y,marks[28].y)-marks[0].y<.33)return "전신이 조금 더 크게 보이도록 앞으로 와 주세요.";
  if(shouldersY>=(marks[23].y+marks[24].y)/2)return "양어깨와 허리가 보이게 정면을 향해 주세요.";
  const span=marks[11].x-marks[12].x;
  if(marks[15].x-marks[11].x<span*.30 || marks[12].x-marks[16].x<span*.30 ||
     marks[13].x-marks[11].x<span*.08 || marks[12].x-marks[14].x<span*.08)
    return "촬영할 때는 양팔을 옆으로 펴서 팔과 몸 사이에 틈을 만들어 주세요.";
  return "";
}

export const demoProfile={
  ...winterProportions,
  colors:{shirt:"#30384b",hem:"#28374b",pants:"#37465c",calf:"#41546b",skin:"#313d51",hair:"#202c42",shoe:"#232f44"}
};

// The geometric profile also supplies proportions for the course and cues.
export function captureProfile(marks,frame){
  if(captureHint(marks))throw new Error("전신이 보이면 다시 촬영합니다.");
  const {width:w,height:h}=frame;
  const data=frame.getContext("2d").getImageData(0,0,w,h).data;
  const p=i=>[marks[i].x*w,marks[i].y*h];
  const shoulders=mid(p(11),p(12)),hips=mid(p(23),p(24));
  const floor=Math.max(p(27)[1],p(28)[1]);
  const eye=shown(marks[2])&&shown(marks[5])?mid(p(2),p(5)):p(0);
  const span=length(p(11),p(12)),top=eye[1]-.59*(shoulders[1]-eye[1]);
  const unit=142/Math.max(1,floor-top);
  function color(at,radius){
    const rgb=[[],[],[]],r=Math.max(1,Math.round(radius));
    const x=limit(Math.round(at[0]),0,w-1),y=limit(Math.round(at[1]),0,h-1);
    for(let yy=Math.max(0,y-r);yy<=Math.min(h-1,y+r);yy++)
      for(let xx=Math.max(0,x-r);xx<=Math.min(w-1,x+r);xx++){
        const i=4*(yy*w+xx);for(let k=0;k<3;k++)rgb[k].push(data[i+k]);
      }
    return "rgb("+rgb.map(v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)]).join(",")+")";
  }
  const bodyPoint=idx=>[(hips[0]-p(idx)[0])*unit,(p(idx)[1]-floor)*unit-3];
  const legs=[[23,25,27],[24,26,28]].map(group=>group.map(bodyPoint));
  const headR=limit((shoulders[1]-eye[1])*unit*.42,7,16);
  const foot=(shown(marks[31])?p(31):p(27));
  const crownX=shown(marks[7])&&shown(marks[8])?mid(p(7),p(8))[0]:eye[0];
  const torsoStripe=t=>color(mid(mid(p(11),p(12),t),mid(p(23),p(24),t),.54),span*.023);
  return {
    shoulder:limit(span*unit/2,10,26),hip:limit(length(p(23),p(24))*unit/2,8,21),
    shoulderY:(shoulders[1]-floor)*unit-3,hipY:(hips[1]-floor)*unit-3,
    headR,headH:headR*1.22,legs,
    arms:[[11,13,15],[12,14,16]].map(([a,b,c])=>[limit(length(p(a),p(b))*unit,15,35),limit(length(p(b),p(c))*unit,14,34)]),
    colors:{shirt:color(mid(shoulders,hips,.35),span*.085),hem:color(mid(shoulders,hips,.81),span*.06),
      leftStripe:torsoStripe(.10),rightStripe:torsoStripe(.90),
      pants:color(mid(p(23),p(25),.32),span*.045),calf:color(mid(p(25),p(27),.50),span*.035),
      leftSleeve:color(mid(p(11),p(13),.45),span*.032),rightSleeve:color(mid(p(12),p(14),.45),span*.032),
      leftForearm:color(mid(p(13),p(15),.49),span*.028),rightForearm:color(mid(p(14),p(16),.49),span*.028),
      skin:color(mid(p(0),eye,.23),span*.026),hair:color([crownX,eye[1]-(eye[1]-top)*.70],span*.031),
      shoe:color(mid(p(27),foot,.72),span*.025)}
  };
}

export function avatarJoints(profile,body){
  if(profile.photo)return photoJoints(profile.photo,body);
  const arms=["l","r"].map((s,i)=>{
    const arm=[[profile.shoulder*.77*(i?1:-1),profile.shoulderY+2]];
    for(const [k,[a,b]] of [["s","e"],["e","w"]].entries()){
      const start=body[s+a],end=body[s+b];
      const angle=Math.atan2(end.y-start.y,end.x-start.x),len=profile.arms[i][k];
      arm.push([arm[k][0]+len*Math.cos(angle),arm[k][1]+len*Math.sin(angle)]);
    }
    return arm;
  });
  return {arms,roll:limit(headRoll(body)??0,-65,65)*Math.PI/180};
}

// A tapered contour follows each joint pair, including the hand and shoe past the joint.
function tapered(start,end,root,belly,tip){
  const path=new Path2D(),dx=end[0]-start[0],dy=end[1]-start[1],len=Math.hypot(dx,dy)||1;
  const pt=(t,r)=>[start[0]+dx*t-dy/len*r,start[1]+dy*t+dx/len*r];
  path.moveTo(...pt(0,root));
  path.quadraticCurveTo(...pt(.42,belly),...pt(1,tip));
  path.quadraticCurveTo(...pt(1+tip/len*.65,0),...pt(1,-tip));
  path.quadraticCurveTo(...pt(.42,-belly),...pt(0,-root));
  path.quadraticCurveTo(...pt(-root/len*.75,0),...pt(0,root));path.closePath();
  return path;
}
function fallbackAvatar(c,p,body,tint){
  const {arms,roll}=avatarJoints(p,body), parts=[];
  const piece=(path,color)=>parts.push([path,p.colors[color]||color]);
  for(const [i,[hip,knee,ankle]] of p.legs.entries()){
    piece(tapered(hip,knee,p.hip*.66,p.hip*.68,p.hip*.40),"pants");
    piece(tapered(knee,ankle,p.hip*.43,p.hip*.56,p.hip*.28),"calf");
    const toe=[ankle[0]+(i?1:-1)*p.hip*.51,ankle[1]+1.5];
    piece(tapered([ankle[0],ankle[1]-1],toe,3.3,3.8,2.4),"shoe");
  }
  for(const [i,[s,e,w]] of arms.entries()){
    const side=i?"right":"left",end=mid(e,w,1.16);
    piece(tapered(s,e,p.shoulder*.33,p.shoulder*.31,p.shoulder*.19),p.colors[side+"Forearm"]?side+"Forearm":"skin");
    piece(tapered(e,w,p.shoulder*.22,p.shoulder*.28,p.shoulder*.13),p.colors[side+"Forearm"]?side+"Forearm":"skin");
    piece(tapered(w,end,p.shoulder*.14,p.shoulder*.22,p.shoulder*.11),"skin");
    piece(tapered(s,mid(s,e,.48),p.shoulder*.40,p.shoulder*.41,p.shoulder*.32),p.colors[side+"Sleeve"]?side+"Sleeve":"shirt");
  }
  const sy=p.shoulderY,hy=p.hipY,sw=p.shoulder,hw=p.hip,shirt=new Path2D();
  shirt.moveTo(-sw*.95,sy-2);shirt.quadraticCurveTo(-sw*.53,sy-6,0,sy-5);
  shirt.quadraticCurveTo(sw*.57,sy-6,sw*.95,sy-2);
  shirt.bezierCurveTo(sw*1.04,sy+7,sw*.79,sy+18,hw*1.06,hy+2);
  shirt.quadraticCurveTo(0,hy+6,-hw*1.08,hy+2);
  shirt.bezierCurveTo(-sw*.82,sy+18,-sw*1.04,sy+8,-sw*.95,sy-2);shirt.closePath();
  piece(shirt,"shirt");
  const head=new Path2D(),hr=p.headR,hh=p.headH;
  head.moveTo(-.33*hr,-1);head.lineTo(-.36*hr,-.46*hh);
  head.bezierCurveTo(-.75*hr,-.57*hh,-.9*hr,-.9*hh,-.88*hr,-1.12*hh);
  head.quadraticCurveTo(-1.08*hr,-1.1*hh,-.98*hr,-1.4*hh);
  head.quadraticCurveTo(-1.04*hr,-1.95*hh,-.57*hr,-2.03*hh);
  head.lineTo(-.70*hr,-2.08*hh);head.quadraticCurveTo(-.15*hr,-2.25*hh,.15*hr,-2.14*hh);
  head.quadraticCurveTo(.63*hr,-2.24*hh,hr*.88,-1.81*hh);
  head.quadraticCurveTo(hr*1.02,-1.6*hh,hr*.92,-1.35*hh);
  head.quadraticCurveTo(hr*1.12,-1.45*hh,hr*.96,-1.04*hh);
  head.quadraticCurveTo(hr*.81,-.85*hh,hr*.80,-.95*hh);
  head.quadraticCurveTo(hr*.75,-.67*hh,hr*.35,-.5*hh);
  head.lineTo(hr*.37,-1);head.quadraticCurveTo(0,2,-.33*hr,-1);head.closePath();
  const placedHead=new Path2D();
  placedHead.addPath(head,new DOMMatrix().translate(0,sy-2).rotate(roll*180/Math.PI));piece(placedHead,"hair");
  c.save();c.lineJoin="round";
  if(!tint){
    c.strokeStyle="#fffaf0";c.lineWidth=2.2;
    for(const [path] of parts)c.stroke(path);
  }
  for(const [path,color] of parts){c.fillStyle=tint||color;c.fill(path);}
  if(!tint){
    c.save();c.clip(shirt);
    if(p.colors.leftStripe&&p.colors.rightStripe){
      for(const [side,sign] of [["leftStripe",-1],["rightStripe",1]]){
        c.strokeStyle=p.colors[side];c.lineWidth=1.8;c.beginPath();c.moveTo(sign*sw,sy+5);
        c.quadraticCurveTo(sign*sw*.82,sy+24,sign*hw,hy+3);c.stroke();
      }
    }
    c.strokeStyle="rgba(255,255,255,.14)";c.lineWidth=.8;c.beginPath();c.moveTo(-sw*.52,sy-1);
    c.quadraticCurveTo(0,sy+5,sw*.52,sy-1);c.moveTo(-hw,hy);c.quadraticCurveTo(0,hy+3,hw,hy);c.stroke();c.restore();
  }
  c.restore();
}

export function drawAvatar(c,p,body,tint){
  if(p.photo){drawPhoto(c,p.photo,body,tint);return;}
  const source=document.getElementById("player-art");
  if(p!==demoProfile||!source?.naturalWidth){fallbackAvatar(c,p,body,tint);return;}
  drawWinterPlayer(c,source,avatarJoints(p,body),tint);
}
