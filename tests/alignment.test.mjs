import test from "node:test";
import assert from "node:assert/strict";
import {walls,template,judge,readBody,playerGuide,pickPlayer,headRoll,framingHint,JointTracker,PoseHold} from "../game/pose.mjs";
import {wallDepth} from "../game/art.mjs";
import {avatarJoints,captureProfile,captureHint,demoProfile} from "../game/avatar.mjs";
import {photoJoints,easePhotoBody} from "../game/photo.mjs";

function landmarks(id, {zoom=180,cx=320,cy=230,armScale=1}={}) {
  const b=template(id);
  for(const side of ["l","r"]){
    const shoulder=b[side+"s"];
    for(const joint of ["e","w"]){
      const p=b[side+joint];
      p.x=shoulder.x+(p.x-shoulder.x)*armScale;
      p.y=shoulder.y+(p.y-shoulder.y)*armScale;
    }
  }
  const mark=p=>({x:1-(cx+p.x*zoom)/640,y:(cy+p.y*zoom)/360,visibility:1});
  const pts=Array(33);
  for(const [key,index] of Object.entries({head:0,ls:11,rs:12,le:13,re:14,lw:15,rw:16}))
    pts[index]=mark(b[key]);
  const angle=headRoll(b)*Math.PI/180;
  for(const [index,sign] of [[2,-1],[5,1],[7,-1],[8,1]]){
    const offset=(index<6?.042:.082)*sign;
    pts[index]=mark({x:b.head.x+offset*Math.cos(angle),y:b.head.y+offset*Math.sin(angle)});
  }
  return pts;
}
function near(a,b){assert.ok(Math.abs(a-b)<1e-6,`${a} differs from ${b}`);}
test("small wrist jitter is damped while a raised arm tracks on its first observed frame",()=>{
  const tracker=new JointTracker(),start=landmarks("t");
  tracker.read(start,640,360,0);
  const before=start[15].x;
  start[15].x+=.002;
  const stable=tracker.read(start,640,360,35);
  assert.ok(stable.raw.lw.x>(1-start[15].x)*640 && stable.raw.lw.x<(1-before)*640);
  const raised=landmarks("cheer"),next=tracker.read(raised,640,360,70);
  near(next.raw.lw.y,raised[15].y*360);assert.equal(judge(next.body,"cheer").ok,true);
});
test("a hidden wrist is drawable briefly, without turning it into a measurement",()=>{
  const tracker=new JointTracker(),p=landmarks("goal");
  tracker.read(p,640,360,0);p[15].visibility=.1;
  const brief=tracker.read(p,640,360,110);assert.ok(brief.body);assert.ok(brief.estimated);
  assert.ok(tracker.read(p,640,360,220).issue);
  tracker.reset();assert.ok(tracker.read(p,640,360,230).issue);
});
test("hold survives one missed wrist without scoring the missing interval",()=>{
  const hold=new PoseHold();
  for(const ms of [0,80,160,240])hold.update(true,ms);
  hold.update(false,300);hold.update(true,365);near(hold.seconds,.24);
  hold.update(true,465);assert.equal(hold.locked,false);
  hold.update(true,565);assert.equal(hold.locked,true);
  hold.update(false,620);assert.equal(hold.locked,true);
  hold.reset();for(const ms of [0,100,200])hold.update(true,ms);
  hold.update(false,300);hold.update(true,550);near(hold.seconds,0);
  hold.update(true,1000);near(hold.seconds,0);
});
test("a bent elbow can still place the hand correctly, while opposite gestures fail",()=>{
  const b=template("t");
  b.le={x:b.ls.x-.31*Math.cos(Math.PI/6),y:b.ls.y+.31*Math.sin(Math.PI/6)};
  assert.equal(judge(b,"t").ok,true);
  assert.equal(judge(template("goal"),"t").ok,false);
});
test("photographed elbows stay attached and the original limb lengths survive every target pose",()=>{
  const photo={arms:[[[-16,-101],[-39,-97],[-62,-96]],[[16,-103],[38,-99],[65,-96]]],restRoll:0};
  for(const wall of walls){
    const {arms}=photoJoints(photo,template(wall.id));
    for(let i=0;i<2;i++){
      assert.deepEqual(arms[i][0],photo.arms[i][0]);
      for(let j=0;j<2;j++){
        const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
        near(dist(arms[i][j],arms[i][j+1]),dist(photo.arms[i][j],photo.arms[i][j+1]));
      }
    }
  }
});
test("display easing crosses the angle wrap without swinging the arm through its opposite pose",()=>{
  const a=template("t"),b=template("t");
  a.le.y+=.012;b.le.y-=.012;
  const next=easePhotoBody(a,b,1/60);
  assert.ok(next.le.x<next.ls.x-.25);
  assert.ok(next.le.y<a.le.y && next.le.y>b.le.y);
  assert.equal(easePhotoBody(next,null,.1),next);
  assert.equal(judge(b,"t").ok,true);
});
test("the wall approaches the avatar on the water lane and reaches its exact scale at contact",()=>{
  const depths=[0,.25,.6,1,1.2].map(wallDepth);
  assert.ok(depths[0]<depths[1] && depths[1]<depths[2] && depths[2]<depths[3]);
  near(depths[3],1);near(depths[4],1);
});
test("capture requires feet, and captures the clothing and scale of this frame only",()=>{
  const marks=landmarks("t",{zoom:180,cy:182});
  assert.ok(captureHint(marks));
  for(const [l,r,y] of [[23,24,.62],[25,26,.77],[27,28,.89],[31,32,.94]]){
    marks[l]={x:.54,y,visibility:1};marks[r]={x:.46,y,visibility:1};
  }
  assert.equal(captureHint(marks),"");
  const frame=(red,blue)=>({width:100,height:60,getContext:()=>({getImageData:()=>({
    data:Uint8Array.from({length:100*60*4},(_,i)=>[red,70,blue,255][i%4])
  })})});
  const one=captureProfile(marks,frame(203,34)),two=captureProfile(marks,frame(20,177));
  assert.equal(one.colors.shirt,"rgb(203,70,34)");assert.notEqual(one.colors.shirt,two.colors.shirt);
  marks[12].x-=.045;assert.ok(captureProfile(marks,frame(0,0)).shoulder>one.shoulder);
  marks[26].visibility=.05;assert.ok(captureHint(marks));assert.throws(()=>captureProfile(marks,frame(0,0)));
});
test("unreachable wall targets request reframing in source camera coordinates",()=>{
  const g=playerGuide(readBody(landmarks("rest"),640,360),"t");
  assert.equal(framingHint(g,640,360),"");
  assert.ok(framingHint({...g,cx:12},640,360));
  assert.ok(framingHint({...g,cy:3},640,360));
});
for(const wall of walls){
  test(wall.id+" accepts an upper body with no hip or leg landmarks, aligned at different scales",()=>{
    for(const armScale of [.8,1,1.22])for(const zoom of [115,180,207]){
      const sample=readBody(landmarks(wall.id,{armScale,zoom}),640,360);
      assert.equal(judge(sample.body,wall.id).ok,true);
      const guide=playerGuide(sample,wall.id);
      const rendered=avatarJoints(demoProfile,guide.actual),opening=avatarJoints(demoProfile,template(wall.id));
      for(let side=0;side<2;side++)for(let joint=0;joint<3;joint++){
        near(rendered.arms[side][joint][0],opening.arms[side][joint][0]);
        near(rendered.arms[side][joint][1],opening.arms[side][joint][1]);
      }
      near(rendered.roll,opening.roll);
    }
    assert.equal(judge(template("rest"),wall.id).ok,false);
  });
}
test("head walls require the correct mirror direction; missing eyes fall back to ears",()=>{
  for(const {id,tilt} of walls.filter(w=>w.tilt!==undefined)){
    const p=landmarks(id);const opposite=landmarks(tilt>0?"phone":"bolt");
    for(const i of [2,5,7,8])p[i]=opposite[i];
    assert.equal(judge(readBody(p,640,360).body,id).head,true);
    const neutral=landmarks("t");
    for(const i of [2,5,7,8])p[i]=neutral[i];
    assert.equal(judge(readBody(p,640,360).body,id).ok,false);
    const valid=landmarks(id);
    valid[2]=valid[5]=undefined;
    assert.equal(judge(readBody(valid,640,360).body,id).ok,true);
    valid[7]=valid[8]=undefined;
    assert.equal(judge(readBody(valid,640,360).body,id).ok,false);
  }
});
test("an arm-only wall works without face roll; an invisible wrist suspends recognition",()=>{
  const p=landmarks("t");
  for(const i of [2,5,7,8])p[i]=undefined;
  assert.equal(judge(readBody(p,640,360).body,"t").ok,true);
  p[15].visibility=.1;assert.ok(readBody(p,640,360).issue);
  p[15].visibility=1;p[15].x=NaN;assert.ok(readBody(p,640,360).issue);
});
test("an off-centre bystander cannot take over a locked turn; ambiguous overlap pauses",()=>{
  const a=landmarks("t"),b=landmarks("goal",{cx:90,zoom:75});
  const first=pickPlayer([b,a],null,false);
  assert.equal(first.marks,a);
  assert.equal(pickPlayer([a,b],first.anchor,true).marks,a);
  assert.equal(pickPlayer([b],first.anchor,true).marks,undefined);
  assert.equal(pickPlayer([],first.anchor,true).marks,undefined);
  assert.equal(pickPlayer([a,landmarks("goal",{cx:322})],first.anchor,true).marks,undefined);
  assert.equal(pickPlayer([b,a],first.anchor,true).marks,a);
});
test("a smaller spectator directly behind the participant cannot take over scoring",()=>{
  const player=landmarks("goal",{cx:340,zoom:205});
  const spectator=landmarks("t",{cx:320,zoom:103,cy:198});
  const choice=pickPlayer([spectator,player],null,false);
  assert.equal(choice.marks,player);
  assert.equal(pickPlayer([spectator],choice.anchor,true).marks,undefined);
  assert.equal(pickPlayer([spectator,player],choice.anchor,true).marks,player);
});
