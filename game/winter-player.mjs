// Coordinates in the 1254px back-view illustration. All joints and the wall
// silhouette use the same units as the painted character.
const unit=142/1227,center=627,floor=1237;
const point=(x,y)=>[(x-center)*unit,(y-floor)*unit];
const arms=[[495,310,156],[759,944,1098]].map(([s,e,w])=>[point(s,263),point(e,278),point(w,284)]);
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const direction=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
export const winterProportions={
  shoulder:Math.abs(arms[0][0][0])/.77,shoulderY:arms[0][0][1]-2,hip:13,hipY:point(center,621)[1],
  headR:8,headH:11,arms:arms.map(([s,e,w])=>[length(s,e),length(e,w)]),
  legs:[[533,518,504],[721,731,751]].map(([h,k,a])=>[point(h,621),point(k,888),point(a,1170)])
};

// A single continuous texture. Nearby vertices share weights across a joint,
// so the sleeve bends with the elbow and the hood stays attached to the back.
function geometry(){
  const half=[0,120,170,245,274,295,314,335,356,410,441,457,474,492,510,528,551,580,606];
  const xx=[...half,center,...half.map(x=>1254-x).reverse()];
  const yy=[0,115,145,162,178,194,207,224,245,265,285,305,326,343,360,378,400,437,490,620,830,1050,1254];
  const vertices=[],triangles=[];
  for(const y of yy)for(const x of xx){
    const side=x<center?0:1,dist=Math.abs(x-center);
    const arm=smooth(89,171,dist)*smooth(157,209,y)*(1-smooth(341,411,y));
    const fore=smooth(277,355,dist);
    const head=1-smooth(144,200,y);
    vertices.push({p:point(x,y),uv:[x/1254,y/1254],side,arm,fore,head});
  }
  for(let y=0;y<yy.length-1;y++)for(let x=0;x<xx.length-1;x++){
    const a=y*xx.length+x,b=a+1,c=a+xx.length,d=c+1;
    const near=Math.min(Math.abs(xx[x]-center),Math.abs(xx[x+1]-center));
    if((yy[y+1]<157&&near>90)||(yy[y]>=360&&near>203))continue;
    for(const ids of [[a,b,c],[b,d,c]]){
      const order=ids.reduce((n,i)=>n+vertices[i].arm*(1+vertices[i].fore),0);
      triangles.push({ids,order});
    }
  }
  triangles.sort((a,b)=>a.order-b.order);
  return {vertices,indices:new Uint16Array(triangles.flatMap(t=>t.ids))};
}
const mesh=geometry(),neck=point(center,166);
function transformPoints(joints){
  const transforms=arms.map(([s,e,w],i)=>{
    const [ss,ee,ww]=joints.arms[i];
    return [[s,ss,direction(ss,ee)-direction(s,e)],[e,ee,direction(ee,ww)-direction(e,w)]]
      .map(([a,b,r])=>[a,b,Math.cos(r),Math.sin(r)]);
  });
  const cs=Math.cos(joints.roll-joints.lean),sn=Math.sin(joints.roll-joints.lean);
  const torsoC=Math.cos(joints.lean),torsoS=Math.sin(joints.lean),hipY=winterProportions.hipY;
  const result=new Float32Array(mesh.vertices.length*2);
  mesh.vertices.forEach(({p:[x,y],side,arm,fore,head},i)=>{
    let px=x,py=y;
    if(head){
      const dx=x-neck[0],dy=y-neck[1];
      px+=head*(dx*cs-dy*sn-dx);py+=head*(dx*sn+dy*cs-dy);
    }
    const torso=(1-arm)*(1-smooth(hipY-28,hipY+4,y));
    if(torso){
      const dy=py-hipY,dx=px;
      px+=torso*(dx*torsoC-dy*torsoS-dx);py+=torso*(dx*torsoS+dy*torsoC-dy);
    }
    if(arm)for(let k=0;k<2;k++){
      const [a,b,c,s]=transforms[side][k],weight=arm*(k?fore:1-fore),dx=x-a[0],dy=y-a[1];
      px+=weight*(b[0]+c*dx-s*dy-x);py+=weight*(b[1]+s*dx+c*dy-y);
    }
    result[2*i]=px;result[2*i+1]=py;
  });
  return result;
}
const bounds={x:-109,y:-193,w:218,h:203},scale=3.5;
function renderer(image){
  const canvas=document.createElement("canvas");canvas.width=Math.ceil(bounds.w*scale);canvas.height=Math.ceil(bounds.h*scale);
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,preserveDrawingBuffer:true,depth:false,stencil:false});
  if(!gl)return null;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,`attribute vec2 p;attribute vec2 uv;varying vec2 st;
    void main(){st=uv;gl_Position=vec4((p.x+109.)/109.-1.,1.-(p.y+193.)*2./203.,0.,1.);}`],
    [gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 st;uniform sampler2D art;
    void main(){gl_FragColor=texture2D(art,st);}`]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);
  function attribute(name,data,usage){
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,usage);
    const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);return buffer;
  }
  attribute("uv",new Float32Array(mesh.vertices.flatMap(v=>v.uv)),gl.STATIC_DRAW);
  const positions=attribute("p",mesh.vertices.length*8,gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return {canvas,paint(points){
    if(gl.isContextLost())return false;
    gl.bindBuffer(gl.ARRAY_BUFFER,positions);gl.bufferSubData(gl.ARRAY_BUFFER,0,points);
    gl.clear(gl.COLOR_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);return true;
  }};
}

// Canvas-only machines draw the same connected triangles from the same artwork.
function software(g,image,points){
  const {vertices,indices}=mesh;
  g.save();g.setTransform(scale,0,0,scale,-bounds.x*scale,-bounds.y*scale);
  for(let n=0;n<indices.length;n+=3){
    const a=indices[n],b=indices[n+1],c=indices[n+2];
    const [ax,ay]=vertices[a].uv.map(v=>v*1254),[bx,by]=vertices[b].uv.map(v=>v*1254),[cx,cy]=vertices[c].uv.map(v=>v*1254);
    const x=points[2*a],y=points[2*a+1],x1=points[2*b],y1=points[2*b+1],x2=points[2*c],y2=points[2*c+1];
    const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    const m=((x1-x)*(cy-ay)-(x2-x)*(by-ay))/det,o=((x2-x)*(bx-ax)-(x1-x)*(cx-ax))/det;
    const l=((y1-y)*(cy-ay)-(y2-y)*(by-ay))/det,p=((y2-y)*(bx-ax)-(y1-y)*(cx-ax))/det;
    g.save();g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.lineTo(x2,y2);g.closePath();g.clip();
    const left=Math.max(0,Math.floor(Math.min(ax,bx,cx))-1),top=Math.max(0,Math.floor(Math.min(ay,by,cy))-1);
    const w=Math.min(1254,Math.ceil(Math.max(ax,bx,cx))+1)-left,h=Math.min(1254,Math.ceil(Math.max(ay,by,cy))+1)-top;
    g.transform(m,l,o,p,x-m*ax-o*ay,y-l*ax-p*ay);g.drawImage(image,left,top,w,h,left,top,w,h);g.restore();
  }
  g.restore();
}
let gpu,layer,lastKey;
export function drawWinterPlayer(ctx,image,joints,tint){
  if(!layer){layer=document.createElement("canvas");layer.width=Math.ceil(bounds.w*scale);layer.height=Math.ceil(bounds.h*scale);gpu=renderer(image);}
  const key=[...joints.arms.flat(2),joints.roll,tint||""].join(",");
  if(key!==lastKey){
    const g=layer.getContext("2d"),points=transformPoints(joints);
    g.clearRect(0,0,layer.width,layer.height);
    if(gpu?.paint(points))g.drawImage(gpu.canvas,0,0);else software(g,image,points);
    if(tint){g.save();g.globalCompositeOperation="source-in";g.fillStyle=tint;g.fillRect(0,0,layer.width,layer.height);g.restore();}
    lastKey=key;
  }
  ctx.drawImage(layer,bounds.x,bounds.y,bounds.w,bounds.h);
}
