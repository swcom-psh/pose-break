// Ring coordinates: distance along the bone, radius, scan line, centre,
// half-width on the texture. Ears also have a lateral offset from the skull.
// Atlas coordinates use the top left racer as the common origin.
const jacket=[
  [-43,6,121,314,30],[-41.8,9,126,314,42],[-39.7,11,134,314,50],
  [-38,13.1,142,314,63],[-37,16.3,148,314,75],[-34,17,161,314,72],
  [-31,17,176,314,72],[-27,16.6,194,314,72],[-23,15.6,211,314,74],
  [-19,14.7,231,314,70],[-15,14.4,251,314,71],[-12,14.65,265,314,73],
  [-9.4,14.45,279,314,74],[-6.5,14.55,295,314,74],[-4,14.9,309,314,76],
  [-1,15.3,323,314,77],[1,15.3,333,314,77],[2.5,14.9,339,314,73],
  [4.5,14.75,348,314,72],[5,13,350,314,63]
];
const seat=[
  [0,11,351,314,54],[2,12.5,356,314,64],[4,13,363,314,67],
  [6,12.95,370,314,68],[8,11.3,376,314,60],[8.5,0,376,314,0]
];
const sleeve=[
  [-5.5,0,257,175,1],[-4,4.7,253,174,24],[-2,6,245,174,29],
  [0,6.35,236,175,30],[3,6.25,222,176,29],[7,5.9,208,176,28],
  [11,5.75,195,176,27],[16,5.6,177,175,26],[19,5.6,165,175,26],
  [22,5.2,155,174,24],[25,5,145,173,22],[27,5.1,138,173,22],
  [31,4.8,125,172,20],[36,4.6,112,172,19],[39,4.3,104,172,18],
  [40,4.3,101,172,17],[41,3.6,97,171,15],[44,4.1,88,171,16],
  [46,4.25,78,170,16],[48,4,68,170,14],[51,3.45,54,170,11],
  [54,2.85,42,170,9],[56,1.8,34,170,6],[57.5,0,30,170,0]
];
const leg=[
  [-2,0,349,278,0],[0,5.4,351,278,29],[4,6.6,359,278,32],
  [8,6.65,375,275,34],[11,6.7,387,273,36],[15,6.95,401,271,36],
  [19,6.95,418,268,37],[23.6,6.9,436,266,37],[26,6.6,445,266,35],
  [28,6.15,451,266,33],[31.6,6.05,467,266,33],[34,5.9,477,265,32],
  [37,6.1,486,263,34],[42,6.7,503,261,38],[45,6.45,513,261,36],
  [48,5.8,522,259,33],[49,6.15,526,257,33],[51,6.35,533,256,34],
  [54,5.7,542,256,30],[57,5,550,256,26],[59,4.5,555,256,25],
  [61,4.25,562,255,24],[63,4.6,570,254,24],[66,5.3,582,253,26],
  [68,6,590,251,28],[70.8,6.1,600,251,28],[71.6,5.4,602,252,25],[72,0,603,252,0]
];
const faces={
  fox:{
    x:0,y:0,
    head:[[-22,2,41,314,9],[-21,8,45,314,31],[-18.5,12,56,314,49],[-15,12,72,314,49],
      [-13.3,11.5,80,314,44],[-11,11.45,89,314,44],[-8,14.25,100,314,56],
      [-5.7,14.2,109,314,54],[-3.4,12.5,116,314,47],[-1.4,9.2,121,314,34],[1,4,124,314,16]],
    ear:[[-31.6,.2,8,268,1,11.6],[-30,1.8,14,271,6,11],[-26,4.1,29,278,16,9.7],
      [-22,5.6,43,282,22,8.6],[-18,6.15,61,285,24,7.9],[-15,4.7,72,285,18,7.8],[-13,0,79,288,0,7]]
  },
  panther:{
    x:627,y:0,
    head:[[-23.5,3,26,314,12],[-22,7.7,32,314,32],[-19,11,44,314,44],[-16,12,58,314,50],
      [-13.4,12.35,70,314,52],[-11.2,12.5,81,314,51],[-9,13.5,90,314,56],
      [-6.7,13.6,99,314,56],[-4,12,108,314,51],[-1,8.9,115,314,37],[1,4,119,314,16]],
    ear:[[-26.5,.5,18,269,2,11.2],[-25.5,2.65,21,269,10,11],[-23,4.55,31,271,17,10.6],
      [-20.6,4.8,41,273,19,10.25],[-18,4.15,52,274,16,10],[-16,3,59,279,12,9.4],[-14,0,65,281,0,8]]
  },
  panda:{
    x:0,y:636,
    head:[[-22.5,4,25,314,16],[-21,8,33,314,33],[-18,12,46,314,54],[-15,12.5,60,314,55],
      [-13,12.4,72,314,51],[-11,12.2,81,314,50],[-9,14.2,91,314,61],
      [-6.5,14.8,102,314,66],[-4,14.15,111,314,61],[-1.5,11.2,117,314,49],[1,4,120,314,19]],
    ear:[[-28.7,.3,5,261,1,11.2],[-27.5,2.9,9,264,12,10.7],[-25,4.7,20,269,20,10.1],
      [-22,5.45,34,271,24,9.8],[-18,5.6,51,273,24,9.6],[-15,4.6,65,275,19,9.2],[-13,0,72,278,0,8.8]]
  },
  bunny:{
    x:627,y:636,
    head:[[-19,2,72,314,10],[-18.4,6,75,314,24],[-16.8,9,80,314,35],[-14,10.65,89,314,40],
      [-12,10.8,96,314,41],[-10,10.9,105,314,42],[-8,12.6,112,314,49],
      [-5.8,13.5,121,314,51],[-3,12.5,129,314,48],[-1,9.2,133,314,36],[1,4,136,314,16]],
    ear:[[-38.6,.2,-5,285,1,6.2],[-37,1.8,1,286,8,6.1],[-33,3.15,15,287,14,5.9],
      [-28,3.7,36,289,17,5.5],[-23,3.5,55,290,16,5.1],[-19,3,71,293,13,4.85],[-16,0,81,295,0,4.4]]
  }
};

const edge=(a,b)=>Math.atan2(a[0]-b[0],b[1]-a[1]);
const rotate=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const stride=8, slices=32;

// Along the elbow and knee, blend bone directions through the joint with
// a quadratic rounded centreline. This preserves volume at deep bends.
function spine(y,origin,start,bends){
  let dx=0,dy=0,r=start,heading=start;
  for(const [at,next,radius] of bends){
    const t=Math.max(0,Math.min(1,(y-at+radius)/(2*radius)));
    const arc=y>at+radius?y-at:t*t*radius;
    dx+=(Math.sin(heading)-Math.sin(next))*arc;
    dy+=(Math.cos(next)-Math.cos(heading))*arc;
    r+=rotate(heading,next)*t;
    heading=next;
  }
  return [origin[0]-y*Math.sin(start)+dx,origin[1]+y*Math.cos(start)+dy,Math.cos(r),Math.sin(r)];
}
const circle=Array.from({length:slices},(_,j)=>[Math.cos(j*2*Math.PI/slices),Math.sin(j*2*Math.PI/slices)]);
function geometry(id){
  const {ear,head,x:atlasX,y:atlasY}=faces[id];
  const pieces=[],indices=[];
  let count=0;
  function part(rows,depth,z,side=0){
    const first=count;
    for(let i=0;i<rows.length;i++){
      for(let j=0;j<slices;j++){
        const v=first+i*slices+j,w=first+i*slices+(j+1)%slices;
        if(i)indices.push(v-slices,v,w-slices,w-slices,v,w);
        count++;
      }
    }
    const group=rows===leg?"legs":rows===sleeve?"arms":(rows===head||rows===ear)?"head":"torso";
    pieces.push({rows,depth,z,side,first,group});
  }
  for(const side of [-1,1])part(leg,.93,-3,side);
  for(const side of [-1,1])part(sleeve,1.05,0,side);
  part(jacket,.64,1);
  part(seat,.61,-1.7);
  for(const side of [-1,1])part(ear,.82,2,side);
  part(head,.9,3.5);
  const data=new Float32Array(count*stride);
  function update({legs,arms,lean,roll}){
    const neck=[41.5*Math.sin(lean),-70-41.5*Math.cos(lean)];
    for(const {rows,first,depth,z,side} of pieces){
      let offset=first*stride;
      let origin=[0,-70],start=rows===seat?0:lean,bends=[];
      if(rows===head||rows===ear){origin=neck;start=roll;}
      if(side&&rows!==ear){
        const [a,b,c]=(rows===leg?legs:arms)[side===-1?0:1];
        origin=a;start=edge(a,b);
        const l=Math.hypot(a[0]-b[0],a[1]-b[1]);
        bends=[[l,edge(b,c),rows===leg?6.9:5.8]];
        if(rows===leg)bends.push([l+Math.hypot(c[0]-b[0],c[1]-b[1]),0,3.3]);
      }
      for(let i=0;i<rows.length;i++){
        const [y,r,axis,mid,span]=rows[i],a=rows[Math.max(i-1,0)],b=rows[Math.min(i+1,rows.length-1)];
        const [x0,y0,cs,sn]=spine(y,origin,start,bends);
        // The sleeve head sits underneath the yoke. It rises with the arm
        // and blends into the unmodified bone well before the elbow.
        const shoulder=rows===sleeve?Math.max(0,1-Math.max(0,y-2)/14):0;
        const tuck=shoulder*Math.min(1,Math.max(0,.82+.72*Math.cos(start-lean)));
        const slope=(a[1]-b[1])/(b[0]-a[0]);
        const lateral=rows===ear?side*rows[i][5]:0;
        for(const [x,f] of circle){
          data[offset++]=x0+cs*(r*x+lateral)-tuck*(side*.56+Math.sin(lean)*2.6);
          data[offset++]=y0+sn*(r*x+lateral)+tuck*Math.cos(lean)*2.6;
          data[offset++]=z+r*f*depth-tuck*1.1;
          data[offset++]=cs*x-sn*slope;data[offset++]=sn*x+cs*slope;data[offset++]=f/depth;
          const u=rows===sleeve?axis:mid+x*span*(rows===leg||rows===ear?-side:1);
          data[offset++]=(atlasX+(side===1?628-u:u))/1254;
          const v=rows===sleeve?mid-side*x*span:axis;
          const collar=id==="bunny"&&rows===jacket?Math.max(0,(160-v)*.36):0;
          data[offset++]=(atlasY+v+collar)/1254;
        }
      }
    }
    return data;
  }
  return {indices:new Uint16Array(indices),update,pieces};
}

const vertex=`
attribute vec3 position,normal;
attribute vec2 atlas;
varying vec2 uv;
varying vec3 N;
void main(){
  uv=atlas;
  N=normalize(normal);
  gl_Position=vec4(position.x/94.,-(position.y+77.)/94.,-position.z/64.,1.);
}`;
const fragment=`
precision mediump float;
varying vec2 uv;
varying vec3 N;
uniform sampler2D uniformMap;
void main(){
  vec4 sampleColor=texture2D(uniformMap,uv);
  if(sampleColor.a<.4)discard;
  vec3 n=normalize(N), key=normalize(vec3(.6,-.8,.5));
  float light=max(0.,dot(n,key));
  float edge=1.-clamp(n.z,0.,1.);
  float rim=edge*edge*edge;
  vec3 albedo=sampleColor.rgb;
  vec3 value=albedo*(vec3(.94,.99,1.06)+light*vec3(.16,.14,.10));
  value+=rim*mix(vec3(.045,.075,.14),vec3(.36,.29,.18),light);
  gl_FragColor=vec4(value,1.);
}`;

const models=new Map();
function modelFor(id){
  if(!models.has(id))models.set(id,geometry(id));
  return models.get(id);
}

export function createKit(onLost){
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=752;
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true});
  if(!gl)return null;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return null;
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,modelFor("fox").indices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  for(const [name,size,offset] of [["position",3,0],["normal",3,3],["atlas",2,6]]){
    const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,offset*4);
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  canvas.addEventListener("webglcontextlost",onLost);
  let current;
  return (c,joints,image,id)=>{
    const model=modelFor(id);
    if(current!==image){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      current=image;
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER,model.update(joints),gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES,model.indices.length,gl.UNSIGNED_SHORT,0);
    c.drawImage(canvas,-94,-171,188,188);
  };
}

// Use the outer meridians of the very same rings for silhouettes and ice cutouts.
export function drawOutline(c,joints,tint,id){
  const model=modelFor(id),data=model.update(joints);
  for(const {rows,first,group} of model.pieces){
    c.fillStyle=tint[group]||tint;
    c.beginPath();
    for(let j=0;j<rows.length*2;j++){
      const back=j>=rows.length;
      const row=back?2*rows.length-1-j:j;
      const k=(first+row*slices+(back?slices/2:0))*stride;
      c.lineTo(data[k],data[k+1]);
    }
    c.closePath();c.fill();
  }
}

// PCs with GPU acceleration disabled rasterize the same textured mesh at
// reduced resolution. Depth testing still handles crossed limbs and cuffs.
export function softwareKit(image){
  const cv=document.createElement("canvas");
  cv.width=image.naturalWidth;cv.height=image.naturalHeight;
  const ctx=cv.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  let texture;
  try{texture=ctx.getImageData(0,0,cv.width,cv.height).data;}
  catch{return null;}
  const width=cv.width,height=cv.height,size=470,scale=size/188;
  cv.width=cv.height=size;
  const frame=ctx.createImageData(size,size),pixels=new Uint32Array(frame.data.buffer);
  const texels=new Uint32Array(texture.buffer),depth=new Float32Array(size*size);
  return (c,joints,id)=>{
    const model=modelFor(id),indices=model.indices;
    const vertices=model.update(joints);
    pixels.fill(0);depth.fill(-Infinity);
    for(let i=0;i<vertices.length;i+=stride){
      vertices[i]=(vertices[i]+94)*scale;vertices[i+1]=(vertices[i+1]+171)*scale;
      vertices[i+6]*=width;vertices[i+7]*=height;
    }
    for(let k=0;k<indices.length;k+=3){
      const a=stride*indices[k],b=stride*indices[k+1],d=stride*indices[k+2];
      const x0=vertices[a],y0=vertices[a+1],x1=vertices[b],y1=vertices[b+1],x2=vertices[d],y2=vertices[d+1];
      const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,det=dx*ey-dy*ex;
      if(Math.abs(det)<.0001)continue;
      const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),right=Math.min(size-1,Math.floor(Math.max(x0,x1,x2)));
      const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),bottom=Math.min(size-1,Math.floor(Math.max(y0,y1,y2)));
      for(let y=top;y<=bottom;y++){
        for(let x=left;x<=right;x++){
          const u=((x-x0)*ey-(y-y0)*ex)/det,v=((y-y0)*dx-(x-x0)*dy)/det,t=1-u-v;
          if(u<-.0001||v<-.0001||t<-.0001)continue;
          const z=t*vertices[a+2]+u*vertices[b+2]+v*vertices[d+2],p=y*size+x;
          if(z<depth[p])continue;
          const tx=(t*vertices[a+6]+u*vertices[b+6]+v*vertices[d+6])|0;
          const ty=(t*vertices[a+7]+u*vertices[b+7]+v*vertices[d+7])|0;
          const color=texels[ty*width+tx];
          if((color>>>24)<100)continue;
          pixels[p]=color;depth[p]=z;
        }
      }
    }
    ctx.putImageData(frame,0,0);
    c.drawImage(cv,-94,-171,188,188);
  };
}
