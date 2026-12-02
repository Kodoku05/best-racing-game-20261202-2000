import { CARS,clamp,angleDiff } from './config.js';
export class Car {
  constructor(driver,model=driver[3]){
    [this.name,this.number,this.color]=driver;this.spec=CARS[model];this.skill=driver[4];this.x=0;this.y=0;this.heading=0;this.vx=0;this.vy=0;this.speed=0;this.index=0;this.laps=0;this.checkpoint=1;this.nextGate=1;this.progress=0;this.previousS=0;this.lapStart=0;this.best=Infinity;this.last=0;this.total=0;this.finished=false;this.boost=0;this.boostTime=0;this.slip=0;this.slipCooldown=0;this.drifting=false;this.wasDrift=false;this.offroad=false;this.hitCooldown=0;this.topSpeed=0;this.trail=[];this.exhaust=[];
  }
  update(dt,input,track,race){
    const s=this.spec,oldX=this.x,oldY=this.y;this.hitCooldown=Math.max(0,this.hitCooldown-dt);this.slipCooldown=Math.max(0,this.slipCooldown-dt);
    let speed=Math.hypot(this.vx,this.vy),forward=this.vx*Math.cos(this.heading)+this.vy*Math.sin(this.heading);
    this.drifting=!!input.drift&&speed>85;
    if(this.wasDrift&&!this.drifting&&this.boost>.22){this.boostTime=.35+this.boost*1.2;this.boost=0;if(this===race.player)race.sound?.sfx('boost');}
    if(input.boost&&this.boost>.3&&this.boostTime<=0){this.boostTime=.5+this.boost;this.boost=0;if(this===race.player)race.sound?.sfx('boost');}
    this.boostTime=Math.max(0,this.boostTime-dt);
    const near=track.nearest(this.x,this.y,this.index);this.index=near.index;this.offroad=near.distance>track.width/2;
    const grip=(this.drifting?1.7:s.grip)*(this.offroad?.45:1);
    const steerScale=clamp(Math.abs(forward)/80,0,1)*clamp(350/(speed+100),.55,1);
    this.heading+=input.steer*s.steer*steerScale*dt*(forward<0?-1:1)*(this.drifting?1.12:1);
    const fx=Math.cos(this.heading),fy=Math.sin(this.heading),lateral=-this.vx*fy+this.vy*fx;
    this.vx-=(-fy)*lateral*Math.min(1,grip*dt);this.vy-=fx*lateral*Math.min(1,grip*dt);
    const cap=s.speed+(this.boostTime>0?110:0),power=(input.throttle*s.accel*(1-Math.max(0,forward)/cap*.65)+(this.boostTime>0?125:0));
    this.vx+=fx*power*dt;this.vy+=fy*power*dt;
    if(input.brake){if(forward>12){const brake=Math.max(0,1-s.brake*input.brake*dt/(speed||1));this.vx*=brake;this.vy*=brake;}else{this.vx-=fx*65*dt;this.vy-=fy*65*dt;}}
    const drag=(this.offroad?1.9:.16)+(this.drifting?.17:0);this.vx*=Math.exp(-drag*dt);this.vy*=Math.exp(-drag*dt);
    speed=Math.hypot(this.vx,this.vy);if(speed>cap){this.vx*=cap/speed;this.vy*=cap/speed;}
    this.x+=this.vx*dt;this.y+=this.vy*dt;this.speed=Math.hypot(this.vx,this.vy);this.topSpeed=Math.max(this.topSpeed,this.speed);
    const slipAngle=Math.abs(angleDiff(Math.atan2(this.vy,this.vx)-this.heading));
    if(this.drifting&&!this.offroad&&slipAngle>.12){this.boost=clamp(this.boost+dt*.27*s.charge,0,1);}
    if(this.speed>65&&(this.drifting||slipAngle>.3||this.offroad)){
      if(this.trail.length===0||Math.hypot(this.x-this.trail[this.trail.length-1].x,this.y-this.trail[this.trail.length-1].y)>8){this.trail.push({x:this.x,y:this.y,a:this.heading,dust:this.offroad});if(this.trail.length>150)this.trail.shift();}
      if(race.rng()<dt*35)race.particles.push({x:this.x-fx*22,y:this.y-fy*22,vx:-this.vx*.15+(race.rng()-.5)*40,vy:-this.vy*.15+(race.rng()-.5)*40,life:.8,max:.8,size:8+race.rng()*7,color:this.offroad?'#cab58b':'#dbe8d6',smoke:true});
    }
    if(near.distance>track.width/2+63){
      const p=track.at(near.index),side=near.signed>0?1:-1,nx=-Math.sin(p.heading)*side,ny=Math.cos(p.heading)*side;
      this.x=p.x+nx*(track.width/2+61);this.y=p.y+ny*(track.width/2+61);const dot=this.vx*nx+this.vy*ny;if(dot>0){this.vx-=nx*dot*1.45;this.vy-=ny*dot*1.45;this.vx*=.7;this.vy*=.7;}
      if(this.hitCooldown<=0){this.hitCooldown=.2;race.sparks(this.x,this.y);if(this===race.player)race.sound?.sfx('scrape');}
    }
    this.wasDrift=this.drifting;
    this.distanceMoved=Math.hypot(this.x-oldX,this.y-oldY);
  }
}
export function collideCars(cars,race){
  for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){
    const a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=30;if(d<min&&d>.01){const nx=dx/d,ny=dy/d,over=(min-d)*.5;a.x-=nx*over;a.y-=ny*over;b.x+=nx*over;b.y+=ny*over;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){a.vx+=nx*v*.45;a.vy+=ny*v*.45;b.vx-=nx*v*.45;b.vy-=ny*v*.45;}if((a===race.player||b===race.player)&&a.hitCooldown<=0){race.sound?.sfx('hit');a.hitCooldown=.4;}}
  }
}
