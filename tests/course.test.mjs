import test from "node:test";
import assert from "node:assert/strict";
import {approachingWalls, createCourse, levels, practice, walls, template, judge,gateTiming,PoseHold,wallAward} from "../game/pose.mjs";

test("every named pose has a distinct scoring target",()=>{
  const ids=walls.map(w=>w.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const target of walls){
    for(const actual of walls){
      // Upper-body walls intentionally ignore stance on a full-body course.
      if(actual.legs && !target.legs)continue;
      assert.equal(judge(template(actual.id),target.id).ok,actual===target,actual.id+" against "+target.id);
    }
  }
});

test("each draw includes five distinct, progressively faster walls after common practice",()=>{
  assert.equal(practice.wall.id,"t");
  for(const level of Object.values(levels)){
    for(const random of [()=>0,()=>.5,()=>.99999]){
      const rounds=createCourse(level,random);
      assert.equal(rounds.length,5);
      const ids=[practice.wall.id,...rounds.map(r=>r.wall.id)];
      assert.equal(new Set(ids).size,ids.length);
      assert.deepEqual(rounds.map(r=>r.wall.group),level.groups);
      assert.deepEqual(rounds.map(r=>r.seconds),level.beats.map(n=>n*rounds[0].beat));
      assert.ok(rounds.every((r,i)=>!i || r.seconds<rounds[i-1].seconds));
    }
    assert.notDeepEqual(createCourse(level,()=>0),createCourse(level,()=>.99999));
  }
});

test("higher levels shorten every approach and add head gestures to the course",()=>{
  const easy=createCourse(levels.easy), normal=createCourse(levels.normal), hard=createCourse(levels.hard);
  const tiltedCount=course=>course.filter(r=>r.wall.tilt!==undefined).length;
  assert.deepEqual([easy,normal,hard].map(tiltedCount),[0,1,4]);
  for(let i=0;i<easy.length;i++){
    assert.ok(hard[i].seconds<normal[i].seconds && normal[i].seconds<easy[i].seconds);
  }
});

test("the queued wall keeps its arrival time through feedback and becomes the next target",()=>{
  for(const level of Object.values(levels)){
    const course=createCourse(level,()=>.25);
    for(let index=0;index<course.length;index++){
      const atStart=approachingWalls(course,index,0,level.visibleWalls);
      assert.equal(atStart.length,Math.min(level.visibleWalls,course.length-index));
      assert.deepEqual(atStart.map(g=>g.wall.id),course.slice(index,index+level.visibleWalls).map(r=>r.wall.id));
      assert.equal(atStart[0].remaining,course[index].seconds);
      if(atStart.length>1){
        for(const feedback of [.74,1.12]){
          const before=approachingWalls(course,index,course[index].seconds+feedback,level.visibleWalls);
          const next=approachingWalls(course,index+1,feedback,level.visibleWalls);
          assert.equal(before[1].number,next[0].number);
          assert.ok(Math.abs(before[1].remaining-next[0].remaining)<1e-8);
          assert.ok(next[0].remaining>.4);
        }
      }
    }
  }
});

test("the final three musical beats open scoring and the next gate inherits the same music clock",()=>{
  for(const level of Object.values(levels)){
    const course=createCourse(level);
    course.forEach((g,i)=>{
      const open=g.seconds-3*g.beat;
      assert.equal(gateTiming(g,open-.01).open,false);
      assert.equal(gateTiming(g,open).beatsLeft,3);
      assert.equal(gateTiming(g,g.seconds-g.beat).beatsLeft,1);
      if(i)assert.equal(gateTiming(course[i-1],course[i-1].seconds+.36).step,gateTiming(g,.36).step);
    });
  }
});
test("perfect requires measured hold at impact and a miss breaks the scoring streak",()=>{
  const h=new PoseHold();
  for(let t=0;t<=350;t+=50)h.update(true,t);
  assert.equal(h.grade(350),"miss");
  h.update(true,410);assert.equal(h.grade(410),"pass");
  for(let t=460;t<=710;t+=50)h.update(true,t);
  assert.equal(h.grade(730),"perfect");assert.equal(h.grade(1000),"pass");
  h.update(false,740);assert.equal(h.grade(750),"pass");
  h.interrupt();assert.equal(h.grade(760),"pass");h.reset();assert.equal(h.grade(760),"miss");
  let combo=0;
  const results=["perfect","perfect","miss","pass","perfect"].map(grade=>{
    const wall=wallAward(grade,combo);combo=wall.combo;return wall;
  });
  assert.deepEqual(results.map(w=>w.points),[160,185,0,100,185]);
});

test("full-body courses introduce stance, stride and balance by difficulty",()=>{
  for(const [i,level] of Object.values(levels).entries()){
    for(const random of [()=>0,()=>.5,()=>.99]){
      const full=createCourse(level,random,true);
      assert.equal(full.filter(r=>r.wall.legs).length,i+1);
      assert.equal(new Set(full.map(r=>r.wall.id)).size,5);
      assert.equal(createCourse(level,random,false).some(r=>r.wall.legs),false);
    }
  }
});
