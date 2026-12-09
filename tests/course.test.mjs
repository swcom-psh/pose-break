import test from "node:test";
import assert from "node:assert/strict";
import {approachingWalls, createCourse, levels, practice, walls, template, judge} from "../game/pose.mjs";

test("every named pose has a distinct scoring target",()=>{
  const ids=walls.map(w=>w.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const target of walls){
    for(const actual of walls){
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
      assert.deepEqual(rounds.map(r=>r.seconds),level.times);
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
