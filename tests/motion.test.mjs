import {test} from "node:test";
import assert from "node:assert/strict";
import {walls,template,blend,easeBody,headRoll,hasLegs,JointTracker,judge} from "../game/pose.mjs";
import {avatarJoints,winterProfile} from "../game/avatar.mjs";

const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
const diff=(a,b)=>Math.abs((a-b+540)%360-180);
const length=(a,b)=>Math.hypot(b.y-a.y,b.x-a.x);
const chains=["ls le","le lw","rs re","re rw","lh lk","lk la","rh rk","rk ra"].map(s=>s.split(" "));

for(const rate of [30,60,120]){
  test(rate+" fps: every wall preserves segment length and sweeps both arms and legs continuously",()=>{
    let peak=0;
    const a=template("rest");
    for(const wall of walls){
      const b=template(wall.id);
      let prev=a;
      for(let i=1;i<=rate;i++){
        const target=blend(a,b,Math.min(1,i/(rate*.65)));
        const frame=easeBody(prev,target,1/rate);
        for(const [s,t] of chains){
          assert.ok(Math.abs(length(target[s],target[t])-length(a[s],a[t]))<1e-7);
          const change=diff(angle(frame[s],frame[t]),angle(prev[s],prev[t]));
          peak=Math.max(peak,change);
          if(i===rate)assert.ok(diff(angle(b[s],b[t]),angle(frame[s],frame[t]))<.1);
        }
        prev=frame;
      }
    }
    assert.ok(peak<300/rate,"peak "+peak+" degrees");
  });
  test(rate+" fps: a sudden elbow flex, diagonal reach, knee lift and head roll settle without overshoot",()=>{
    for(const [id,key] of [["goal","le lw"],["victory","rs re"],["kneeL","lh lk"],["bolt","head face"]]){
      const [p,q]=key.split(" "),goal=template(id);
      let body=template("t");
      const error=()=>diff(angle(body[p],body[q]),angle(goal[p],goal[q]));
      const initial=error();
      let prior=initial,t90=Infinity;
      for(let i=1;i<=rate;i++){
        body=easeBody(body,goal,1/rate);
        const e=error();
        assert.ok(e<=prior+.001);
        assert.ok(prior-e<=840/rate+.001);
        if(e<=initial*.1)t90=Math.min(t90,i/rate);
        prior=e;
      }
      assert.ok(t90<=.15,key+": "+t90);
      assert.ok(prior<.01);
    }
  });
}
test("directly opposed forearms travel outside the torso with no singularity",()=>{
  const halfway=blend(template("goal"),template("robot"),.5);
  assert.ok(halfway.lw.x<halfway.le.x-.29);
});
test("a lost ankle does not teleport the knee or supply a missing landmark to scoring",()=>{
  const raised=template("kneeL"),upper=template("t");
  delete upper.la;delete upper.ra;delete upper.face;
  let prev=raised;
  for(let i=0;i<30;i++){
    const next=easeBody(prev,upper,1/60);
    const prior=avatarJoints(winterProfile,prev),current=avatarJoints(winterProfile,next);
    const knee=j=>j.legs[0][1];
    assert.ok(Math.hypot(...knee(current).map((v,k)=>v-knee(prior)[k]))<5.5);
    if(i<6)assert.deepEqual(current.legs,avatarJoints(winterProfile,raised).legs);
    prev=next;
  }
  assert.equal(hasLegs(upper),false);
  assert.equal(judge(upper,"kneeL").ok,false);
  assert.ok(Math.abs(headRoll(prev))<.1);
  assert.ok(diff(angle(prev.lh,prev.lk),102)<.1);
});
test("small wrist noise is damped after landmark filtering and display interpolation",()=>{
  const track=new JointTracker(),pose=template("t");
  let displayed,rawSum=0,displaySum=0;
  for(let i=0;i<100;i++){
    const marks=Array(33);
    for(const [k,j] of Object.entries({head:0,ls:11,rs:12,le:13,re:14,lw:15,rw:16})){
      marks[j]={x:1-(320+pose[k].x*190)/640,y:(180+pose[k].y*190)/360,visibility:1};
    }
    marks[15].y+=(i%2?1:-1)*2/360;
    const sample=track.read(marks,640,360,i*1000/30).body;
    displayed=easeBody(displayed,sample,1/60);
    displayed=easeBody(displayed,sample,1/60);
    if(i>=20){
      rawSum+=Math.atan2(2,.30*190)**2;
      displaySum+=(diff(angle(displayed.le,displayed.lw),180)*Math.PI/180)**2;
    }
  }
  assert.ok(Math.sqrt(displaySum/rawSum)<.2);
});
