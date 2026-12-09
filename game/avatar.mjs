import {drawWinterPlayer,winterProportions} from "./winter-player.mjs";
import {headRoll} from "./pose.mjs";

const limit=(value,min,max)=>Math.min(max,Math.max(min,value));
const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export const winterProfile={
  ...winterProportions,
  colors:{shirt:"#30384b",hem:"#28374b",pants:"#37465c",calf:"#41546b",skin:"#313d51",hair:"#202c42",shoe:"#232f44"}
};

export function avatarJoints(profile,body){
  const shoulderSlope=Math.atan2(body.rs.y-body.ls.y,body.rs.x-body.ls.x);
  const lean=limit(shoulderSlope,-.35,.35)*.7;
  const cs=Math.cos(lean),sn=Math.sin(lean);
  const arms=["l","r"].map((s,i)=>{
    const x=profile.shoulder*.77*(i?1:-1),y=profile.shoulderY+2-profile.hipY;
    const arm=[[x*cs-y*sn,profile.hipY+x*sn+y*cs]];
    for(const [k,[a,b]] of [["s","e"],["e","w"]].entries()){
      const start=body[s+a],end=body[s+b];
      const angle=Math.atan2(end.y-start.y,end.x-start.x),len=profile.arms[i][k];
      arm.push([arm[k][0]+len*Math.cos(angle),arm[k][1]+len*Math.sin(angle)]);
    }
    return arm;
  });
  return {arms,lean,roll:limit(headRoll(body)??0,-65,65)*Math.PI/180};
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
    const end=mid(e,w,1.16);
    piece(tapered(s,e,p.shoulder*.33,p.shoulder*.31,p.shoulder*.19),"skin");
    piece(tapered(e,w,p.shoulder*.22,p.shoulder*.28,p.shoulder*.13),"skin");
    piece(tapered(w,end,p.shoulder*.14,p.shoulder*.22,p.shoulder*.11),"skin");
    piece(tapered(s,mid(s,e,.48),p.shoulder*.40,p.shoulder*.41,p.shoulder*.32),"shirt");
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
    c.strokeStyle="rgba(255,255,255,.14)";c.lineWidth=.8;c.beginPath();c.moveTo(-sw*.52,sy-1);
    c.quadraticCurveTo(0,sy+5,sw*.52,sy-1);c.moveTo(-hw,hy);c.quadraticCurveTo(0,hy+3,hw,hy);c.stroke();c.restore();
  }
  c.restore();
}

export function drawAvatar(c,p,body,tint){
  const source=document.getElementById("player-art");
  if(!source?.naturalWidth){fallbackAvatar(c,p,body,tint);return;}
  drawWinterPlayer(c,source,avatarJoints(p,body),tint);
}
