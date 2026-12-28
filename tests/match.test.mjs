import test from "node:test";
import assert from "node:assert/strict";
import {recordScore,resultTitle,matchStats} from "../game/match.mjs";
import {wallAward} from "../game/pose.mjs";

const run=(...grades)=>{
  let streak=0;
  return grades.map(g=>{
    const award=wallAward(g,streak);
    streak=award.combo;
    return award;
  });
};

test("compare only completed rounds at each step of a duel",()=>{
  const first=run("pass","perfect","miss","perfect","pass");
  assert.deepEqual(matchStats(first,run("perfect")),{a:100,b:160,margin:60,winner:2});
  assert.deepEqual(matchStats(first,run("pass","pass")),{a:285,b:225,margin:-60,winner:1});
  assert.equal(matchStats(first,first).winner,0);
  assert.equal(matchStats(first,run("perfect","perfect","perfect","perfect","perfect")).b,1050);
});

test("clearing five walls is distinct from five perfect holds",()=>{
  assert.equal(resultTitle(run("perfect","perfect","perfect","perfect","perfect")),"올 퍼펙트!");
  assert.equal(resultTitle(run("pass","perfect","perfect","perfect","perfect")),"전부 돌파!");
  assert.equal(resultTitle(run("miss","perfect","pass","miss","perfect")),"3개 돌파!");
});

test("daily records are scoped by range and difficulty and survive a lower score",()=>{
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const today=new Date(2026,11,31,22),tomorrow=new Date(2027,0,1,1);
  assert.deepEqual(recordScore(storage,"110.full",400,today),{best:400,updated:false});
  assert.deepEqual(recordScore(storage,"110.full",350,today),{best:400,updated:false});
  assert.deepEqual(recordScore(storage,"110.full",800,today),{best:800,updated:true});
  assert.equal(recordScore(storage,"120.full",100,today).best,100);
  assert.equal(recordScore(storage,"110.upper",125,today).best,125);
  assert.equal(recordScore(storage,"110.full",100,tomorrow).best,100);
  assert.equal(recordScore(null,"110.full",100),null);
});
