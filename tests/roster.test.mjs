import {test} from "node:test";
import assert from "node:assert/strict";
import {template,walls} from "../game/pose.mjs";
import {avatarJoints,winterProfile} from "../game/avatar.mjs";
import {drawOutline} from "../game/kit.mjs";
import {racers,randomRacer,selectRacer} from "../game/winter-player.mjs";

test("shuffle always changes racers and can reach every other one",()=>{
  for(const from of racers){
    const others=racers.filter(id=>id!==from);
    assert.deepEqual(others.map((_,i)=>randomRacer(from,()=>i/others.length)),others);
    assert.notEqual(randomRacer(from,()=>.99999),from);
  }
});

function trace(id,joints){
  const outlines={arms:[],legs:[],torso:[],head:[]};
  const ctx={
    beginPath(){this.path=[];},
    lineTo(x,y){
      assert.ok(Number.isFinite(x)&&Number.isFinite(y));
      this.path.push([x,y]);
    },
    closePath(){},
    fill(){outlines[this.fillStyle].push(this.path);}
  };
  drawOutline(ctx,joints,{arms:"arms",legs:"legs",torso:"torso",head:"head"},id);
  return outlines;
}

test("all racers have distinct heads but identical limb and torso outlines on every gate",()=>{
  for(const wall of walls){
    const body=template(wall.id);
    const joints=avatarJoints(winterProfile,body);
    const heads=new Set();
    let shared;
    for(const id of racers){
      selectRacer(id);
      assert.deepEqual(avatarJoints(winterProfile,body),joints);
      const {head,...bodyParts}=trace(id,joints);
      heads.add(JSON.stringify(head));
      shared??=bodyParts;
      assert.deepEqual(bodyParts,shared);
    }
    assert.equal(heads.size,racers.length);
  }
  selectRacer(racers[0]);
});
