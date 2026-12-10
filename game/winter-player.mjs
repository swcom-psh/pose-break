// Athlete dimensions are in local units, measured upwards from the soles.
export const winterProportions={
  shoulder:21, shoulderY:-105, hip:13, hipY:-63, headR:11, headH:13,
  arms:[[25,22],[25,22]],
  legs:[[[-9,-62],[-15,-35],[-17,-9]],[[9,-62],[15,-35],[17,-9]]]
};

const paths=new Map();
function shape(c,outline,fill,line,width=.9){
  let path=paths.get(outline);
  if(!path){path=new Path2D(outline);paths.set(outline,path);}
  c.fillStyle=fill;c.fill(path);
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(path);}
}
const ink="#172a46",blue="#1753bc",bright="#377ae2",navy="#263c5a",snow="#f3f8f3",lime="#c9f04b";

// Draw each sleeve in its own joint coordinates. The overlapping cuffs cover
// the elbow and wrist throughout their rotation, including when the arms fold.
function sleeve(c,a,b,tint,lower){
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  c.save();c.translate(...a);c.rotate(Math.atan2(dy,dx));c.scale(length/(lower?22:25),1);
  if(lower){
    shape(c,"M-3 -5 Q4 -6 12 -4.7 L21 -3.6 Q23 0 21 3.7 L9 5.2 Q2 6 -3 4.6 Q-6 0 -3 -5Z",tint||blue,tint?null:ink);
    if(!tint)shape(c,"M3 -4 Q10 -4.6 18 -3.4 L17 -1.4 4 .2Z",bright);
    shape(c,"M16.4 -4.1 L21 -3.5 21 4 16 4.6Z",tint||navy);
    shape(c,"M20 -3.4 Q23 -5 26 -4.3 Q30 -4 31 -.6 Q31 2.5 27.4 3.3 L25.3 3.6 Q23 6 20.6 5 L19 2.5Z",tint||lime,tint?null:ink,.8);
    if(!tint)shape(c,"M25 -3.5 Q29 -3.4 30 -.6 L29.4 1 Q27.5 -1 24.5 -.9Z","#edff9c");
  }else{
    shape(c,"M-3 -6.2 Q2 -8.1 9 -7.2 L23.3 -5.4 Q28 -3.7 27 1.9 Q26 5.8 21.5 6.1 L6 7.8 Q-1 8.1 -4 4.4 Q-7 .1 -3 -6.2Z",tint||blue,tint?null:ink,1);
    if(!tint){
      shape(c,"M-2 -5.9 Q4 -7.3 10 -6.3 L17 -5.4 14.5 -2.1 2 -.6Z",bright);
      shape(c,"M17.1 -5.3 L20.8 -4.9 17.6 5.3 13.9 5.7Z",snow);
    }
  }
  c.restore();
}
function placeSegment(c,restA,restB,a,b){
  const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
  c.translate(...a);c.rotate(angle(a,b)-angle(restA,restB));c.translate(-restA[0],-restA[1]);
}
function leg(c,side,joints,tint){
  const [hip,knee,ankle]=joints.map(([x,y])=>[x*side,y]);
  const [h,k,a]=winterProportions.legs[1];
  c.save();c.scale(side,1);
  c.save();placeSegment(c,h,k,hip,knee);
  shape(c,"M2 -65 Q9 -69 16 -62 L20 -38 Q19 -34 17 -32 Q13 -29 9 -33 L3 -50Z",tint||navy,tint?null:ink,1.15);
  if(!tint)shape(c,"M13 -60 Q15 -61 16 -58 L19 -41 16 -39 13 -48Z","#486586");
  c.restore();c.save();placeSegment(c,k,a,knee,ankle);
  shape(c,"M9 -36 Q12 -39 18 -37 Q21 -36 21 -32 L21 -11 18 -7 12 -10 10.7 -23Z",tint||"#354f70",tint?null:ink);
  if(!tint){
    shape(c,"M10.5 -35 Q15 -38 20 -34 L19.6 -29 Q15 -31 11.5 -29Z","#203752");
    shape(c,"M17 -24 L20 -25 20 -16 17 -15Z","#67829a");
  }
  c.restore();c.translate(ankle[0]-a[0],ankle[1]-a[1]);
  shape(c,"M11.6 -14 Q16 -15.5 21.7 -13 L22.8 -6 26 -3.5 Q28 -2 27.2 .3 Q22.2 2.7 11.4 1 L10 -1.4Z",tint||snow,tint?null:ink,1.1);
  if(!tint){
    shape(c,"M11 -4 Q17 -2.8 23.5 -5 L26 -3 26.6 -1.8 Q19.3 .5 10.7 -1Z","#bac8ca");
    shape(c,"M10.4 -1.8 Q17.7 -.3 26.9 -2 L27.3 .3 Q22.3 2.8 11.2 1Z",ink);
    shape(c,"M12.4 -11.8 L20.8 -12.3 21.2 -9.6 12.2 -9.1Z",blue);
  }
  c.restore();
}
function bodyShell(c,tint){
  shape(c,"M-10 -109 Q-15 -110 -20 -106 Q-23 -103 -20 -97 L-17 -78 -15 -62 Q-6 -57 0 -58 Q9 -57 15 -62 L17 -78 20 -97 Q23 -104 18 -107 Q14 -110 9 -109Z",tint||blue,tint?null:ink,1.3);
  if(tint)return;
  shape(c,"M-16 -105 Q-9 -110 -4 -108 L-6 -65 -13 -63 -16 -77Z",bright);
  shape(c,"M12 -106 Q18 -107 18.8 -101 L15 -65 10 -63 11 -77Z","#123c8b");
  shape(c,"M-15.3 -67 Q-.5 -63 15.3 -67 L15 -62 Q0 -57.3 -15 -62Z",navy);
  shape(c,"M-16 -101 Q0 -105 16 -101 L12 -78 Q0 -73 -12 -78Z",snow,ink,.55);
  shape(c,"M-15.2 -98 L-11.7 -96 -11 -81 -13 -80Z","#b5cece");
  // An outlined zero and a slanted one form the race number on the back.
  shape(c,"M-7 -95 Q-5 -97 -1 -96 L1 -95 -.6 -84.5 Q-1 -82 -4.6 -82 Q-9 -82 -9 -85Z M-5.1 -92.6 L-6.1 -86 -4 -85.4 -2.9 -92.8Z",ink);
  shape(c,"M4 -95 L9 -96 6.7 -82.2 3.1 -82 4.8 -91.8 2.6 -91.3Z",ink);
  shape(c,"M-8 -77 Q.2 -75 8 -77 L7.5 -75 -7.6 -75Z",lime);
  // A folded hood and the rear number identify the skier's back at a distance.
  shape(c,"M-12 -108.4 Q0 -112 12 -108.4 L11 -104.3 Q8.8 -99.5 0 -97.2 Q-8.9 -99.5 -11 -104.3Z","#244979",ink,.8);
  shape(c,"M-10.2 -106 Q-4.8 -102.3 -.3 -100 L-1 -98.8 Q-7.5 -101 -10.2 -104.1Z","#4d77a1");
}
function helmet(c,tint){
  shape(c,"M-8 2 Q-9 -1.5 -8.5 -6 L8.5 -6 Q9 -1 8 2 Q0 6 -8 2Z",tint||navy,tint?null:ink,.8);
  shape(c,"M-13.3 -13 Q-13.7 -22 -8 -26 Q-4 -29.5 3 -29 Q11 -28 13 -21 Q15 -16 13 -9 L10 -4 Q7 -.5 0 -.2 Q-7 -.6 -10.6 -4.7 Q-14 -8 -13.3 -13Z",tint||snow,tint?null:ink,1.2);
  if(tint)return;
  shape(c,"M1 -28 Q8 -28 11.3 -22.5 Q14 -17 12.8 -11.2 Q12 -5.6 5 -3 L2 -6 Q10 -14 6 -22Z","#c0d3db");
  shape(c,"M-9.6 -23.7 Q-7 -27.4 -4.4 -27.6 Q.6 -20.5 -.4 -7.8 L-4 -7.6 Q-3 -19.6 -9.6 -23.7Z",bright);
  shape(c,"M-11.8 -9 Q-5 -5.8 1 -5.8 Q8.3 -5.6 12.3 -9 L11 -5.1 Q7 -.6 0 -.6 Q-7 -.8 -10.5 -4.8Z","#668098");
  shape(c,"M-3.5 -6 L4 -6 3.4 -3 -3 -3Z",navy);
  shape(c,"M-1.8 -5.3 L2.3 -5.3 1.8 -4.2 -1.7 -4.2Z",lime);
  shape(c,"M5.1 -17.6 Q6.4 -18.1 6.8 -16.5 L6 -11.5 4.7 -11.3Z","#7d96a6");
}
export function drawWinterPlayer(c,joints,tint){
  const {arms,legs,drop,lean,roll}=joints;
  c.save();c.translate(0,drop);c.lineJoin="round";c.lineCap="round";
  legs.forEach((chain,i)=>leg(c,i?1:-1,chain,tint?.legs||tint));
  shape(c,"M-14 -66 Q0 -71 14 -66 L14 -58 Q9 -53 4 -53 L0 -58 -4 -53 -13 -57Z",tint?.legs||tint||navy,tint?null:ink);
  for(const [s,e] of arms)sleeve(c,s,e,tint?.arms||tint,false);
  c.save();c.translate(0,-63);c.rotate(lean);c.translate(0,63);
  bodyShell(c,tint?.torso||tint);
  c.translate(0,-109);c.rotate(roll-lean);c.scale(.91,.97);
  helmet(c,tint?.head||tint);c.restore();
  for(const [,e,w] of arms)sleeve(c,e,w,tint?.arms||tint,true);
  c.restore();
}
