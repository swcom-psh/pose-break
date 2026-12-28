import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";

const root=new URL("../",import.meta.url);
const home=new URL("https://swcom-psh.github.io/pose-break/");
const page=readFileSync(new URL("index.html",root),"utf8");

test("the Pages entry and its resources work under the repository subdirectory",()=>{
  const urls=new Set();
  function check(ref,base=home){
    const url=new URL(ref,base);
    assert.ok(url.href.startsWith(home.href),url.href);
    const file=new URL(url.href.slice(home.href.length),root);
    assert.ok(statSync(file).isFile(),file.href);
    if(urls.has(url.href))return;
    urls.add(url.href);
    if(url.pathname.endsWith(".css")){
      const css=readFileSync(file,"utf8");
      for(const [,path] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g))check(path,url);
    }
    if(url.pathname.endsWith(".mjs")&&!url.pathname.includes("/vendor/")){
      const code=readFileSync(file,"utf8");
      for(const [,path] of code.matchAll(/(?:from\s+|import\(\s*)["']([^"']+)["']/g))check(path,url);
    }
  }
  for(const [,path] of page.matchAll(/(?:src=|href=|import\()["']([^"']+)["']/g)){
    if(!path.startsWith("data:"))check(path);
  }
  for(const path of ["app.mjs","camera.mjs","vendor/vision_bundle.mjs","assets/racers.webp","style.css"]){
    assert.ok(urls.has(new URL("game/"+path,home).href),path);
  }
  for(const variant of ["vision_wasm_internal","vision_wasm_nosimd_internal"]){
    for(const ext of ["js","wasm"])check("game/vendor/wasm/"+variant+"."+ext);
  }
  check("game/assets/pose_landmarker_lite.task");
});

test("the public page excludes the offline model and includes each racer once",()=>{
  assert.doesNotMatch(page,/poseBreakOffline|application\/octet-stream|\.task\b|\.wasm\b/);
  const covers=Array.from(page.matchAll(/data-cover="([^"]+)"/g),m=>m[1]).sort();
  assert.deepEqual(covers,["bunny","fox","panda","panther"]);
});
