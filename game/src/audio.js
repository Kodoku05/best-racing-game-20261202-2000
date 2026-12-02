export class SynthAudio {
  constructor(){this.ctx=null;this.muted=false;this.lastSfx=0;}
  start(){
    if(this.ctx){this.ctx.resume();return;}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    this.ctx=new A();const c=this.ctx;this.master=c.createGain();this.master.gain.value=.17;this.master.connect(c.destination);
    this.engine=c.createGain();this.engine.gain.value=0;this.engine.connect(this.master);
    this.oscs=[c.createOscillator(),c.createOscillator()];this.oscs.forEach((o,i)=>{o.type=i?'triangle':'sawtooth';o.connect(this.engine);o.start();});
    this.tyre=c.createOscillator();this.tyre.type='triangle';this.tyre.frequency.value=1170;this.tyreGain=c.createGain();this.tyreGain.gain.value=0;this.tyre.connect(this.tyreGain);this.tyreGain.connect(this.master);this.tyre.start();
    const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const data=buffer.getChannelData(0);let n=1;for(let i=0;i<data.length;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;data[i]=n/2147483648-1;}
    this.noise=c.createBufferSource();this.noise.buffer=buffer;this.noise.loop=true;
    this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=900;
    this.wind=c.createGain();this.wind.gain.value=0;this.noise.connect(this.filter);this.filter.connect(this.wind);this.wind.connect(this.master);this.noise.start();
  }
  toggle(){this.muted=!this.muted;if(this.master)this.master.gain.value=this.muted?0:.17;}
  tick(car,active){if(!this.ctx)return;const t=this.ctx.currentTime,s=Math.hypot(car.vx,car.vy);this.oscs[0].frequency.setTargetAtTime(46+s*.48,t,.05);this.oscs[1].frequency.setTargetAtTime(91+s*.96,t,.05);this.engine.gain.setTargetAtTime(active?.2:0,t,.1);this.wind.gain.setTargetAtTime(active?(s/400)*.3+(car.drifting?.18:0):0,t,.1);this.filter.frequency.setTargetAtTime(car.drifting?2300:700+s*3,t,.1);this.tyreGain.gain.setTargetAtTime(active&&car.drifting?.065:0,t,.06);this.tyre.frequency.setTargetAtTime(850+s*1.5+Math.sin(t*35)*55,t,.03);}
  sfx(kind){
    if(!this.ctx)return;const c=this.ctx,t=c.currentTime;
    const notes={click:[440,.04],red:[260,.12],green:[880,.28],lap:[660,.25],boost:[150,.45],slip:[340,.4],hit:[75,.09],scrape:[120,.15],finish:[523,.7]};const [f,d]=notes[kind]||notes.click;
    const o=c.createOscillator(),g=c.createGain();o.type=['hit','scrape','boost'].includes(kind)?'sawtooth':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(kind==='boost'?700:kind==='finish'?1046:f*.7,t+d);g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d);
    if(kind==='finish')for(let i=1;i<4;i++){const q=c.createOscillator(),v=c.createGain();q.frequency.value=[659,784,1046][i-1];v.gain.setValueAtTime(.001,t);v.gain.setValueAtTime(.3,t+i*.13);v.gain.exponentialRampToValueAtTime(.001,t+.7+i*.13);q.connect(v);v.connect(this.master);q.start(t+i*.13);q.stop(t+.8+i*.13);}
  }
}
