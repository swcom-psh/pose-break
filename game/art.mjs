import {template, walls, blend} from "./pose.mjs";
import {drawAvatar, avatarJoints, demoProfile} from "./avatar.mjs";
import {drawParticipant} from "./foreground.mjs";

const clamp=n=>Math.max(0,Math.min(1,n)),lerp=(a,b,t)=>a+(b-a)*t;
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
  }else{c.fillStyle="#11283b";c.fillRect(0,0,w,h);}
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
  const ready=Boolean(document.getElementById("player-art")?.naturalWidth);
  const cache=gates.get(profile),saved=cache.get(id);
  if(saved && saved.ready===ready)return saved;
  const legs=profile.photo?.legs||profile.legs,margin=profile.photo?.margin||13;
  const body=goals.get(id),{arms}=avatarJoints(profile,body),points=arms.flat().concat(legs.flat());
  const half=Math.max(111,...points.map(p=>Math.abs(p[0])+margin));
  const top=Math.min(-169,profile.shoulderY-2*profile.headH-16,...points.map(p=>p[1]-Math.max(16,margin)));
  const bottom=Math.max(6,...arms.flat().map(p=>p[1]+margin),...legs.map(leg=>leg[2][1]+6));
  const left=-half-6,upper=top-4,width=2*half+12,height=bottom-upper+3;
  const d=2.5,canvas=document.createElement("canvas");canvas.width=Math.ceil(width*d);canvas.height=Math.ceil(height*d);
  const c=canvas.getContext("2d");c.setTransform(d,0,0,d,-left*d,-upper*d);
  // Chamfered race gate. The seams, edge lamps and aperture share one surface.
  const bevel=5,rt=left+width,bt=upper+height;
  c.beginPath();c.moveTo(left+bevel,upper);c.lineTo(rt-bevel,upper);c.lineTo(rt,upper+bevel);
  c.lineTo(rt,bt);c.lineTo(left,bt);c.lineTo(left,upper+bevel);c.closePath();c.clip();
  const coating=c.createLinearGradient(left,upper,rt,bt);
  coating.addColorStop(0,"#5293a2c9");coating.addColorStop(.32,"#245569b5");coating.addColorStop(1,"#153649cc");
  c.fillStyle=coating;c.fillRect(left,upper,width,height);
  c.fillStyle="#cefff010";c.beginPath();c.moveTo(left,upper);c.lineTo(left+width*.63,upper);
  c.lineTo(left+width*.34,bt);c.lineTo(left,bt);c.fill();
  c.lineWidth=.24;c.strokeStyle="#a2e6ed38";
  for(let i=12;i<width;i+=12){c.beginPath();c.moveTo(left+i,upper);c.lineTo(left+i,bt);c.stroke();}
  for(let i=12;i<height;i+=12){c.beginPath();c.moveTo(left,upper+i);c.lineTo(rt,upper+i);c.stroke();}
  c.strokeStyle="#102f41";c.lineWidth=4;c.strokeRect(left+1,upper+1,width-2,height-2);
  c.strokeStyle="#82e5cf";c.lineWidth=.85;c.strokeRect(left+2.5,upper+2.5,width-5,height-5);
  c.fillStyle="#a5c6c8";
  for(let x=left+8;x<rt-6;x+=6)c.fillRect(x,bt-2.5,.5,1.4);
  c.fillStyle="#ffa15d";
  for(const edge of [left+2,rt-5]){
    c.fillRect(edge,upper+11,3,20);c.fillRect(edge,bt-28,3,19);
  }
  c.fillStyle="#b5fff0";c.fillRect(-16,upper+1,32,1.5);
  const mask=document.createElement("canvas");mask.width=canvas.width;mask.height=canvas.height;
  const g=mask.getContext("2d");g.setTransform(d,0,0,d,-left*d,-upper*d);drawAvatar(g,profile,body,"#a6ffdf");
  c.resetTransform();
  // The same avatar forms the hole, with a little clearance around each limb.
  for(const radius of [4,2.4]){
    c.globalCompositeOperation=radius===4?"source-over":"destination-out";
    for(let i=0;i<12;i++){const a=i*Math.PI/6;c.drawImage(mask,Math.cos(a)*radius*d,Math.sin(a)*radius*d)}
    c.drawImage(mask,0,0);
  }
  const prop={canvas,left,upper,ready,width:canvas.width/d,height:canvas.height/d};
  cache.set(id,prop);
  return prop;
}
function actor(c,x,y,u,profile,body,angle=0,tint){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(u,u);drawAvatar(c,profile,body,tint);c.restore();
}
function rings(c,x,y,u,profile,body,check,headRequired,live){
  if(!check)return;
  const {arms,roll}=avatarJoints(profile,body);
  const ring=(cx,cy,r,ok)=>{if(ok)return;c.beginPath();c.arc(x+u*cx,y+u*cy,u*r,0,2*Math.PI);c.strokeStyle="#ffe3a0";c.lineWidth=Math.max(2,u*1.4);c.stroke()};
  arms.forEach((arm,i)=>ring(...(live?.joints[i]||arm[2]),7,!check.bad.includes(i?"r":"l")));
  if(headRequired){
    if(live){ring(...live.head,profile.headH+2,!check.head);}
    else if(profile.photo){
      const {head,neck}=profile.photo,dx=head[0]-neck[0],dy=head[1]-neck[1];
      ring(neck[0]+dx*Math.cos(roll)-dy*Math.sin(roll),neck[1]+dx*Math.sin(roll)+dy*Math.cos(roll),profile.headH+2,!check.head);
    }else ring(Math.sin(roll)*(profile.headH+3),profile.shoulderY-1-Math.cos(roll)*(profile.headH+3),profile.headH+2,!check.head);
  }
}
function depthAt(seconds){
  const t=Math.max(0,seconds);
  return 1/(1+.20*t+.055*t*t);
}
export function wallDepth(progress){return depthAt((1-clamp(progress))*4);}
export function stage(canvas,{profile,wall,body,live,check,progress,line:queue,outcome,after,showcase=false}){
  const box=context(canvas);if(!box)return;const {c,w,h}=box;
  winterStage(c,w,h);
  const tall=w/h<.82;
  const base=showcase&&tall?.63:tall?.84:.93;
  const sidePoster=showcase && w/h>1.45;
  const nearX=w*(sidePoster?.71:.50);
  const farX=w*(sidePoster?.83:.69);
  const unit=Math.min(h*(showcase&&tall?.0035:.00515),w*.0056);
  const line=queue||[{wall,remaining:(1-clamp(progress))*4}];
  function paintWall(gate,depth,alpha=1){
    const prop=panel(profile,gate.wall.id);
    const y=lerp(.46,base,depth);
    // The harbor boardwalk bends left before reaching the near end.
    const x=lerp(farX,nearX,depth)-w*(sidePoster?.045:.12)*Math.sin(Math.PI*depth);
    const size=unit*Math.pow(depth,.82);
    c.save();c.globalAlpha=alpha;
    ellipse(c,x+size*7,y*h+size*4,prop.width*size*.49,size*3.5,"rgba(23,42,57,.25)");
    c.drawImage(prop.canvas,x+prop.left*size,y*h+prop.upper*size,prop.width*size,prop.height*size);
    if(gate.number){
      c.fillStyle="#fff3da";c.textAlign="left";c.font="700 "+Math.max(8,8.2*size)+"px system-ui";
      c.fillText(String(gate.number).padStart(2,"0"),x+(prop.left+12)*size,y*h+(prop.upper+18)*size);
    }
    c.restore();
  }
  for(let i=line.length-1;i>0;i--)paintWall(line[i],depthAt(line[i].remaining));
  const depth=depthAt(line[0].remaining);
  const falling=outcome==="miss",fall=clamp(after/.78),submerged=falling?clamp((after-.48)/.34):0;
  const splashX=Math.min(w*.92,nearX+w*.52),waterY=h*.95;
  const x=falling?lerp(nearX,splashX,Math.sin(fall*Math.PI*.5)):nearX;
  const y=falling?lerp(base*h,waterY,fall)-h*.14*Math.sin(fall*Math.PI):base*h;
  if(!outcome)paintWall(line[0],depth);
  if(falling && after<.48)paintWall(line[0],1+after*.8,clamp(1-after/.48));
  const shadow=c.createRadialGradient(0,0,.1,0,0,1);
  shadow.addColorStop(0,"rgba(25,38,51,.43)");shadow.addColorStop(1,"rgba(25,38,51,0)");
  c.save();c.translate(nearX+unit*8,base*h+unit);c.scale(unit*45,unit*5);c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
  if(submerged<1){
    c.save();if(falling){c.beginPath();c.rect(0,0,w,waterY+3);c.clip()}
    const ground=y+submerged*unit*175,rotation=falling?-fall*1.06:0;
    if(profile.photo){
      c.save();c.translate(x,ground);c.rotate(rotation);c.scale(unit,unit);drawParticipant(c,profile.photo,live);c.restore();
    }else actor(c,x,ground,unit,profile,body||rest,rotation);
    if(body&&!outcome)rings(c,x,y,unit,profile,body,check,wall.tilt!==undefined,live);c.restore();
  }
  if(outcome==="pass" && after<.55)paintWall(line[0],1+after*1.4,clamp(1-after/.55));
  if(falling&&after>.46)burst(c,splashX,waterY,unit,(after-.46)/.66);
}
export function comparison(canvas,profile,wall,body,check,live){
  const box=context(canvas);if(!box)return;const {c,w,h}=box,u=Math.min(w/227,h/215),x=w/2,y=h*.5+85*u;
  const goal=goals.get(wall.id);
  c.save();c.translate(x,y-70*u);c.scale(1.10,1.07);c.translate(-x,-y+70*u);actor(c,x,y,u,profile,goal,0,"#f5b42d");c.restore();
  if(body){
    if(profile.photo&&live){
      c.save();c.translate(x,y);c.scale(u,u);drawParticipant(c,profile.photo,live,"#076478");c.restore();
    }else actor(c,x,y,u,profile,body,0,"#076478");
    rings(c,x,y,u,profile,body,check,wall.tilt!==undefined,live);
  }
}
export function mirrorJoints(canvas,sample,video,check){
  const box=context(canvas);if(!box||!sample?.raw||!video.videoWidth)return;
  const {c,w,h}=box;
  const scale=Math.min(w/video.videoWidth,h/video.videoHeight);
  c.save();
  c.translate((w-video.videoWidth*scale)/2,(h-video.videoHeight*scale)/2);
  c.scale(scale,scale);c.lineJoin="round";c.lineCap="round";
  for(const s of ["l","r"]){
    const joints=["s","e","w"].map(k=>sample.raw[s+k]);
    c.strokeStyle=check?.bad.includes(s)?"#ffad75":"#85ffd3";
    c.beginPath();joints.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
    c.lineWidth=2.2/scale;c.stroke();
    for(const p of joints){
      c.beginPath();c.arc(p.x,p.y,4.1/scale,0,2*Math.PI);c.fillStyle="#112936";c.fill();c.stroke();
    }
  }
  c.restore();
}
export function portrait(canvas,profile,body=rest){
  const box=context(canvas);if(!box)return;const {c,w,h}=box,u=Math.min(w/220,h/(profile===demoProfile?192:166));
  ellipse(c,w/2,h*.92,u*40,u*4,"#a7d8c8");
  if(profile.photo){c.save();c.translate(w/2,h*.91);c.scale(u,u);drawParticipant(c,profile.photo);c.restore();}
  else actor(c,w/2,h*.91,u,profile,body);
}
// Fixed-size, high-contrast cue stays legible even while the physical gate is distant.
export function goalPreview(canvas,wall){
  const box=context(canvas);if(!box)return;
  const {c,w,h}=box,b=goals.get(wall.id);
  const u=Math.min(w/1.9,h/1.39);
  c.translate(w/2,h*.70);c.scale(u,u);c.lineCap="round";c.lineJoin="round";
  function limb(points,color,width){
    c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  for(const side of ["l","r"]){
    const s=b[side+"s"],e=b[side+"e"],hand=b[side+"w"],hip=b[side+"b"],k=side==="l"?-1:1;
    limb([hip,{x:k*.19,y:.15},{x:k*.23,y:.32}],"#ace4de",.062);
    limb([s,e,hand],"#71ffd2",.071);ellipse(c,hand.x,hand.y,.045,.045,"#fff2d1");
  }
  c.fillStyle="#c0f3eb";c.beginPath();c.moveTo(b.ls.x,b.ls.y);c.lineTo(b.rs.x,b.rs.y);
  c.lineTo(b.rb.x,b.rb.y);c.lineTo(b.lb.x,b.lb.y);c.closePath();c.fill();
  c.save();c.translate(b.head.x,b.head.y+.057);c.rotate((wall.tilt||0)*Math.PI/180);
  ellipse(c,0,0,.098,.122,"#f1fff9");limb([{x:-.052,y:-.018},{x:.055,y:-.018}],"#298579",.021);c.restore();
}
export function poster(canvas,t){
  const index=Math.floor(t/4)%walls.length,wall=walls[index],p=t%4/4;
  const body=blend(rest,goals.get(wall.id),clamp(p*2.8));
  const line=[{wall,remaining:2.6*(1-p)},{wall:walls[(index+1)%walls.length],remaining:5.5-2.6*p}];
  stage(canvas,{profile:demoProfile,wall,body,check:null,line,outcome:null,after:0,showcase:true});return index;
}
