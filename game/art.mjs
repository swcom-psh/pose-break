import {template, walls} from "./pose.mjs";
import {currentRacer} from "./winter-player.mjs";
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
  const ice=document.getElementById("ice-surface");
  const textured=Boolean(ice?.naturalWidth);
  if(saved&&saved.racer===currentRacer&&saved.textured===textured)return saved;
  const wall=walls.find(w=>w.id===id),body=goals.get(id);
  const {arms,legs,drop}=avatarJoints(profile,body);
  const tips=arms.flat().concat(legs.flat());
  const half=Math.max(89,...tips.map(p=>Math.abs(p[0])+15));
  const left=-half-6,upper=Math.min(-151,...tips.map(p=>p[1]+drop-15))-12;
  const width=-2*left,height=9-upper,right=left+width,lower=upper+height;
  const d=3.5,canvas=document.createElement("canvas");canvas.width=Math.ceil(width*d);canvas.height=Math.ceil(height*d);
  const c=canvas.getContext("2d");c.setTransform(d,0,0,d,-left*d,-upper*d);
  const contour=new Path2D();
  let paint,shade,rim;
  if(wall.group==="stance" || wall.group==="balance"){
    // Low chamfers and a raised crown echo the snowy ridge around the track.
    contour.moveTo(left,upper+48);contour.lineTo(left+23,upper+21);contour.lineTo(left+41,upper+21);
    contour.lineTo(-18,upper+1);contour.lineTo(18,upper+1);contour.lineTo(right-41,upper+21);
    contour.lineTo(right-23,upper+21);contour.lineTo(right,upper+48);
    [paint,shade,rim]=["#bbffe4","#1a9e8c","#06576c"];
  }else if(wall.group==="stride" || wall.group==="tilt" || wall.group==="advanced"){
    contour.moveTo(left,upper+48);contour.lineTo(left+43,upper+8);
    contour.lineTo(right-13,upper+1);contour.lineTo(right,upper+14);
    [paint,shade,rim]=["#a5d6ff","#636cd6","#253f83"];
  }else{
    contour.moveTo(left,upper+53);
    contour.bezierCurveTo(left,upper+13,-50,upper+1,0,upper+1);
    contour.bezierCurveTo(50,upper+1,right,upper+13,right,upper+53);
    [paint,shade,rim]=["#8ce4ff","#0786a9","#045273"];
  }
  const heel=wall.group==="stride" || wall.group==="tilt" || wall.group==="advanced"?23:6;
  contour.lineTo(right,lower-heel);contour.lineTo(right-heel,lower);contour.lineTo(left+6,lower);contour.lineTo(left,lower-5);contour.closePath();
  c.save();c.clip(contour);
  const coating=c.createLinearGradient(0,upper,0,lower);
  coating.addColorStop(0,paint);coating.addColorStop(1,shade);c.fillStyle=coating;c.fill(contour);
  if(textured){
    c.globalAlpha=.66;c.drawImage(ice,left,upper,width,height);c.globalAlpha=1;
  }
  // Raised ice lip, shaded underside and a narrow reflective bevel.
  c.lineJoin="round";
  c.strokeStyle=rim;c.lineWidth=7;c.stroke(contour);
  const sheen=c.createLinearGradient(0,upper,26,lower);
  sheen.addColorStop(0,"#ffffff");sheen.addColorStop(.25,"#c3f5ff");
  sheen.addColorStop(.82,"#69c4dd");sheen.addColorStop(1,"#c5f7fd");
  c.save();c.translate(0,1.8);c.strokeStyle=sheen;c.lineWidth=4.5;c.stroke(contour);c.restore();
  c.strokeStyle="#ffffffa8";c.lineWidth=1.6;c.stroke(contour);
  c.fillStyle="#d6f7ff36";
  c.beginPath();c.moveTo(left,upper);c.lineTo(-48,upper);c.lineTo(left+8,lower);
  c.lineTo(left,lower);c.fill();
  c.restore();
  const mask=document.createElement("canvas");mask.width=canvas.width;mask.height=canvas.height;
  const g=mask.getContext("2d");g.setTransform(d,0,0,d,-left*d,-upper*d);drawAvatar(g,profile,body,"#063c5b");
  c.resetTransform();
  // The same avatar forms the hole, with a little clearance around each limb.
  for(const radius of [2.8,1.4]){
    c.globalCompositeOperation=radius===2.8?"source-over":"destination-out";
    for(let i=0;i<12;i++){const a=i*Math.PI/6;c.drawImage(mask,Math.cos(a)*radius*d,Math.sin(a)*radius*d)}
    c.drawImage(mask,0,0);
  }
  // Extrude the rim in the direction of the vanishing point. Only the outer
  // edge gets a back face, so the cutout never narrows on the far wall.
  const side=document.createElement("canvas");
  side.width=canvas.width;side.height=canvas.height;
  const s=side.getContext("2d");s.setTransform(d,0,0,d,-left*d,-upper*d);
  s.clip(contour);
  const iceEdge=s.createLinearGradient(0,upper,0,lower);
  iceEdge.addColorStop(0,"#edffff");iceEdge.addColorStop(.22,"#47adcf");
  iceEdge.addColorStop(.68,rim);iceEdge.addColorStop(.9,"#62cbec");iceEdge.addColorStop(1,rim);
  s.strokeStyle=iceEdge;s.lineWidth=16;s.stroke(contour);
  const prop={racer:currentRacer,canvas,side,left,upper,textured,width:canvas.width/d,height:canvas.height/d};
  cache.set(id,prop);
  return prop;
}
function actor(c,x,y,u,profile,body,angle=0,tint){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(u,u);drawAvatar(c,profile,body,tint);c.restore();
}
function rings(c,x,y,u,profile,body,check,headRequired){
  if(!check)return;
  const {arms,legs,drop,roll,lean}=avatarJoints(profile,body);
  y+=drop*u;
  const ring=(cx,cy,r,ok)=>{
    if(ok)return;
    c.beginPath();c.arc(x+u*cx,y+u*cy,u*r,0,2*Math.PI);
    c.strokeStyle="#1b344ecc";c.lineWidth=Math.max(4,u*1.8);c.stroke();
    c.strokeStyle="#ffeb96";c.lineWidth=Math.max(2,u);c.stroke();
  };
  arms.forEach((arm,i)=>ring(...arm[2],7,!check.bad.includes(i?"r":"l")));
  for(const [i,s] of ["l","r"].entries()){
    if(check.badLegs?.includes(s))ring(...legs[i][1],7,false);
  }
  if(headRequired){
    ring(41.5*Math.sin(lean)+Math.sin(roll)*14,profile.hipY-41.5*Math.cos(lean)-Math.cos(roll)*14,profile.headH+3,!check.head);
  }
}
// Split the actual face into wedges at impact. Keep the scored aperture visible
// through the moving pieces, with an outward impulse followed by gravity.
function breakIce(c,prop,x,y,scale,t){
  const count=13,center=prop.upper+prop.height/2,radius=prop.width;
  const edge=i=>i*2*Math.PI/count+.082*Math.sin(i*6*Math.PI/count);
  c.save();c.translate(x,y+center*scale);c.scale(scale,scale);
  c.globalAlpha=1-t*t;
  for(let i=0;i<count;i++){
    const a=edge(i),b=edge(i+1),direction=(a+b)/2;
    const reach=(82+(i*17)%39)*t;
    c.save();
    c.translate(Math.cos(direction)*reach,Math.sin(direction)*reach+58*t*t);
    c.rotate((i%2?.45:-.35)*t);
    c.beginPath();c.moveTo(0,0);c.lineTo(radius*Math.cos(a),radius*Math.sin(a));
    c.lineTo(radius*Math.cos(b),radius*Math.sin(b));c.closePath();c.clip();
    c.drawImage(prop.canvas,prop.left,-prop.height/2,prop.width,prop.height);
    c.restore();
  }
  c.restore();
}
function charge(prop){
  if(prop.charged)return prop.charged;
  // Bright ice around the aperture is the peripheral cue that a hold scored.
  const out=document.createElement("canvas");out.width=prop.canvas.width;out.height=prop.canvas.height;
  const c=out.getContext("2d");c.drawImage(prop.canvas,0,0);
  c.globalCompositeOperation="source-atop";
  const g=c.createLinearGradient(0,0,0,out.height);
  g.addColorStop(0,"#ddfff733");g.addColorStop(.6,"#00cb933a");g.addColorStop(1,"#0dc0a020");
  c.fillStyle=g;c.fillRect(0,0,out.width,out.height);
  c.globalCompositeOperation="source-over";
  // Invert the mask, then use its shadow to trace both internal and external edges.
  const inverse=document.createElement("canvas");inverse.width=out.width;inverse.height=out.height;
  const b=inverse.getContext("2d");b.fillStyle="#fffce5";b.fillRect(0,0,out.width,out.height);
  b.globalCompositeOperation="destination-out";b.drawImage(prop.canvas,0,0);
  c.globalCompositeOperation="source-atop";c.shadowColor="#fff8bc";c.shadowBlur=13;
  c.drawImage(inverse,0,0);c.shadowBlur=0;
  c.globalCompositeOperation="destination-in";c.drawImage(prop.canvas,0,0);
  prop.charged=out;
  return out;
}
function spray(c,x,y,u,t,perfect){
  c.save();c.translate(x,y);c.scale(u,u);
  c.globalAlpha=1-t*t;
  for(let i=0;i<(perfect?32:18);i++){
    const sign=i%2?1:-1,f=(i*31%53)/53;
    const dx=sign*(29+39*f+(52+57*f)*t),dy=-24-((i*41)%106)-(16+53*f)*t+55*t*t;
    c.save();c.translate(dx,dy);c.rotate(i+sign*t*5);
    const len=(1.2+f*2.1)*(1-.3*t);
    c.scale(len,len);
    c.fillStyle=perfect&&i%3===0?"#ffce43":"#efffff";
    c.beginPath();c.moveTo(-.65,0);c.lineTo(.15,-1.9);c.lineTo(.72,-.1);c.lineTo(-.18,1.45);c.closePath();c.fill();
    c.fillStyle=perfect&&i%3===0?"#ff9f28":"#73d5ee";
    c.beginPath();c.moveTo(.15,-1.9);c.lineTo(.72,-.1);c.lineTo(-.18,1.45);c.closePath();c.fill();c.restore();
  }
  c.restore();
}
function depthAt(seconds){
  const t=Math.max(0,seconds);
  return 1/(1+.20*t+.055*t*t);
}
export function wallDepth(progress){return depthAt((1-clamp(progress))*4);}
export function stage(canvas,{profile,wall,body,check,progress,line:queue,outcome,after,perfect=false,locked=false}){
  const box=context(canvas);if(!box)return;const {c,w,h}=box;
  winterStage(c,w,h);
  const tall=w/h<.82;
  const base=tall?.76:.93;
  const nearX=w*.50,farX=w*.55;
  const unit=Math.min(h*.00515,w*(tall?.00625:.0056));
  const line=queue||[{wall,remaining:(1-clamp(progress))*4}];
  function paintWall(gate,depth,alpha=1){
    const prop=panel(profile,gate.wall.id);
    const y=lerp(.46,base,depth);
    // The near approach arcs towards the player, revealing the queued gates on the outside.
    const x=lerp(farX,nearX,depth)-w*.093*Math.sin(Math.PI*depth);
    const size=unit*Math.pow(depth,.82);
    c.save();c.globalAlpha=alpha;
    ellipse(c,x+size*7,y*h+size*4,prop.width*size*.49,size*3.5,"rgba(23,42,57,.25)");
    const left=x+prop.left*size,top=y*h+prop.upper*size;
    const plateWidth=prop.width*size,plateHeight=prop.height*size;
    c.drawImage(prop.side,left+size*4,top-size*1.2,plateWidth,plateHeight);
    c.drawImage(locked&&gate===line[0]&&!outcome?charge(prop):prop.canvas,left,top,plateWidth,plateHeight);
    if(gate.number){
      c.fillStyle="#063253";c.textAlign="center";c.font="800 "+Math.max(8,9*size)+"px system-ui";
      c.fillText(String(gate.number).padStart(2,"0"),x,y*h+(prop.upper+18)*size);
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
  const {legs:stance,drop}=avatarJoints(profile,body||rest);
  for(const [,,ankle] of stance){
    const lift=Math.max(0,-ankle[1]-drop-9);
    const shadow=c.createRadialGradient(0,0,.05,0,0,1);
    shadow.addColorStop(0,"rgba(19,43,77,.46)");shadow.addColorStop(1,"rgba(19,43,77,0)");
    c.save();c.translate(x+unit*(ankle[0]+2),base*h+unit*2);
    c.globalAlpha=1/(1+lift*.16);c.scale(unit*(16+lift*.23),unit*3.2);
    c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
  }
  actor(c,x,y,unit,profile,body||rest,-.30*fall);
  if(body&&!outcome)rings(c,x,y,unit,profile,body,check,wall.tilt!==undefined);
  if(outcome==="pass" && after<.52){
    if(reducedMotion?.matches)paintWall(line[0],1,clamp(1-after/.23));
    else breakIce(c,panel(profile,wall.id),nearX,base*h,unit,after/.52);
  }
  if(outcome==="pass" && after<.46 && !reducedMotion?.matches){
    const q=after/.46;
    spray(c,x,y,unit,q,perfect);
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
  ellipse(c,w/2,h*.92,u*40,u*4,"#243c5740");
  actor(c,w/2,h*.91,u,profile,body);
}
// Use the gameplay rig for the relative arm angles, head tilt and stance in every view.
function poseLayout(wall) {
  const body=goals.get(wall.id);
  const {arms,legs,drop}=avatarJoints(winterProfile,body);
  const tips=arms.flat().concat(legs.flat());
  const top=drop+Math.min(currentRacer==="bunny"?-151:-144,...tips.map(p=>p[1]-9));
  const half=Math.max(26,...tips.map(p=>Math.abs(p[0])+12));
  return {body,top,half};
}
export function goalPreview(canvas,wall){
  const box=context(canvas);if(!box)return;
  const {c,w,h}=box,{body,top,half}=poseLayout(wall);
  const u=Math.min(w*.92/(2*half),h*.91/(4-top));
  actor(c,w*.5,h*.5-(top+4)*u*.5,u,winterProfile,body,0,{head:"#31536b",torso:"#1c3e57",arms:"#0c2942",legs:wall.legs?"#006b82":"#1c3e57"});
}
export function lobbyPreview(canvas,wall){
  const box=context(canvas);if(!box)return;
  const {c,w,h}=box,{body,top,half}=poseLayout(wall);
  const u=Math.min(w*.43/(2*half),h*.82/(4-top));
  const floor=h*.5-(top+4)*u*.5,x=w*.245;
  const prop=panel(winterProfile,wall.id);
  const gateSize=Math.min(w*.48/prop.width,h*.9/prop.height);
  const gateX=w*.74,gateFloor=h*.5-(prop.upper+prop.height*.5)*gateSize;
  ellipse(c,gateX,gateFloor+5*gateSize,prop.width*gateSize*.5,Math.max(2,gateSize*3),"#263e4b45");
  c.drawImage(prop.canvas,gateX+prop.left*gateSize,gateFloor+prop.upper*gateSize,
    prop.width*gateSize,prop.height*gateSize);
  ellipse(c,x,floor+u,u*24,u*2.8,"#233c4b4a");
  actor(c,x,floor,u,winterProfile,body);
}
