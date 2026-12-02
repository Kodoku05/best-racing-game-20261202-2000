import { COLORS,CARS,TRACKS,timeText,clamp } from './config.js';
import { rounded,text } from './render.js';
function panel(c,x,y,w,h){c.fillStyle=COLORS.panel;rounded(c,x,y,w,h,10);c.fill();c.strokeStyle='#b5d3bf20';c.lineWidth=1;c.stroke();}
function label(c,s,x,y){text(c,s,x,y,10,'#91b3b2',700);}
function bar(c,x,y,w,value,color){c.fillStyle='#e1f0c31c';rounded(c,x,y,w,5,2);c.fill();c.fillStyle=color;rounded(c,x,y,Math.max(0,w*clamp(value,0,1)),5,2);c.fill();}
export function drawMinimap(c,race,x=1030,y=111,w=222,h=193){
  panel(c,x,y,w,h);label(c,'CIRCUIT / LIVE',x+16,y+22);text(c,`${(race.track.length*.000194444).toFixed(2)} KM`,x+w-15,y+22,10,'#b6d5bb',700,'right');
  const t=race.track,b=t.bounds,scale=Math.min((w-51)/(b.maxX-b.minX),(h-68)/(b.maxY-b.minY)),ox=x+(w-(b.maxX-b.minX)*scale)/2,oy=y+45;
  const point=p=>({x:ox+(p.x-b.minX)*scale,y:oy+(p.y-b.minY)*scale});c.lineJoin='round';c.beginPath();t.samples.forEach((p,i)=>{const q=point(p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);});c.closePath();c.strokeStyle='#73958d';c.lineWidth=9;c.stroke();c.strokeStyle='#2a4249';c.lineWidth=5;c.stroke();
  const st=point(t.at(0));c.fillStyle='#f2efd6';c.fillRect(st.x-2,st.y-5,4,10);
  for(const car of [...race.cars.slice(1),race.player]){const p=point(car);c.beginPath();c.arc(p.x,p.y,car===race.player?4.5:3,0,Math.PI*2);c.fillStyle=car.color;c.fill();if(car===race.player){c.strokeStyle='#fffbea';c.lineWidth=2;c.stroke();}}
}
export function drawHUD(c,race,muted=false){
  const p=race.player,pos=race.order.indexOf(p)+1;
  panel(c,28,24,211,75);text(c,'TAILWIND',44,56,27,COLORS.cream,900);text(c,'GP',194,56,23,COLORS.lime,900);label(c,'CLUB RACING  /  VOL. 01',45,79);
  panel(c,261,24,506,75);label(c,race.track.name.toUpperCase(),282,46);text(c,`LAP ${Math.min(3,p.laps+1)}`,282,82,29,COLORS.cream,900);text(c,'/ 3',385,82,18,'#8caaa6',500);c.fillStyle='#b4caba28';c.fillRect(442,41,1,43);label(c,'RACE TIME',465,47);text(c,race.time>0?timeText(race.time):'0:00.00',465,81,28,COLORS.cream,700);text(c,'3 LAPS  /  8 DRIVERS',744,47,10,'#99b8ad',700,'right');
  panel(c,1030,24,222,75);text(c,muted?'SOUND OFF':'SOUND ON',1236,47,10,'#b9cec0',700,'right');text(c,'18°  /  DRY CIRCUIT',1046,77,12,COLORS.cream,700);c.fillStyle='#d8fc72';c.beginPath();c.arc(1052,44,6,0,Math.PI*2);c.fill();
  panel(c,28,115,211,96);label(c,'POSITION',44,139);text(c,`P${pos}`,43,194,59,COLORS.lime,900);text(c,'/ 8',139,191,27,'#93b2ac',500);text(c,pos===1?'LEADING':pos<=3?'PODIUM FIGHT':'CHASE THE PACK',222,139,8,'#c3d7b6',700,'right');
  panel(c,28,223,211,272);label(c,'LIVE CLASSIFICATION',44,246);text(c,'GAP',222,246,9,'#91b3b2',700,'right');
  race.order.forEach((car,i)=>{const y=273+i*29;if(car===p){c.fillStyle='#d8fc72';rounded(c,37,y-18,193,25,4);c.fill();}const fg=car===p?'#163136':'#e6ebd4';text(c,String(i+1).padStart(2,'0'),46,y,13,fg,800);c.fillStyle=car===p?'#17353b':car.color;c.fillRect(72,y-12,3,13);text(c,car.name,84,y,12,fg,car===p?900:600);const gap=i===0?'LEAD':`+${Math.max(.1,(race.order[0].progress-car.progress)/Math.max(140,p.speed)).toFixed(1)}`;text(c,gap,221,y,11,fg,600,'right');});
  drawMinimap(c,race);
  panel(c,1030,316,222,120);label(c,'LAP TELEMETRY',1046,338);[['CURRENT',race.time-p.lapStart],['LAST',p.last],['BEST',p.best]].forEach(([s,v],i)=>{label(c,s,1047,364+i*25);text(c,timeText(v),1236,364+i*25,16,i===2?COLORS.lime:COLORS.cream,700,'right');});
  panel(c,1030,500,222,190);label(c,'GROUND SPEED',1047,524);text(c,String(Math.round(p.speed*.7)).padStart(3,'0'),1042,596,76,COLORS.cream,900);text(c,'KM/H',1235,593,13,COLORS.lime,800,'right');bar(c,1047,614,188,p.speed/p.spec.speed,COLORS.lime);text(c,p.spec.name.toUpperCase(),1047,650,18,COLORS.cream,800);label(c,'MANUAL / RWD',1047,674);text(c,`0${clamp(Math.floor(p.speed/65)+1,1,6)}`,1234,674,25,COLORS.lime,900,'right');
  panel(c,28,557,283,133);label(c,'DRIFT BOOST',45,582);text(c,p.boostTime>0?'BOOST ACTIVE':p.drifting?'CHARGING ↗':'SPACE TO DRIFT',294,582,9,COLORS.lime,800,'right');bar(c,45,596,249,p.boostTime>0?1:p.boost,COLORS.lime);label(c,'SLIPSTREAM',45,631);text(c,p.slipCooldown>0?'SURGE!':'GET IN THE WAKE',294,631,9,'#72d6d3',800,'right');bar(c,45,646,249,p.slipCooldown>0?1:p.slip,'#72d6d3');label(c,'RELEASE DRIFT / SHIFT TO FIRE',45,674);
  text(c,'WASD / ARROWS  DRIVE    SPACE  DRIFT    SHIFT  BOOST    P  PAUSE',662,687,10,'#c4d4bd',700,'center');
  if(race.phase==='countdown'){
    panel(c,441,128,398,110);label(c,'HARBOR MOTOR CLUB PRESENTS',467,151);text(c,'LIGHTS OUT. HEAD DOWN.',640,178,23,COLORS.cream,900,'center');
    for(let i=0;i<3;i++){c.fillStyle=3-race.countdown>=i?'#ff7760':'#4b4141';c.beginPath();c.arc(592+i*48,209,13,0,Math.PI*2);c.fill();}
    text(c,'HOLD W / ↑ TO LAUNCH',640,540,15,COLORS.cream,800,'center');
  }else if(race.flashTime>0&&race.phase!=='finished'){
    panel(c,471,123,338,47);text(c,race.flash,640,155,24,COLORS.lime,900,'center');
  }
  if(p.drifting&&race.phase==='racing'){panel(c,440,620,420,58);text(c,'SIDEWAYS. STILL FORWARD.',650,645,21,COLORS.lime,900,'center');text(c,`+${Math.round(p.boost*100)}% DRIFT ENERGY`,650,666,11,'#edf0d2',800,'center');}
}
export function drawResults(c,race){
  c.fillStyle='#071d28a8';c.fillRect(249,110,770,548);panel(c,279,121,712,528);c.save();rounded(c,279,121,712,528,10);c.clip();for(let x=0;x<36;x++)for(let y=0;y<2;y++){c.fillStyle=(x+y)%2?'#172e35':'#e6ebd2';c.fillRect(279+x*20,121+y*13,20,13);}c.restore();
  label(c,'HARBOR MOTOR CLUB  /  OFFICIAL CLASSIFICATION',310,174);text(c,'CHEQUERED FLAG',310,218,38,COLORS.cream,900);text(c,`${race.track.name.toUpperCase()}  /  3 LAPS`,310,242,11,'#a5c1b5',700);
  const pos=race.results.findIndex(r=>r.player)+1;text(c,`P${pos}`,954,218,55,COLORS.lime,900,'right');label(c,'POS / DRIVER',311,279);label(c,'MACHINE',537,279);label(c,'TOTAL TIME',699,279);label(c,'BEST LAP',855,279);
  race.results.forEach((r,i)=>{const y=309+i*34;if(r.player){c.fillStyle=COLORS.lime;rounded(c,300,y-20,669,31,4);c.fill();}const color=r.player?'#173238':COLORS.cream;text(c,String(i+1).padStart(2,'0'),313,y,15,color,800);text(c,r.name+(r.player?'  /  YOU':''),355,y,14,color,r.player?900:700);text(c,r.car.toUpperCase(),537,y,11,color,600);text(c,timeText(r.total),699,y,16,color,700);text(c,timeText(r.best),855,y,16,color,700);});
  c.fillStyle='#24434a';rounded(c,310,599,650,30,5);c.fill();text(c,'R  RACE AGAIN     /     ENTER  BACK TO PADDOCK',635,619,12,COLORS.lime,800,'center');
}
export function drawPause(c){c.fillStyle='#091e28b5';c.fillRect(0,0,1280,720);panel(c,430,251,420,210);text(c,'IN THE PADDOCK',640,306,28,COLORS.lime,900,'center');text(c,'Race paused',640,340,18,COLORS.cream,500,'center');text(c,'P / ESC  RESUME     R  RESTART',640,396,14,COLORS.cream,800,'center');text(c,'ENTER  CAR & TRACK SELECTION',640,430,11,'#9bb9af',700,'center');}
export function drawMenu(c,race,renderer,selection){
  c.fillStyle='#0a202bdc';c.fillRect(0,0,1280,720);
  text(c,'AN INDEPENDENT MOTOR CLUB EXPERIENCE',52,54,11,COLORS.teal,800);text(c,'TAILWIND',47,143,88,COLORS.cream,900);text(c,'GP',567,143,88,COLORS.lime,900);text(c,'Eight drivers. Three laps. Every corner is a conversation.',54,180,18,'#c4d2bd',500);
  text(c,'01 / CHOOSE YOUR MACHINE',54,231,12,COLORS.teal,800);
  CARS.forEach((spec,i)=>{let x=52+i*253;panel(c,x,249,236,157);if(selection.car===i){c.strokeStyle=COLORS.lime;c.lineWidth=2;rounded(c,x,249,236,157,10);c.stroke();}const fake={...race.player,spec,color:spec.color,heading:0,boostTime:0};renderer.drawCar(fake,false,x+174,287,-.25,1.3);text(c,spec.name.toUpperCase(),x+18,282,25,COLORS.cream,900);text(c,spec.label,x+18,304,8,COLORS.teal,800);['SPEED','GRIP','DRIFT'].forEach((s,k)=>{label(c,s,x+18,332+k*24);bar(c,x+72,326+k*24,144,spec.stats[k]/10,selection.car===i?COLORS.lime:'#82b5ad');});});
  text(c,'02 / PICK YOUR CIRCUIT',54,448,12,COLORS.teal,800);
  TRACKS.forEach((t,i)=>{const x=52+i*253;panel(c,x,466,236,98);if(selection.track===i){c.strokeStyle=COLORS.lime;c.lineWidth=2;rounded(c,x,466,236,98,10);c.stroke();}text(c,`0${i+1}`,x+16,492,11,COLORS.lime,800);text(c,t.name,x+16,519,22,COLORS.cream,800);text(c,t.subtitle,x+16,546,8,'#a8bfb0',700);});
  panel(c,842,249,386,315);text(c,'THE DRIVER’S BRIEF',866,282,14,COLORS.lime,900);[['WASD / ↑↓←→','Throttle, brake & steer'],['SPACE','Handbrake • hold a clean drift'],['RELEASE / SHIFT','Fire your charged drift boost'],['MOUSE HOLD','Steer toward pointer + accelerate'],['P / ESC   ·   R   ·   M','Pause  /  Restart  /  Sound']].forEach(([a,b],i)=>{text(c,a,866,319+i*47,12,COLORS.cream,800);text(c,b,866,336+i*47,11,'#9dbbb0',500);});
  c.fillStyle=COLORS.lime;rounded(c,52,599,1176,64,8);c.fill();text(c,'CLICK OR PRESS ENTER TO RACE',640,640,23,'#173036',900,'center');text(c,'BRAKE EARLY. ROTATE THE REAR. TAKE THE EXIT.',640,695,10,'#92b2aa',800,'center');
}
