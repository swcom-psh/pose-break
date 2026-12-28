import {createKit,drawOutline,softwareKit} from "./kit.mjs";
// All distances are measured in the same local units as the pose openings.
export const winterProportions={
  shoulder:21, shoulderY:-105, hip:13, hipY:-63, headR:11, headH:13,
  arms:[[25,22],[25,22]],
  legs:[[[-9,-62],[-15,-35],[-17,-9]],[[9,-62],[15,-35],[17,-9]]]
};

let renderer;
export function drawWinterPlayer(c,joints,tint){
  c.save();c.translate(0,joints.drop);
  if(!tint&&renderer===undefined){
    const image=document.getElementById("uniform");
    if(image?.naturalWidth){
      const fallback=()=>{renderer=softwareKit(image);};
      try{renderer=createKit(image,fallback);}catch{renderer=null;}
      if(!renderer)fallback();
    }
  }
  if(tint||!renderer)drawOutline(c,joints,tint||"#192d54");
  else renderer(c,joints);
  c.restore();
}
