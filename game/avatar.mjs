import {drawWinterPlayer,winterProportions} from "./winter-player.mjs";
import {headRoll} from "./pose.mjs";

const limit=(value,min,max)=>Math.min(max,Math.max(min,value));
export const winterProfile=winterProportions;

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

export function drawAvatar(c,profile,body,tint){
  drawWinterPlayer(c,avatarJoints(profile,body),tint);
}
