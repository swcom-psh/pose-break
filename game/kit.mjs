// Tailoring lines on the atlas correspond to rings on each garment. A row is
// [distance along bone, radius, lengthwise UV, transverse UV centre, half span].
const jacket=[
  [-48,5.2,184,625,32],[-47,6.1,194,625,38],[-45,8.1,207,625,51],
  [-43.8,10.4,217,625,63],[-43.5,15.6,228,625,123],[-42.9,19.4,233,625,138],
  [-40,21.6,249,625,144],[-36,21.6,275,625,143],[-32,20.8,310,625,141],
  [-28,19.1,340,625,136],[-24,17.9,371,624,127],[-18,16.5,415,623,110],
  [-13,15.8,451,623,106],[-10,15.8,470,623,106],[-8,16.2,488,623,107],
  [-5,16.7,510,624,113],[0,18,545,625,125],[5,19,584,625,136],
  [8,19.6,601,625,143],[10.3,19.6,617,625,145]
];
const hair=[
  [-31.8,2,0,625,13],[-30,8,12,625,51],[-27,13.7,29,625,88],
  [-24,15.5,48,625,98],[-19.2,15.8,77,625,99],[-15.2,15.1,102,625,95],
  [-12,13,121,625,82],[-9,12,141,625,76],[-6.2,10.5,158,625,67],
  [-4.2,8,170,625,51],[-2,6,181,625,36],[1,5,190,625,30]
];
const sleeve=[
  [-6,0,522,282,1],[-4.6,3.2,515,283,23],[-2.5,5.8,500,282,43],
  [0,6.6,486,282,51],[2,6.9,470,284,47],[6,6.65,440,285,42],[11,6.4,401,285,36],
  [15,6.2,371,285,36],[17,6.5,357,285,38],[20,6.6,338,285,39],
  [22,6.2,324,286,37],[24,6.5,310,287,39],[26,6,296,287,36],
  [28,6.3,281,287,36],[31,5.9,259,288,35],[36,5.5,227,290,32],
  [42,5.1,188,292,30],[44.3,5.1,170,292,30],[44.7,4.7,164,292,26],
  [46.8,4.5,154,292,24],[47,3,149,290,16],[48.6,3.1,138,290,16],
  [50,3.6,121,290,19],[52,3.5,99,290,19],[54,2.7,74,290,15],
  [56,2,46,290,11],[57.7,1.3,27,290,7],[58,0,22,290,2]
];
const leg=[
  [-5.8,0,597,556,1],[-3,6,600,556,51],[1,8.3,603,559,55],[5,8.7,610,561,57],
  [9,8.5,624,563,59],[12,8.3,650,561,60],[16,8,692,557,55],
  [20,7.5,740,553,50],[23,7,778,549,47],[26,6.7,812,546,45],
  [28,6.4,832,546,44],[30,6.3,854,543,40],[32,6.7,875,543,43],[35,6.6,906,541,42],
  [39,6.4,952,537,44],[45,6,1030,530,41],[48,6.3,1068,527,43],
  [49.4,6.65,1084,526,44],[51,5.9,1102,526,39],[52.5,6.6,1121,524,45],
  [54.7,6.4,1148,524,43],[56,5.8,1167,523,37],[58,6.15,1192,519,39],
  [60,7.1,1211,514,45],[62,7.65,1227,513,48],[64,7.7,1240,513,48],[64.8,7,1245,513,45],[65,0,1246,513,1]
];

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
function geometry(){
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
    pieces.push({rows,depth,z,side,first});
  }
  for(const side of [-1,1])part(leg,.93,-3,side);
  for(const side of [-1,1])part(sleeve,1.05,0,side);
  part(jacket,.64,1);
  part(hair,.98,2.5);
  const data=new Float32Array(count*stride);
  function update({legs,arms,lean,roll}){
    const neck=[46*Math.sin(lean),-63-46*Math.cos(lean)];
    for(const {rows,first,depth,z,side} of pieces){
      let offset=first*stride;
      let origin=[0,-63],start=lean,bends=[];
      if(rows===hair){origin=neck;start=roll;}
      if(side){
        const [a,b,c]=(rows===leg?legs:arms)[side===-1?0:1];
        origin=a;start=edge(a,b);
        const l=Math.hypot(a[0]-b[0],a[1]-b[1]);
        bends=[[l,edge(b,c),rows===leg?7.3:6.3]];
        if(rows===leg)bends.push([l+Math.hypot(c[0]-b[0],c[1]-b[1]),0,3.3]);
      }
      for(let i=0;i<rows.length;i++){
        const [y,r,axis,mid,span]=rows[i],a=rows[Math.max(i-1,0)],b=rows[Math.min(i+1,rows.length-1)];
        const [x0,y0,cs,sn]=spine(y,origin,start,bends);
        // The sleeve head sits underneath the yoke. It rises with the arm
        // and blends into the unmodified bone well before the elbow.
        const shoulder=rows===sleeve?Math.max(0,1-Math.max(0,y-3)/17):0;
        const tuck=shoulder*Math.min(1,Math.max(0,.82+.72*Math.cos(start-lean)));
        const slope=(a[1]-b[1])/(b[0]-a[0]);
        for(const [x,f] of circle){
          data[offset++]=x0+cs*r*x-tuck*(side*.56+Math.sin(lean)*4.8);
          data[offset++]=y0+sn*r*x+tuck*Math.cos(lean)*4.8;
          data[offset++]=z+r*f*depth-tuck*1.1;
          data[offset++]=cs*x-sn*slope;data[offset++]=sn*x+cs*slope;data[offset++]=f/depth;
          const u=rows===sleeve?axis:mid+x*span*(rows===leg?-side:1);
          data[offset++]=(side===1?1250-u:u)/1254;
          data[offset++]=(rows===sleeve?mid-side*x*span:axis)/1254;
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

const model=geometry();
export function createKit(image,onLost){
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
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,model.indices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  for(const [name,size,offset] of [["position",3,0],["normal",3,3],["atlas",2,6]]){
    const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,offset*4);
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  canvas.addEventListener("webglcontextlost",onLost);
  return (c,joints)=>{
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER,model.update(joints),gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES,model.indices.length,gl.UNSIGNED_SHORT,0);
    c.drawImage(canvas,-94,-171,188,188);
  };
}

// Use the outer meridians of the very same rings for silhouettes and ice cutouts.
export function drawOutline(c,joints,tint){
  const data=model.update(joints);
  for(const {rows,first} of model.pieces){
    const group=rows===leg?"legs":rows===sleeve?"arms":rows===hair?"head":"torso";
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
  const indices=model.indices;
  return (c,joints)=>{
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
