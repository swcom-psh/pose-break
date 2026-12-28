import {createKit,drawOutline,softwareKit} from "./kit.mjs";
// All distances are measured in the same local units as the pose openings.
export const winterProportions={
  shoulder:18.45, shoulderY:-105.5, hip:10, hipY:-70, headR:13, headH:13,
  arms:[[25,22],[25,22]],
  legs:[[[-6.65,-69.5],[-13.25,-39],[-15.35,-9]],[[6.65,-69.5],[13.25,-39],[15.35,-9]]]
};

export const racers=["fox","panther","panda","bunny"];
export let currentRacer=racers[0];
export function selectRacer(id){
  if(racers.includes(id))currentRacer=id;
}
export function randomRacer(except,rand=Math.random){
  const choices=racers.filter(id=>id!==except);
  return choices[Math.floor(rand()*choices.length)];
}

let renderer,software;
export function drawWinterPlayer(c,joints,tint){
  c.save();c.translate(0,joints.drop);
  const image=!tint&&document.getElementById("racers-atlas");
  if(image?.naturalWidth){
    if(renderer===undefined){
      try{renderer=createKit(()=>{renderer=null;});}catch{renderer=null;}
    }
    if(renderer)renderer(c,joints,image,currentRacer);
    else{
      software??=softwareKit(image);
      if(software)software(c,joints,currentRacer);
      else drawOutline(c,joints,"#192d54",currentRacer);
    }
  }else drawOutline(c,joints,tint||"#192d54",currentRacer);
  c.restore();
}
