import test from "node:test";
import assert from "node:assert/strict";
import {Camera,errorMessage} from "../game/camera.mjs";

function cameraFixture(){
  const video={readyState:4,currentTime:0};
  const track={readyState:"live",stop(){this.readyState="ended";}};
  const cam=new Camera(video);
  cam.stop();
  cam.active=true;
  cam.stream={getVideoTracks:()=>[track],getTracks:()=>[track]};
  cam.model={detectForVideo(_video,_now,consume){consume({landmarks:[]});}};
  return {cam,video,track};
}

test("a frozen camera allows a retry even if the device reports a live track",()=>{
  const {cam}=cameraFixture();
  cam.read(100);
  assert.equal(cam.read(160),undefined);
  assert.throws(()=>cam.read(5300),/다시 연결/);
});

test("a stream which never supplies its first frame also times out",()=>{
  const {cam,video}=cameraFixture();
  video.readyState=1;
  cam.read(0);
  assert.throws(()=>cam.read(5100),/다시 연결/);
});

test("missing people and intermittent frames are distinct from a failed device",()=>{
  const {cam,video,track}=cameraFixture();
  for(let i=0;i<12;i++){
    video.currentTime+=.1;
    assert.ok(cam.read(i*1000).issue);
    assert.equal(cam.read(i*1000+100),undefined);
  }
  track.stop();
  assert.throws(()=>cam.read(12400),/연결/);
  cam.stop();
  assert.equal(cam.read(30000),undefined);
  assert.equal(video.srcObject,null);
});

test("leaving while permission is pending releases the late camera stream",async t=>{
  let grant;
  const pending=new Promise(resolve=>{grant=resolve;});
  const {cam,video}=cameraFixture();
  const track={stop(){this.stopped=true;}};
  const original=Object.getOwnPropertyDescriptor(globalThis,"navigator");
  Object.defineProperty(globalThis,"navigator",{value:{mediaDevices:{getUserMedia:()=>pending}},configurable:true});
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,"navigator",original);
    else delete globalThis.navigator;
  });
  const opening=cam.open();
  cam.stop();
  grant({getTracks:()=>[track]});
  assert.equal(await opening,false);
  assert.equal(track.stopped,true);
  assert.equal(video.srcObject,null);
  assert.equal(cam.active,false);
});

test("Pages errors give recovery instructions even without local files",()=>{
  assert.match(errorMessage({name:"NotAllowedError"}),/권한/);
  assert.match(errorMessage(new Error("fetch failed")),/인터넷|새로고침/);
});
