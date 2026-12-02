import { Race } from './race.js';
export function stageScene(name,seed=1){
  const race=new Race(0,2,seed);race.phase='racing';race.time=38.83;const t=race.track,p=race.player;
  const place=(car,s,offset,speed)=>{const q=t.pointAt(s,offset);Object.assign(car,{x:q.x,y:q.y,heading:q.heading,vx:Math.cos(q.heading)*speed,vy:Math.sin(q.heading)*speed,speed,index:q.index,laps:1,progress:t.length+s,previousS:(s+t.length)%t.length,last:34.71,best:34.71,lapStart:34.71,nextGate:1,checkpoint:1});};
  race.cars.forEach((car,i)=>place(car,200-i*87,(i%2?1:-1)*29,290-i*3));
  if(name==='start'){
    const start=new Race(0,2,seed);start.countdown=.35;start.shotCamera={x:-113,y:0,zoom:1.36};return start;
  }
  if(name==='drift'){
    const s=t.length*t.cornerAt;race.cars.forEach((c,i)=>place(c,s-125-i*100,(i%2?1:-1)*24,180));place(p,s,22,238);p.heading+=.7;p.drifting=true;p.wasDrift=true;p.boost=.91;race.time=54;p.lapStart=34.71;race.flash='';
    for(let i=0;i<65;i++){const q=t.pointAt(s-210+i*3.3,16+Math.sin(i/65*Math.PI)*15);p.trail.push({x:q.x,y:q.y,a:q.heading+.1+i/65*.65});}
    for(let i=0;i<55;i++){const q=p.trail[Math.max(0,64-i)];race.particles.push({x:q.x+(race.rng()-.5)*32,y:q.y+(race.rng()-.5)*34,vx:0,vy:0,size:10+i*.38,life:.3+race.rng()*.5,max:.8,color:'#e5e7cf',smoke:true});}
    race.shotCamera={x:p.x-30,y:p.y-15,zoom:1.21};
  }else{
    place(p,-7,14,327);p.laps=1;p.progress=t.length-7;p.boost=.67;p.slip=.82;p.boostTime=.4;
    place(race.cars[1],67,-37,315);place(race.cars[2],83,50,322);place(race.cars[3],-113,-29,305);place(race.cars[4],-177,37,300);
    race.cars[1].progress=p.progress+47;race.cars[2].progress=p.progress+34;
    for(let i=0;i<70;i++){const q=t.pointAt(-225+i*3.1,14+Math.sin(i/20)*9);p.trail.push({x:q.x,y:q.y,a:q.heading+.09});}
    race.shotCamera={x:100,y:7,zoom:1.27};
  }
  race.order=[...race.cars].sort((a,b)=>b.progress-a.progress);
  if(name==='finish'){
    race.phase='finished';race.time=108.92;p.laps=3;p.total=108.92;p.best=34.71;p.last=39.5;p.lapStart=108.92;p.finished=true;
    race.results=[race.cars[1],p,race.cars[2],...race.cars.slice(3)].map((c,i)=>({name:c.name,number:c.number,car:c.spec.name,total:108.38+i*.54+(i>1?i*.37:0),best:34.5+i*.21,player:c===p}));
    race.order=[race.cars[1],p,race.cars[2],...race.cars.slice(3)];
  }
  return race;
}
