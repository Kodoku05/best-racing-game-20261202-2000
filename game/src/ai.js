import { clamp,angleDiff } from './config.js';
export function driveRacingLine(car,race,playerPilot=false){
  const track=race.track,near=track.nearest(car.x,car.y,car.index),speed=Math.hypot(car.vx,car.vy);
  const look=55+speed*.28;
  let maxCurve=.0005;
  for(let d=25;d<Math.max(130,speed*.85);d+=25){const p=track.pointAt(near.s+d);maxCurve=Math.max(maxCurve,track.at(p.index).curve);}
  const band=clamp((race.player.progress-car.progress)/track.length,-.45,.45);
  let target=Math.min(car.spec.speed*.95,Math.sqrt(155/maxCurve))*(car.skill+band*.10);
  if(!playerPilot&&Number.isFinite(race.player.best))target*=clamp((track.length/race.player.best)/215,.96,1.035);
  let offset=Math.sin(car.number*3.1)*14;
  for(const other of race.cars){if(other===car)continue;const dx=other.x-car.x,dy=other.y-car.y,along=dx*Math.cos(car.heading)+dy*Math.sin(car.heading),across=-dx*Math.sin(car.heading)+dy*Math.cos(car.heading);if(along>0&&along<90&&Math.abs(across)<35){offset+=(across>0?-1:1)*22;if(along<46)target*=.86;}}
  const ahead=track.pointAt(near.s+look,offset),desired=Math.atan2(ahead.y-car.y,ahead.x-car.x),err=angleDiff(desired-car.heading);
  const velocityAngle=angleDiff(Math.atan2(car.vy,car.vx)-car.heading);
  const steer=clamp(err*2.5-velocityAngle*.2,-1,1);
  if(near.distance>track.width*.48)target=Math.min(target,140);
  const hairpinDrift=playerPilot&&car.spec.shape===2&&track.id===0&&near.s/track.length>.335&&near.s/track.length<.38&&speed>110&&near.distance<track.width*.28;
  const drift=hairpinDrift||((playerPilot||(car.number%3===2&&Math.sin(race.time*.75+car.number)>.88))&&Math.abs(err)>.27&&Math.abs(err)<.65&&speed>125&&near.distance<track.width*.27&&maxCurve>.004);
  return {steer,throttle:speed<target?1:.12,brake:speed>target+12?clamp((speed-target)/65,0,1):0,drift,boost:car.boost>.5&&maxCurve<.0015};
}
