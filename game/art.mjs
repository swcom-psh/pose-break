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
// Measured along the centre of the curved jetty in the background plate.
const jetty=[[.243,.755],[.265,.85],[.287,.879],[.315,.846],[.35,.73],[.40,.55],[.47,.427],[.55,.361],[.63,.337],[.72,.337],[.84,.356],[.94,.392],[1,.416]];
function centreOnJetty(y){
  let i=1;
  while(i<jetty.length-1 && y>jetty[i][0])i++;
  const [a,x]=jetty[i-1],[b,z]=jetty[i];
  return lerp(x,z,clamp((y-a)/(b-a)));
}
function winterStage(c,w,h){
  const image=document.getElementById("winter-harbor");
  if(image?.naturalWidth)c.drawImage(image,0,0,w,h);
  else{c.fillStyle="#cadbe3";c.fillRect(0,0,w,h);}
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
  const surface=document.getElementById("gate-surface");
  const ready=Boolean(surface?.naturalWidth && document.getElementById("player-art")?.naturalWidth);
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
  if(surface?.naturalWidth)c.drawImage(surface,left,upper,width,height);
  else{
    c.fillStyle="#da5f41";c.beginPath();c.roundRect(left,upper,width,height,7);c.fill();
  }
  const mask=document.createElement("canvas");mask.width=canvas.width;mask.height=canvas.height;
  const g=mask.getContext("2d");g.setTransform(d,0,0,d,-left*d,-upper*d);drawAvatar(g,profile,body,"#873d30");
  c.resetTransform();
  // The same avatar forms the hole, with a little clearance around each limb.
  for(const radius of [4,2.4]){
    c.globalCompositeOperation=radius===4?"source-atop":"destination-out";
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
  return 1/(1+.24*t+.068*t*t);
}
export function wallDepth(progress){return depthAt((1-clamp(progress))*4);}
export function stage(canvas,{profile,wall,body,live,check,progress,line:queue,outcome,after}){
  const box=context(canvas);if(!box)return;const {c,w,h}=box;
  winterStage(c,w,h);
  const base=.907,nearX=centreOnJetty(base)*w;
  const unit=Math.min(h*.0041,w*.00325);
  const line=queue||[{wall,remaining:(1-clamp(progress))*4}];
  function paintWall(gate,depth,alpha=1){
    const prop=panel(profile,gate.wall.id);
    const y=.243+(base-.243)*depth,x=centreOnJetty(y)*w;
    const size=unit*Math.pow(depth,.64);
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
export function portrait(canvas,profile,body=rest){
  const box=context(canvas);if(!box)return;const {c,w,h}=box,u=Math.min(w/220,h/(profile===demoProfile?192:166));
  ellipse(c,w/2,h*.92,u*40,u*4,"#a7d8c8");
  if(profile.photo){c.save();c.translate(w/2,h*.91);c.scale(u,u);drawParticipant(c,profile.photo);c.restore();}
  else actor(c,w/2,h*.91,u,profile,body);
}
export function poster(canvas,t){
  const index=Math.floor(t/4)%walls.length,wall=walls[index],p=t%4/4;
  const body=blend(rest,goals.get(wall.id),clamp(p*2.8));
  const line=[{wall,remaining:2.6*(1-p)},{wall:walls[(index+1)%walls.length],remaining:5.5-2.6*p}];
  stage(canvas,{profile:demoProfile,wall,body,check:null,line,outcome:null,after:0});return index;
}
