import { DRIVERS, timeText } from './config.js';
import { Track } from './track.js';
import { Car,collideCars } from './car.js';
import { seededRandom } from './random.js';
import { driveRacingLine } from './ai.js';
export class Race {
  constructor(trackId=0,model=2,seed=1,sound=null){
    this.track=new Track(trackId);this.rng=seededRandom(seed);this.sound=sound;this.cars=DRIVERS.map((d,i)=>new Car(d,i===0?model:d[3]));this.player=this.cars[0];this.time=0;this.countdown=3.8;this.phase='countdown';this.particles=[];this.flash='';this.flashTime=0;this.camera={x:0,y:0,zoom:.89};this.lastLight=-1;this.results=[];this.events={laps:0,slips:0,driftCharged:false};
    this.cars.forEach((c,i)=>{let grid=7-i,dist=-70-Math.floor(grid/2)*61,offset=grid%2?36:-36,p=this.track.pointAt(dist,offset);Object.assign(c,{x:p.x,y:p.y,heading:p.heading,index:p.index,previousS:this.track.length+dist,progress:dist,nextGate:0});});
    this.order=[...this.cars].reverse();
  }
  sparks(x,y){for(let i=0;i<12;i++)this.particles.push({x,y,vx:(this.rng()-.5)*220,vy:(this.rng()-.5)*220,life:.35,max:.35,size:2,color:'#ffe5a0'});}
  update(dt,input,pilot=false){
    if(this.phase==='paused'||this.phase==='finished')return;
    this.flashTime=Math.max(0,this.flashTime-dt);
    if(this.phase==='countdown'){
      this.countdown-=dt;const light=3-Math.ceil(this.countdown);if(light!==this.lastLight){this.lastLight=light;this.sound?.sfx(this.countdown>0?'red':'green');}
      if(this.countdown<=0){this.phase='racing';this.flash='GO!';this.flashTime=1.1;}
      return;
    }
    this.time+=dt;
    for(const c of this.cars){const control=c===this.player&&!pilot?input:driveRacingLine(c,this,c===this.player);c.update(dt,control,this.track,this);this.updateProgress(c);}
    collideCars(this.cars,this);
    this.order=[...this.cars].sort((a,b)=>a.finished&&b.finished?a.total-b.total:a.finished?-1:b.finished?1:b.progress-a.progress);
    const p=this.player;
    let drafting=false;
    for(const c of this.cars){if(c===p)continue;const dx=c.x-p.x,dy=c.y-p.y,along=dx*Math.cos(p.heading)+dy*Math.sin(p.heading),side=Math.abs(-dx*Math.sin(p.heading)+dy*Math.cos(p.heading));if(along>30&&along<160&&side<29&&p.speed>120&&Math.abs(c.heading-p.heading)<.4)drafting=true;}
    if(p.slipCooldown<=0){p.slip=Math.max(0,Math.min(1,p.slip+dt*(drafting?.55:-.2)));if(p.slip>=1){p.boostTime=1.4;p.slip=0;p.slipCooldown=3;this.flash='SLIPSTREAM!';this.flashTime=1.6;this.events.slips++;this.sound?.sfx('slip');}}
    if(p.boost>.05)this.events.driftCharged=true;
    for(const q of this.particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;q.size+=q.smoke?dt*15:0;}this.particles=this.particles.filter(q=>q.life>0).slice(-400);
    if(p.finished){this.phase='finished';this.sound?.sfx('finish');this.finalizeResults();}
  }
  finalizeResults(){
    // Complete the remaining field with the same physics so the table contains measured times.
    const finishTime=this.time;let step=0;
    while(this.cars.some(c=>!c.finished)&&step<120*60){
      this.time+=1/120;
      for(const c of this.cars)if(!c.finished){c.update(1/120,driveRacingLine(c,this),this.track,this);this.updateProgress(c);}
      collideCars(this.cars.filter(c=>!c.finished),this);
      if(step%120===0)this.particles=this.particles.slice(-150);
      step++;
    }
    this.time=finishTime;
    this.order=[...this.cars].sort((a,b)=>a.finished&&b.finished?a.total-b.total:a.finished?-1:b.finished?1:b.progress-a.progress);
    this.results=this.order.map(c=>({name:c.name,number:c.number,car:c.spec.name,total:c.finished?c.total:Infinity,best:c.best,player:c===this.player}));
  }
  updateProgress(c){
    if(c.finished)return;
    const t=this.track,near=t.nearest(c.x,c.y,c.index);let delta=near.s-c.previousS;if(delta<-t.length/2)delta+=t.length;if(delta>t.length/2)delta-=t.length;
    if(Math.abs(delta)<100)c.progress+=delta;c.previousS=near.s;
    const forward=c.vx*Math.cos(near.heading)+c.vy*Math.sin(near.heading);
    if(near.distance<t.width*.65&&forward>=0){
      const gate=Math.floor(near.s/t.length*12);
      if(gate===c.nextGate){if(gate===0){if(c.checkpoint>=12){c.laps++;c.last=this.time-c.lapStart;c.best=Math.min(c.best,c.last);c.lapStart=this.time;c.checkpoint=0;if(c===this.player){this.events.laps++;this.flash=c.laps===3?'CHEQUERED FLAG':`LAP ${c.laps+1} / 3`;this.flashTime=2;this.sound?.sfx('lap');}if(c.laps>=3&&!c.finished){c.finished=true;c.total=this.time;}}
        else if(c.progress<100){c.lapStart=this.time;c.checkpoint=0;}
      }c.checkpoint++;c.nextGate=(gate+1)%12;}
    }
  }
  selftest(){
    let steps=0;while(this.phase!=='finished'&&steps<120*270){this.update(1/120,{},true);steps++;}
    const p=this.player,fastest=Math.min(...this.cars.slice(1).map(c=>c.best));
    return {pass:p.finished&&p.best<=fastest*1.25,position:this.order.indexOf(p)+1,total:timeText(p.total),best:timeText(p.best),fastestAI:timeText(fastest),topSpeed:Math.round(p.topSpeed*.7),laps:p.laps,steps,events:this.events};
  }
}
