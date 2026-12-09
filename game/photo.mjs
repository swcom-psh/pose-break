import {headRoll,readBody} from "./pose.mjs";
import {personMatte} from "./foreground.mjs";

const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const extend=(p,r,a)=>[p[0]+r*Math.cos(a),p[1]+r*Math.sin(a)];
const xy=p=>[p.x,p.y];
const radians=d=>d*Math.PI/180;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

function canvas(w,h){
  const c=document.createElement("canvas");c.width=w;c.height=h;return c;
}
function segment(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],squared=dx*dx+dy*dy||1;
  return (x,y)=>{
    const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/squared,0,1);
    return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);
  };
}

// Extract exactly the mask associated with the selected person. Frame, mask,
// and landmarks come from the same inference. Mirror all three together.
export function makePhotoRig(frame,marks,mask){
  if(!mask)return null;
  const w=frame.width,h=frame.height;
  const {body:rest}=readBody(marks,w,h);
  if(!rest)return null;
  const points=marks.map(p=>[(1-p.x)*w,p.y*h]);
  const shoulder=middle(points[11],points[12]),hip=middle(points[23],points[24]);
  const span=length(points[11],points[12]);
  const neck=[shoulder[0],shoulder[1]+(points[0][1]-shoulder[1])*.36];
  const arms=[[11,13,15,19],[12,14,16,20]].map(([a,b,c,tip])=>{
    const finger=marks[tip]?.visibility>.5?points[tip]:points[c];
    return {s:points[a],e:points[b],w:points[c],upper:segment(points[a],points[b]),
      fore:segment(points[b],points[c]),hand:segment(points[c],finger)};
  });
  const visible=points.filter((_,i)=>marks[i].visibility>=.48);
  const xs=visible.map(p=>p[0]),ys=visible.map(p=>p[1]);
  const x0=clamp(Math.floor(Math.min(...xs)-span*.50),0,w-1);
  const y0=clamp(Math.floor(Math.min(...ys)-span*.65),0,h-1);
  const width=clamp(Math.ceil(Math.max(...xs)+span*.50),x0+1,w)-x0;
  const height=clamp(Math.ceil(Math.max(...ys)+span*.32),y0+1,h)-y0;
  const matte=personMatte(mask,marks,{});if(!matte)return null;
  const still=canvas(width,height),g=still.getContext("2d",{willReadFrequently:true});
  g.save();g.setTransform(-1,0,0,1,w-x0,-y0);g.drawImage(frame,0,0,w,h);
  g.globalCompositeOperation="destination-in";g.drawImage(matte.image,0,0,w,h);g.restore();
  const rgba=g.getImageData(0,0,width,height).data;
  const opaqueAt=p=>{
    const x=clamp(Math.round(p[0])-x0,0,width-1),y=clamp(Math.round(p[1])-y0,0,height-1);
    return rgba[(y*width+x)*4+3]>100;
  };
  if(![points[0],middle(shoulder,hip),...arms.map(a=>middle(a.e,a.w))].every(opaqueAt))return null;

  // One owner per foreground pixel, plus a small shared cap across a pivot.
  // The shared photographed pixels cover the elbow when the forearm folds.
  const torso=segment(shoulder,hip),owners=new Uint8Array(width*height);
  const bounds=Array.from({length:6},()=>[width,height,-1,-1]);
  let top=height,bottom=0;
  for(let row=0;row<height;row++)for(let col=0;col<width;col++){
    const i=row*width+col;if(rgba[4*i+3]<4)continue;
    const x=col+x0,y=row+y0;
    const head=y<neck[1] && Math.abs(x-points[0][0])<span*.56;
    let bits=head?2:1,score=head?-span*.36:torso(x,y)-span*.43;
    if(y<=hip[1]+span*1.15){
      for(let side=0;side<2;side++){
        const a=arms[side],upper=a.upper(x,y)-span*.15;
        const fore=Math.min(a.fore(x,y),a.hand(x,y))-span*.115;
        const distance=Math.min(upper,fore);
        if(distance<span*.15 && distance<score){
          score=distance;bits=1<<(2+side*2+(fore<upper?1:0));
        }
      }
    }
    for(let side=0;side<2;side++){
      const a=arms[side],upper=1<<(2+side*2);
      if(Math.hypot(x-a.s[0],y-a.s[1])<span*.17)bits|=1|upper;
      if(Math.hypot(x-a.e[0],y-a.e[1])<span*.135)bits|=upper|(upper<<1);
    }
    if(Math.hypot(x-neck[0],y-neck[1])<span*.16)bits|=3;
    owners[i]=bits;
    if(rgba[4*i+3]>85){top=Math.min(top,row);bottom=Math.max(bottom,row);}
    for(let k=0;k<6;k++)if(bits&(1<<k)){
      const b=bounds[k];b[0]=Math.min(b[0],col);b[1]=Math.min(b[1],row);
      b[2]=Math.max(b[2],col);b[3]=Math.max(b[3],row);
    }
  }
  if(bottom<=top || bounds.some(b=>b[2]<=b[0]||b[3]<=b[1]))return null;
  const unit=142/(bottom-top),floor=y0+bottom;
  const local=p=>[(p[0]-hip[0])*unit,(p[1]-floor)*unit];
  const layers=bounds.map(([left,t,rx,by],k)=>{
    const image=canvas(rx-left+1,by-t+1),ctx=image.getContext("2d");
    const pixels=ctx.createImageData(image.width,image.height);
    for(let y=t;y<=by;y++)for(let x=left;x<=rx;x++){
      const i=y*width+x;if(!(owners[i]&(1<<k)))continue;
      const j=((y-t)*image.width+x-left)*4;
      pixels.data[j]=rgba[i*4];pixels.data[j+1]=rgba[i*4+1];
      pixels.data[j+2]=rgba[i*4+2];pixels.data[j+3]=rgba[i*4+3];
    }
    ctx.putImageData(pixels,0,0);
    return {image,origin:local([x0+left,y0+t]),w:image.width*unit,h:image.height*unit,tints:new Map()};
  });
  return {still,origin:local([x0,y0]),width:width*unit,height:height*unit,rest,layers,neck:local(neck),head:local(points[0]),restRoll:radians(headRoll(rest)??0),
    arms:arms.map(a=>[local(a.s),local(a.e),local(a.w)]),
    legs:[[23,25,27],[24,26,28]].map(ids=>ids.map(i=>local(points[i]))),
    margin:Math.max(8,span*unit*.42)};
}

export function photoJoints(photo,body){
  const arms=photo.arms.map(([s,e,w],i)=>{
    const side=i?"r":"l",upper=angle(xy(body[side+"s"]),xy(body[side+"e"]));
    const lower=angle(xy(body[side+"e"]),xy(body[side+"w"]));
    const elbow=extend(s,length(s,e),upper);
    return [s,elbow,extend(elbow,length(e,w),lower)];
  });
  const roll=radians(clamp(headRoll(body)??0,-65,65))-photo.restRoll;
  return {arms,roll};
}
function ink(layer,tint){
  if(!tint)return layer.image;
  if(!layer.tints.has(tint)){
    const image=canvas(layer.image.width,layer.image.height),g=image.getContext("2d");
    g.drawImage(layer.image,0,0);g.globalCompositeOperation="source-in";g.fillStyle=tint;g.fillRect(0,0,image.width,image.height);
    layer.tints.set(tint,image);
  }
  return layer.tints.get(tint);
}
export function drawPhoto(c,photo,body,tint){
  const {arms,roll}=photoJoints(photo,body);
  function place(index,at,from,rotation){
    const l=photo.layers[index];
    c.save();c.translate(...at);c.rotate(rotation);c.translate(-from[0],-from[1]);
    c.drawImage(ink(l,tint),...l.origin,l.w,l.h);c.restore();
  }
  const base=photo.layers[0];c.drawImage(ink(base,tint),...base.origin,base.w,base.h);
  place(1,photo.neck,photo.neck,roll);
  arms.forEach(([s,e,w],i)=>{
    const [ss,se,sw]=photo.arms[i];
    place(2+i*2,s,ss,wrap(angle(s,e)-angle(ss,se)));
    place(3+i*2,e,se,wrap(angle(e,w)-angle(se,sw)));
  });
}

// Smooth the display angles across camera samples; judging uses the raw pose.
export function easePhotoBody(previous,target,dt){
  if(!previous||!target)return target||previous;
  const result={...target};
  function follow(a,b){
    const delta=wrap(b-a),tau=Math.abs(delta)>.45?.032:.062;
    return a+delta*(1-Math.exp(-dt/tau));
  }
  for(const side of ["l","r"]){
    for(const [a,b] of [["s","e"],["e","w"]]){
      const oldA=xy(previous[side+a]),oldB=xy(previous[side+b]);
      const newA=xy(target[side+a]),newB=xy(target[side+b]);
      const [x,y]=extend(xy(result[side+a]),length(newA,newB),follow(angle(oldA,oldB),angle(newA,newB)));
      result[side+b]={x,y};
    }
  }
  if(target.face&&previous.face){
    const roll=follow(radians(headRoll(previous)),radians(headRoll(target)));
    const [x,y]=extend(xy(target.head),length(xy(target.head),xy(target.face)),roll);result.face={x,y};
  }
  return result;
}
