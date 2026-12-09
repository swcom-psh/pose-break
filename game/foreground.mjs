const limit=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
function surface(width,height){
  const c=document.createElement("canvas");c.width=width;c.height=height;return c;
}

// Only the connected foreground containing this participant's chest is used.
// The camera frame, pose and instance mask all belong to the same inference.
export function personMatte(mask,marks,cache){
  if(!mask)return null;
  const {width:w,height:h}=mask,n=w*h,confidence=mask.getAsFloat32Array();
  if(cache.matte?.width!==w||cache.matte.height!==h){
    cache.matte=surface(w,h);cache.ctx=cache.matte.getContext("2d");
    cache.pixels=cache.ctx.createImageData(w,h);cache.queue=new Int32Array(n);
  }
  const chestX=(marks[11].x+marks[12].x)*.5,chestY=(marks[11].y+marks[12].y)*.5;
  const index=(x,y)=>limit(Math.floor(y*h),0,h-1)*w+limit(Math.floor(x*w),0,w-1);
  const start=[index(chestX,chestY),index(chestX,chestY+.035),index(marks[0].x,marks[0].y)].find(i=>confidence[i]>.6);
  if(start===undefined)return null;
  const rgba=cache.pixels.data,queue=cache.queue;rgba.fill(0);
  let tail=0,left=w,right=0,top=h,bottom=0;
  function visit(i){
    if(rgba[4*i+3]||confidence[i]<.30)return;
    rgba[4*i+3]=limit(Math.round((confidence[i]-.30)*255/.44),1,255);queue[tail++]=i;
  }
  visit(start);
  for(let j=0;j<tail;j++){
    const i=queue[j],x=i%w,y=(i-x)/w;
    if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;
    if(x)visit(i-1);if(x+1<w)visit(i+1);if(y)visit(i-w);if(y+1<h)visit(i+w);
  }
  if(tail<Math.max(50,n*.001))return null;
  cache.ctx.putImageData(cache.pixels,0,0);
  return {image:cache.matte,left:left/w,right:(right+1)/w,top:top/h,bottom:(bottom+1)/h};
}

export function liveFigure(frame,marks,mask,photo,cache){
  const matte=personMatte(mask,marks,cache);if(!matte)return null;
  const w=frame.width,h=frame.height,point=i=>[(1-marks[i].x)*w,marks[i].y*h];
  const center=(a,b)=>a.map((v,i)=>(v+b[i])/2);
  const shoulder=center(point(11),point(12)),hips=center(point(23),point(24));
  const span=Math.hypot(...point(11).map((v,i)=>v-point(12)[i]));
  const torso=Math.hypot(shoulder[0]-hips[0],shoulder[1]-hips[1]);
  if(span<2||torso<2)return null;
  const hipsVisible=[23,24].every(i=>marks[i].visibility>.52 && marks[i].y<.97);
  const full=hipsVisible && [27,28].every(i=>marks[i].visibility>.52 && marks[i].y<.98) && matte.bottom<.997;
  const refShoulder=center(photo.arms[0][0],photo.arms[1][0]),refHip=center(photo.legs[0][0],photo.legs[1][0]);
  const refSpan=Math.hypot(...photo.arms[0][0].map((v,i)=>v-photo.arms[1][0][i]));
  const fromTorso=Math.hypot(refShoulder[0]-refHip[0],refShoulder[1]-refHip[1])/torso;
  const unit=hipsVisible?fromTorso:refSpan/span;
  const x=hipsVisible?refHip[0]-hips[0]*unit:refShoulder[0]-shoulder[0]*unit;
  const y=full?-matte.bottom*h*unit:hipsVisible?refHip[1]-hips[1]*unit:refShoulder[1]-shoulder[1]*unit;
  if(cache.color?.width!==w||cache.color.height!==h){cache.color=surface(w,h);cache.g=cache.color.getContext("2d");}
  const g=cache.g;
  g.save();g.clearRect(0,0,w,h);g.translate(w,0);g.scale(-1,1);g.drawImage(frame,0,0);
  g.globalCompositeOperation="destination-in";g.drawImage(matte.image,0,0,w,h);g.restore();
  let display={image:cache.color,x,y,w:w*unit,h:h*unit};
  if(!full){
    // Blend below the visible hands so a lowered wrist still belongs to the
    // live upper body. Both images overlap gradually across the same band.
    const handBottom=Math.max(...[15,16,19,20].filter(i=>marks[i].visibility>.5).map(i=>point(i)[1]*unit+y+6));
    const seam=Math.min(Math.max(refHip[1]+5,handBottom),y+h*unit-1);
    const end=(seam-y)/unit,start=(seam-8-y)/unit;
    const fade=g.createLinearGradient(0,start,0,end);
    fade.addColorStop(0,"white");fade.addColorStop(1,"transparent");
    g.save();g.globalCompositeOperation="destination-in";g.fillStyle=fade;g.fillRect(0,0,w,h);g.restore();
    const left=-150,top=-230,width=300,height=245,d=3,lower=photo.layers[0];
    if(!cache.joined)cache.joined=surface(width*d,height*d);
    const j=cache.joined.getContext("2d");
    j.save();j.clearRect(0,0,width*d,height*d);j.setTransform(d,0,0,d,-left*d,-top*d);
    j.drawImage(lower.image,...lower.origin,lower.w,lower.h);
    const rise=j.createLinearGradient(0,seam-8,0,seam);
    rise.addColorStop(0,"transparent");rise.addColorStop(1,"white");
    j.globalCompositeOperation="destination-in";j.fillStyle=rise;j.fillRect(left,top,width,height);
    j.globalCompositeOperation="lighter";j.drawImage(display.image,x,y,display.w,display.h);j.restore();
    display={image:cache.joined,x:left,y:top,w:width,h:height};
  }
  const local=i=>point(i).map((v,k)=>v*unit+(k?y:x));
  return {...display,full,joints:[local(15),local(16)],head:local(0)};
}

export function drawParticipant(c,photo,live,tint){
  if(!live){c.drawImage(photo.still,...photo.origin,photo.width,photo.height);return;}
  let image=live.image;
  if(tint){
    const w=image.width,h=image.height;
    if(photo.comparison?.width!==w||photo.comparison.height!==h)photo.comparison=surface(w,h);
    const g=photo.comparison.getContext("2d");g.save();g.clearRect(0,0,w,h);g.drawImage(image,0,0);
    g.globalCompositeOperation="source-in";g.fillStyle=tint;g.fillRect(0,0,w,h);g.restore();image=photo.comparison;
  }
  c.drawImage(image,live.x,live.y,live.w,live.h);
}
