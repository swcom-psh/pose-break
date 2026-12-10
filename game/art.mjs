import {template, walls} from "./pose.mjs";
import {drawAvatar, avatarJoints, winterProfile} from "./avatar.mjs";

const clamp=n=>Math.max(0,Math.min(1,n)),lerp=(a,b,t)=>a+(b-a)*t;
const reducedMotion=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fill()}
function context(canvas){
  const {width:w,height:h}=canvas.getBoundingClientRect();if(!w||!h)return;
  const d=Math.min(devicePixelRatio||1,1.65),pw=Math.round(w*d),ph=Math.round(h*d);
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
  const c=canvas.getContext("2d");c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return {c,w,h};
}
function winterStage(c,w,h){
  const image=document.getElementById("winter-harbor");
  if(image?.naturalWidth){
    const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
    const iw=image.naturalWidth*scale,ih=image.naturalHeight*scale;
    c.drawImage(image,(w-iw)*.58,(h-ih)*.50,iw,ih);
  }else{c.fillStyle="#dfebef";c.fillRect(0,0,w,h);}
}
function burst(c,x,y,scale,q){
 if(q<0||q>1)return;
 for(let i=0;i<18;i++){const a=Math.PI*(1.06+(.88*i/17)),dx=Math.cos(a)*(44+(i*17)%41)*scale,dy=Math.sin(a)*(44+(i*13)%51)*scale;
   ellipse(c,x+dx*q,y+dy*q+38*scale*q*q,Math.max(.1,scale*(4-q*3)),Math.max(.1,scale*(7-q*5)),i%3?'#effff3':'#b8fff0')}
 c.strokeStyle='#e8fff0';c.lineWidth=Math.max(1,3*scale*(1-q));c.beginPath();c.ellipse(x,y+2,scale*(9+65*q),scale*(3+12*q),0,0,Math.PI*2);c.stroke();
}
const goals=new Map(walls.map(w=>[w.id,template(w.id)])),rest=template("rest");
const gates=new WeakMap();
function panel(profile,id){
  if(!gates.has(profile))gates.set(profile,new Map());
  const cache=gates.get(profile),saved=cache.get(id);
  if(saved)return saved;
  const wall=walls.find(w=>w.id===id),body=goals.get(id);
  const {arms,legs,drop}=avatarJoints(profile,body);
  const tips=arms.flat().concat(legs.flat());
  const half=Math.max(89,...tips.map(p=>Math.abs(p[0])+15));
  const left=-half-6,upper=Math.min(-151,...tips.map(p=>p[1]+drop-15))-12;
  const width=-2*left,height=9-upper,right=left+width,lower=upper+height;
  const d=2.5,canvas=document.createElement("canvas");canvas.width=Math.ceil(width*d);canvas.height=Math.ceil(height*d);
  const c=canvas.getContext("2d");c.setTransform(d,0,0,d,-left*d,-upper*d);
  const contour=new Path2D();
  let paint,shade,rim;
  if(wall.group==="stance" || wall.group==="balance"){
    // Low chamfers and a raised crown echo the snowy ridge around the track.
    contour.moveTo(left,upper+48);contour.lineTo(left+23,upper+21);contour.lineTo(left+41,upper+21);
    contour.lineTo(-18,upper+1);contour.lineTo(18,upper+1);contour.lineTo(right-41,upper+21);
    contour.lineTo(right-23,upper+21);contour.lineTo(right,upper+48);
    [paint,shade,rim]=["#b4e4cf","#76b09e","#245e59"];
  }else if(wall.group==="stride" || wall.group==="tilt" || wall.group==="advanced"){
    contour.moveTo(left,upper+48);contour.lineTo(left+43,upper+8);
    contour.lineTo(right-13,upper+1);contour.lineTo(right,upper+14);
    [paint,shade,rim]=["#ffd4a6","#e5a373","#8b4e37"];
  }else{
    contour.moveTo(left,upper+53);
    contour.bezierCurveTo(left,upper+13,-50,upper+1,0,upper+1);
    contour.bezierCurveTo(50,upper+1,right,upper+13,right,upper+53);
    [paint,shade,rim]=["#acd6f3","#74a3d3","#365c93"];
  }
  const heel=wall.group==="stride" || wall.group==="tilt" || wall.group==="advanced"?23:6;
  contour.lineTo(right,lower-heel);contour.lineTo(right-heel,lower);contour.lineTo(left+6,lower);contour.lineTo(left,lower-5);contour.closePath();
  c.save();c.clip(contour);
  const coating=c.createLinearGradient(0,upper,0,lower);
  coating.addColorStop(0,paint);coating.addColorStop(1,shade);c.fillStyle=coating;c.fill(contour);
  c.lineWidth=6;c.strokeStyle=rim;c.stroke(contour);c.lineWidth=1.3;c.strokeStyle="#edf7fa";c.stroke(contour);
  for(const x of [left+4,right-13]){
    c.fillStyle=rim;c.fillRect(x,lower-12,9,12);
    c.fillStyle="#e9f5f1";c.fillRect(x,lower-12,9,2);
  }
  c.restore();
  const mask=document.createElement("canvas");mask.width=canvas.width;mask.height=canvas.height;
  const g=mask.getContext("2d");g.setTransform(d,0,0,d,-left*d,-upper*d);drawAvatar(g,profile,body,"#233c58");
  c.resetTransform();
  // The same avatar forms the hole, with a little clearance around each limb.
  for(const radius of [2.8,1.4]){
    c.globalCompositeOperation=radius===2.8?"source-over":"destination-out";
    for(let i=0;i<12;i++){const a=i*Math.PI/6;c.drawImage(mask,Math.cos(a)*radius*d,Math.sin(a)*radius*d)}
    c.drawImage(mask,0,0);
  }
  const prop={canvas,left,upper,width:canvas.width/d,height:canvas.height/d};
  cache.set(id,prop);
  return prop;
}
function actor(c,x,y,u,profile,body,angle=0,tint){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(u,u);drawAvatar(c,profile,body,tint);c.restore();
}
function rings(c,x,y,u,profile,body,check,headRequired){
  if(!check)return;
  const {arms,legs,drop,roll}=avatarJoints(profile,body);
  y+=drop*u;
  const ring=(cx,cy,r,ok)=>{if(ok)return;c.beginPath();c.arc(x+u*cx,y+u*cy,u*r,0,2*Math.PI);c.strokeStyle="#ffe3a0";c.lineWidth=Math.max(2,u*1.4);c.stroke()};
  arms.forEach((arm,i)=>ring(...arm[2],7,!check.bad.includes(i?"r":"l")));
  for(const [i,s] of ["l","r"].entries()){
    if(check.badLegs?.includes(s))ring(...legs[i][1],7,false);
  }
  if(headRequired){
    ring(Math.sin(roll)*(profile.headH+3),profile.shoulderY-1-Math.cos(roll)*(profile.headH+3),profile.headH+2,!check.head);
  }
}
function depthAt(seconds){
  const t=Math.max(0,seconds);
  return 1/(1+.20*t+.055*t*t);
}
export function wallDepth(progress){return depthAt((1-clamp(progress))*4);}
export function stage(canvas,{profile,wall,body,check,progress,line:queue,outcome,after,perfect=false}){
  const box=context(canvas);if(!box)return;const {c,w,h}=box;
  winterStage(c,w,h);
  const tall=w/h<.82;
  const base=tall?.76:.93;
  const nearX=w*.50,farX=w*.62;
  const unit=Math.min(h*.00515,w*(tall?.00625:.0056));
  const line=queue||[{wall,remaining:(1-clamp(progress))*4}];
  function paintWall(gate,depth,alpha=1){
    const prop=panel(profile,gate.wall.id);
    const y=lerp(.46,base,depth);
    // The near approach arcs towards the player, revealing the queued gates on the outside.
    const x=lerp(farX,nearX,depth)-w*.135*Math.sin(Math.PI*depth);
    const size=unit*Math.pow(depth,.82);
    c.save();c.globalAlpha=alpha;
    ellipse(c,x+size*7,y*h+size*4,prop.width*size*.49,size*3.5,"rgba(23,42,57,.25)");
    c.drawImage(prop.canvas,x+prop.left*size,y*h+prop.upper*size,prop.width*size,prop.height*size);
    if(gate.number){
      c.fillStyle="#1646ac";c.textAlign="left";c.font="800 "+Math.max(8,9*size)+"px system-ui";
      c.fillText(String(gate.number).padStart(2,"0"),x+(prop.left+31)*size,y*h+(prop.upper+36)*size);
    }
    c.restore();
  }
  for(let i=line.length-1;i>0;i--)paintWall(line[i],depthAt(line[i].remaining));
  const depth=depthAt(line[0].remaining);
  const falling=outcome==="miss",fall=falling&&!reducedMotion?.matches?clamp(after/.63):0;
  const skidX=nearX+w*.24;
  const x=lerp(nearX,skidX,1-(1-fall)**2);
  const y=base*h-h*.045*Math.sin(Math.PI*fall);
  if(!outcome)paintWall(line[0],depth);
  if(falling && after<.48)paintWall(line[0],1+after*.8,clamp(1-after/.48));
  const shadow=c.createRadialGradient(0,0,.1,0,0,1);
  shadow.addColorStop(0,"rgba(25,38,51,.43)");shadow.addColorStop(1,"rgba(25,38,51,0)");
  c.save();c.translate(x+unit*8,base*h+unit);c.scale(unit*45,unit*5);c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
  actor(c,x,y,unit,profile,body||rest,-.30*fall);
  if(body&&!outcome)rings(c,x,y,unit,profile,body,check,wall.tilt!==undefined);
  if(outcome==="pass" && after<.55)paintWall(line[0],1+after*1.4,clamp(1-after/.55));
  if(outcome==="pass" && after<.46 && !reducedMotion?.matches){
    const q=after/.46;
    c.save();c.globalAlpha=(1-q)*.9;c.strokeStyle=perfect?"#ffe092":"#a7ffe0";
    c.lineWidth=Math.max(1,unit*(1-q));c.beginPath();
    c.ellipse(nearX,base*h,unit*(25+55*q),unit*(3+9*q),0,0,Math.PI*2);c.stroke();c.restore();
  }
  if(fall>0)burst(c,x,base*h,unit,after/.7);
}
export function comparison(canvas,profile,wall,body,check){
  const box=context(canvas);if(!box)return;const {c,w,h}=box,u=Math.min(w/227,h/215),x=w/2,y=h*.5+85*u;
  const goal=goals.get(wall.id);
  c.save();c.translate(x,y-70*u);c.scale(1.10,1.07);c.translate(-x,-y+70*u);actor(c,x,y,u,profile,goal,0,"#f5b42d");c.restore();
  if(body){
    actor(c,x,y,u,profile,body,0,"#076478");
    rings(c,x,y,u,profile,body,check,wall.tilt!==undefined);
  }
}
export function portrait(canvas,profile,body=rest){
  const box=context(canvas);if(!box)return;const {c,w,h}=box,u=Math.min(w/220,h/192);
  ellipse(c,w/2,h*.92,u*40,u*4,"#a7d8c8");
  actor(c,w/2,h*.91,u,profile,body);
}
// Use the gameplay rig for the relative arm angles, head tilt and stance in every view.
function poseLayout(wall) {
  const body=goals.get(wall.id);
  const {arms,legs,drop}=avatarJoints(winterProfile,body);
  const tips=arms.flat().concat(legs.flat());
  const top=drop+Math.min(-141,...tips.map(p=>p[1]-9));
  const half=Math.max(26,...tips.map(p=>Math.abs(p[0])+10));
  return {body,top,half};
}
export function goalPreview(canvas,wall){
  const box=context(canvas);if(!box)return;
  const {c,w,h}=box,{body,top,half}=poseLayout(wall);
  const u=Math.min(w*.88/(2*half),h*.87/(4-top));
  actor(c,w*.5,h*.5-(top+4)*u*.5,u,winterProfile,body,0,{head:"#426c86",torso:"#29495c",arms:"#142e41",legs:wall.legs?"#1d57ae":"#29495c"});
}
export function lobbyPreview(canvas,wall){
  const box=context(canvas);if(!box)return;
  const {c,w,h}=box,{body,top,half}=poseLayout(wall);
  const narrow=matchMedia("(max-width:900px) and (orientation:portrait)").matches;
  const u=Math.min(w*(narrow?.65:.36)/(2*half),h*(narrow?.53:.78)/(4-top));
  const floor=h*(narrow?.93:.92),x=w*(narrow?.40:.62);
  const prop=panel(winterProfile,wall.id);
  const gateSize=Math.min(w*(narrow?.49:.26)/prop.width,h*(narrow?.34:.47)/prop.height);
  const gateX=w*(narrow?.72:.81),gateFloor=h*(narrow?.78:.70);
  ellipse(c,gateX,gateFloor+2,prop.width*gateSize*.5,Math.max(2,gateSize*3),"#263e4b45");
  c.drawImage(prop.canvas,gateX+prop.left*gateSize,gateFloor+prop.upper*gateSize,
    prop.width*gateSize,prop.height*gateSize);
  c.save();c.translate(x,floor);
  c.lineWidth=Math.max(1,u*.65);c.strokeStyle="#eff7ffbb";
  c.beginPath();c.ellipse(0,1,Math.min(w*.36,u*61),u*6,0,0,Math.PI*2);c.stroke();
  ellipse(c,u*2,u, u*25,u*2.7,"#233c4b55");c.restore();
  actor(c,x,floor,u,winterProfile,body);
}
