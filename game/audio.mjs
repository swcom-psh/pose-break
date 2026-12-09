// Original eight-bar arcade theme: syncopated brass, octave bass and a short noise kit.
const harmony = [[53,57,60],[55,59,62],[52,55,59],[57,60,64],
  [50,53,57],[55,59,62],[53,57,60],[55,59,65]];
const tune = [
  [72,0,69,72,77,0,76,72], [74,0,71,74,79,78,79,0],
  [76,0,71,67,71,74,76,0], [81,0,79,76,72,0,76,79],
  [77,0,74,69,72,74,77,0], [79,0,74,71,74,77,79,83],
  [81,0,77,72,77,76,72,69], [71,74,77,0,79,0,67,71]
];
const noteHz = n => 440*Math.pow(2,(n-69)/12);
export class ArcadeAudio {
  enabled = true;
  playing = false;
  async unlock() {
    try {
      if (!this.ctx) {
        this.ctx=new AudioContext();
        this.out=this.ctx.createGain(); this.out.gain.value=this.enabled?.52:0;
        this.out.connect(this.ctx.destination);
        this.noise=this.ctx.createBuffer(1,this.ctx.sampleRate*.17,this.ctx.sampleRate);
        const data=this.noise.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      }
      if(this.ctx.state==="suspended") await this.ctx.resume();
    } catch { /* Audio is optional on devices without an output. */ }
  }
  enable(value) {
    this.enabled=value;
    if(this.out) this.out.gain.setTargetAtTime(value?.52:0,this.ctx.currentTime,.018);
  }
  tone(time,note,duration,type,volume,endNote) {
    if(!this.ctx || !this.enabled)return;
    const osc=this.ctx.createOscillator(), env=this.ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(noteHz(note),time);
    if(endNote !== undefined) osc.frequency.exponentialRampToValueAtTime(noteHz(endNote),time+duration);
    env.gain.setValueAtTime(.0001,time);
    env.gain.exponentialRampToValueAtTime(volume,time+.009);
    env.gain.exponentialRampToValueAtTime(.0001,time+duration);
    osc.connect(env).connect(this.out);osc.start(time);osc.stop(time+duration+.01);
  }
  drum(time,length,frequency,volume) {
    const source=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter(),env=this.ctx.createGain();
    source.buffer=this.noise;filter.type="highpass";filter.frequency.value=frequency;
    env.gain.setValueAtTime(volume,time);env.gain.exponentialRampToValueAtTime(.0001,time+length);
    source.connect(filter).connect(env).connect(this.out);source.start(time);source.stop(time+length);
  }
  step(n,t,beat) {
    const bar=Math.floor(n/8)%8, tick=n%8, chord=harmony[bar], melody=tune[bar][tick];
    if(melody) this.tone(t,melody,beat*(tick%2?.78:1.06),"square",.052);
    if(tick%2===0) this.tone(t,chord[tick===6?2:0]-12,beat*.93,"triangle",.18);
    if(tick%2===1) chord.forEach(note=>this.tone(t,note,beat*.49,"triangle",.050));
    if(tick%4===0) this.tone(t,49,.13,"sine",.30,25);
    if(tick%4===2) this.drum(t,.115,1000,.17);
    this.drum(t,tick===7?.065:.028,5700,tick%2?.084:.05);
  }
  start() {
    if(!this.ctx || this.playing) return;
    this.playing=true; let n=0,next=this.ctx.currentTime+.05;
    const beat=60/151/2;
    const schedule=()=>{
      if(this.ctx.state!=="running") return;
      if(next<this.ctx.currentTime-.12) next=this.ctx.currentTime+.02;
      while(next<this.ctx.currentTime+.16) {
        if(this.enabled) this.step(n,next,beat);
        n++;next+=beat;
      }
    };
    schedule();this.timer=setInterval(schedule,65);
  }
  stop() {clearInterval(this.timer);this.playing=false;}
  effect(name) {
    if(!this.ctx || !this.enabled)return;
    const sequences={pass:[72,76,79,84],miss:[62,55],start:[60,67,72],tick:[78],finish:[72,76,79,84,79,86,88]};
    (sequences[name]||[]).forEach((note,i)=>this.tone(this.ctx.currentTime+i*.095,note,.18,"triangle",.25));
  }
}
