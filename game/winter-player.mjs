// All distances are measured in the same local units as the pose openings.
export const winterProportions={
  shoulder:21, shoulderY:-105, hip:13, hipY:-63, headR:11, headH:13,
  arms:[[25,22],[25,22]],
  legs:[[[-9,-62],[-15,-35],[-17,-9]],[[9,-62],[15,-35],[17,-9]]]
};

// Profiles describe the radius of each section along its joint axis. Both the
// lit meshes and their orthographic cutouts are built from these sections.
const JACKET=0, WHITE=1, TROUSERS=2, NECK=3, SKIN=4, HAIR=5, BACK=6, SLEEVE=7, SOLE=8, SHOE=9, LOCK=10;
const colors=["#203854","#fffdf4","#53596a","#d9976d","#ffc18f","#222431","#223b5a","#253e60","#d6e0e4","#f7f8fa","#292a37"];
function model(material,depth,rows){
  return {material,depth,rows};
}
// The hair, ears and nape turn together. The shirt collar follows the shoulders.
const head=model(SKIN,1.06,[[-26,0],[-23,8],[-16,11],[-11,10.6],[-7,9],[-4,6],[-3,0]]);
const hair=model(HAIR,1.08,[[-29.6,0],[-29.2,4.1],[-27.8,8.1],[-25,11.6],[-21,13.2],[-17,13.6],[-13,12.6],[-9,10.8],[-6.6,8.8],[-5.6,6],[-5.2,0]]);
const lock=model(LOCK,.55,[[-7,0],[-4,2.3],[-1,3.1],[2,2.6],[5,1.1],[6.8,0]]);
const ear=model(SKIN,1,[[-3.7,0],[-3,1.4],[-1,2],[1,1.7],[3.3,.9],[3.7,0]]);
const neckPiece=model(NECK,1.13,[[-10,0],[-8,5],[-1,5.2],[3,6],[5,0]]);
const collar=model(WHITE,1.05,[[-3.2,0],[-2.9,6.6],[-1,7.8],[1.3,8.6],[2,7.9],[2.4,0]]);
const coat=model(BACK,.65,[[-47,0],[-46,8],[-43,18],[-41,21],[-37,21.4],[-31,20.5],[-23,18.7],[-14,16.9],[-9,16.7],[-2,17.6],[5,18.8],[8.5,19.3],[9.3,18.8],[10,4],[10.2,0]]);
const seat=model(TROUSERS,.7,[[-6,0],[-4,14],[1,16],[7,15],[10,6],[11,0]]);
const upper=model(SLEEVE,1,[[-6,0],[-5,4],[-2,6.3],[1,7.1],[5,7],[13,6.2],[20,5.8],[22,6.1],[24,5.5],[27,5.2],[30,0]]);
const fore=model(JACKET,1,[[-5,0],[-4,4],[-2,5.3],[1.5,5.8],[4,5.4],[5,5.7],[9,5.4],[16,4.9],[20,4.9],[20.4,4.6],[20.5,0]]);
const cuff=model(WHITE,1,[[17,0],[18,4],[21.9,4.1],[22.4,3.9],[22.5,0]]);
const hand=model(SKIN,.85,[[20.8,0],[21,2.8],[23,3.1],[25.3,3.8],[29,3.4],[31.4,2.7],[32.3,1.3],[32.5,0]]);
const thumb=model(SKIN,1,[[-2.5,0],[-2,1.3],[.4,1.6],[2,1.2],[3.2,0]]);
const thigh=model(TROUSERS,.96,[[-6,0],[-4,6],[2,8.2],[10,8.3],[21,7],[24,6.6],[27,6.9],[30,5.1],[33,0]]);
const shin=model(TROUSERS,1,[[-5,0],[-4,4.6],[0,6.3],[4,6.6],[15,5.8],[20,5.6],[21.4,6.2],[23,5.7],[24.4,6.3],[25.8,5.9],[26,0]]);
const sneaker=model(SHOE,1.13,[[-3,0],[-2.6,4.5],[-1.7,5.65],[-.6,5.6],[1,5.3],[3,5.7],[5,6.4],[6.5,6.7],[8.2,6.5],[8.6,0]]);
const sole=model(SOLE,1.15,[[7,0],[7.4,6.6],[8,7],[9.8,6.95],[10.7,6.3],[11,0]]);

function parts(joints){
  const {legs,arms,lean,roll}=joints;
  const list=[];
  function place(mesh,group,[x,y],angle,z){
    list.push({mesh,group,x,y,angle,z});
  }
  const angle=(a,b)=>Math.atan2(a[0]-b[0],b[1]-a[1]);
  const offset=([x,y],r,dx,dy)=>[x+Math.cos(r)*dx-Math.sin(r)*dy,y+Math.sin(r)*dx+Math.cos(r)*dy];
  const waist=[0,-63],neck=offset(waist,lean,0,-46);
  legs.forEach(([h,k,a],i)=>{
    const foot=[a[0]+(i?1.4:-1.4),a[1]];
    place(thigh,"legs",h,angle(h,k),-2);
    place(shin,"legs",k,angle(k,a),-1);
    place(sneaker,"legs",foot,0,1);
    place(sole,"legs",foot,0,1);
  });
  place(seat,"legs",waist,0,0);
  arms.forEach(([s,e])=>place(upper,"arms",s,angle(s,e),0));
  place(coat,"torso",waist,lean,0);
  place(neckPiece,"torso",neck,lean,2);
  place(collar,"torso",neck,lean,4.2);
  place(head,"head",neck,roll,2);
  for(const side of [-1,1]){
    place(ear,"head",offset(neck,roll,side*11.5,-11.8),roll-side*.23,1.8);
  }
  place(hair,"head",neck,roll,3.1);
  for(const [x,y,r,z] of [[-10.3,-18.8,.3,7.9],[-7.9,-13.2,-.31,8.7],[-4.1,-11.5,-.27,10.2],[.3,-11.9,-.08,10.5],[5,-11.7,.09,9.6],[8.4,-14.3,.2,8.6],[10.5,-19,-.12,7.8]]){
    place(lock,"head",offset(neck,roll,x,y),roll+r,z);
  }
  arms.forEach(([,e,w],i)=>{
    const r=angle(e,w);
    place(fore,"arms",e,r,1);
    place(cuff,"arms",e,r,1);
    place(hand,"arms",e,r,2);
    place(thumb,"arms",offset(e,r,i?3.4:-3.4,25.5),r+(i?-.36:.36),3.4);
  });
  return list;
}

function outline(mesh){
  if(mesh.outline)return mesh.outline;
  const path=new Path2D();
  for(const [y,r] of mesh.rows)path.lineTo(r,y);
  for(const [y,r] of [...mesh.rows].reverse())path.lineTo(-r,y);
  path.closePath();mesh.outline=path;
  return path;
}
function flat(c,pieces,tint){
  for(const {mesh,group,x,y,angle} of pieces){
    c.save();c.translate(x,y);c.rotate(angle);
    const paint=tint?.[group]||tint;
    if(paint)c.fillStyle=paint;
    else{
      const r=Math.max(...mesh.rows.map(row=>row[1]));
      const g=c.createLinearGradient(-r,0,r,0);
      g.addColorStop(0,"#203351");g.addColorStop(.25,colors[mesh.material]);
      g.addColorStop(.8,colors[mesh.material]);g.addColorStop(1,"#ffdebb");
      c.fillStyle=g;
    }
    c.fill(outline(mesh));
    if(!paint){
      c.clip(outline(mesh));
      if(mesh===coat){c.fillStyle="#13283f";c.fillRect(-.28,-45,.56,54);}
    }
    c.restore();
  }
}

// Rings share normals across their circumference. A single orthographic camera
// keeps the scored outline fixed even when elbows or knees pass one another.
function surface(mesh){
  const data=[],n=28;
  const rows=mesh.rows;
  function vertex(i,j){
    const [y,r]=rows[i],a=j*2*Math.PI/n;
    const [y0,r0]=rows[Math.max(0,i-1)],[y1,r1]=rows[Math.min(rows.length-1,i+1)];
    const x=Math.cos(a),z=Math.sin(a);
    data.push(r*x,y,r*z*mesh.depth,x,-(r1-r0)/(y1-y0),z/mesh.depth);
  }
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
    vertex(i,j);vertex(i+1,j);vertex(i,j+1);
    vertex(i,j+1);vertex(i+1,j);vertex(i+1,j+1);
  }
  return new Float32Array(data);
}
const vertexSource=`
attribute vec3 position,normal;
uniform vec3 origin;
uniform mat2 turn;
varying vec3 N, local;
void main(){
  local=position;
  vec3 p=vec3(turn*position.xy,position.z)+origin;
  N=normalize(vec3(turn*normal.xy,normal.z));
  gl_Position=vec4(p.x/94.,-(p.y+77.)/94.,-p.z/64.,1.);
}`;
const fragmentSource=`
precision mediump float;
varying vec3 N,local;
uniform float kind;
uniform vec3 pigment;
void main(){
  vec3 n=normalize(N), color=pigment;
  float y=local.y, x=abs(local.x), gloss=.08;
  if(kind==5.||kind==10.){
    float wave=(local.x+1.9*sin(.18*y)+.28*y)*(1.1+.012*y);
    float strands=sin(wave*3.5)*.055+sin(wave*6.)*.045;
    color*=.98+strands+.12*sin(wave)+.065*cos(1.9*wave);
    gloss=.10;
  }
  if(kind==6.){
    float seam=abs(x-12.+1.5*cos(y*.095));
    color*=.79+.21*smoothstep(.0,.26,x);
    color*=.8+.2*smoothstep(.0,.25,seam);
    if(y>-.7 && x<.45+.035*y)color*=.63;
    if(y>7.6)color*=.82;
    if(y< -36.)color*=.72+.28*smoothstep(-46.,-36.,y);
    color*=1.+.022*cos(.95*local.x+.38*y);
    float drape=sin(y*.95+.58*x)+.44*sin(1.88*y+.6*x);
    color*=1.+.06*drape*smoothstep(7.,17.,x)*(1.-smoothstep(2.,13.,abs(y+12.)));
  }
  if(kind==0.&&y>17.9)color*=.87;
  if(kind==2.)color*=.88+.12*smoothstep(.0,.55,abs(x-4.8));
  if(kind==4.&&y>27.5&&x<2.4)color*=.92+.08*smoothstep(.0,.16,abs(mod(local.x+.7,1.4)-.7));
  if(kind==9.){
    float band=y+.095*x*x;
    if(band>1.2 && band<3.3)color=vec3(.14,.22,.34);
    if(x<1. && y<2.2)color=vec3(.19,.28,.42);
    if(y>4. && y<4.35)color*=.72;
    color*=.72+.26*smoothstep(-2.7,1.5,y);
  }
  if(kind==8. && y>9.6)color=vec3(.15,.20,.25);
  vec3 light=normalize(vec3(.68,-.81,.52));
  float diff=dot(light,n);
  vec3 ambient=mix(vec3(.53,.64,.84),vec3(.91,.94,1.),n.z);
  vec3 value=color*(.81*ambient+.48*max(0.,diff)*vec3(1.12,1.,.87));
  value+=vec3(1.,.93,.81)*gloss*pow(max(0.,dot(n,normalize(light+vec3(0,0,1)))),26.);
  float rim=pow(clamp(1.-n.z,0.,1.),2.);
  value+=rim*mix(vec3(.20,.34,.43),vec3(.75,.61,.40),smoothstep(-.3,.8,diff));
  gl_FragColor=vec4(value,1.);
}`;
function makeRenderer(){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=752;
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if(!gl)return null;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return null;
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  const [origin,turn,kind,pigment]=["origin","turn","kind","pigment"].map(name=>gl.getUniformLocation(program,name));
  const pos=gl.getAttribLocation(program,"position"),norm=gl.getAttribLocation(program,"normal");
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(norm);
  const rgb=colors.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255));
  const buffers=new Map();
  canvas.addEventListener("webglcontextlost",()=>{renderer=null;});
  return (c,pieces)=>{
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(const {mesh,x,y,z,angle} of pieces){
      if(!buffers.has(mesh)){
        const data=surface(mesh),buffer=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
        buffers.set(mesh,{buffer,count:data.length/6});
      }
      const {buffer,count}=buffers.get(mesh);
      const cs=Math.cos(angle),sn=Math.sin(angle);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(norm,3,gl.FLOAT,false,24,12);
      gl.uniform3f(origin,x,y,z);gl.uniformMatrix2fv(turn,false,[cs,sn,-sn,cs]);
      gl.uniform1f(kind,mesh.material);gl.uniform3fv(pigment,rgb[mesh.material]);
      gl.drawArrays(gl.TRIANGLES,0,count);
    }
    c.drawImage(canvas,-94,-171,188,188);
  };
}
let renderer;
export function drawWinterPlayer(c,joints,tint){
  const pieces=parts(joints);
  c.save();c.translate(0,joints.drop);
  if(!tint&&renderer===undefined)renderer=makeRenderer();
  if(tint||!renderer)flat(c,pieces,tint);
  else renderer(c,pieces);
  c.restore();
}
