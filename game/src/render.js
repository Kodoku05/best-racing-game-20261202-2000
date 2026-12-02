import { COLORS,W,H } from './config.js';
import { seededRandom } from './random.js';
export function rounded(ctx,x,y,w,h,r=10){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
export function text(ctx,str,x,y,size=16,color=COLORS.cream,weight=600,align='left'){ctx.font=`${weight} ${size}px Arial, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(str,x,y);}
function path(ctx,points){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();}
function strokeRoad(ctx,t,width,color,dash=[]){path(ctx,t.samples);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.lineJoin='round';ctx.stroke();ctx.setLineDash([]);}
export class Renderer {
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.camera={x:0,y:0,zoom:1};this.scenery=new Map();}
  worldToScreen(x,y){const c=this.camera,dx=x-c.x,dy=y-c.y,a=-.20;return {x:640+(dx*Math.cos(a)-dy*Math.sin(a))*c.zoom,y:360+(dx*Math.sin(a)+dy*Math.cos(a))*c.zoom};}
  draw(race,dt=0,instant=false){
    const c=this.ctx,p=race.player;
    const tx=p.x+p.vx*.26,ty=p.y+p.vy*.26;
    const k=instant?1:Math.min(1,dt*5);
    this.camera.x+=(tx-this.camera.x)*k;this.camera.y+=(ty-this.camera.y)*k;this.camera.zoom=race.phase==='countdown'?1.05:1.10-Math.min(.13,p.speed/3000);
    if(race.shotCamera){Object.assign(this.camera,race.shotCamera);}
    c.fillStyle=race.track.color;c.fillRect(0,0,W,H);
    c.save();c.translate(640,360);c.scale(this.camera.zoom,this.camera.zoom);c.rotate(-.20);c.translate(-this.camera.x,-this.camera.y);
    this.drawScenery(race);
    this.drawTrack(race);
    for(const car of race.cars)this.drawTrail(car);
    for(const car of race.cars.filter(car=>car!==p))this.drawCar(car,false);
    this.drawCar(p,true);
    for(const q of race.particles){c.globalAlpha=q.life/q.max*(q.smoke?.4:1);c.fillStyle=q.color;if(q.smoke){c.beginPath();c.arc(q.x,q.y,q.size,0,Math.PI*2);c.fill();}else{c.save();c.translate(q.x,q.y);c.rotate(q.vx);c.fillRect(-q.size,-1,q.size*5,2);c.restore();}}c.globalAlpha=1;
    this.drawGantry(race);
    c.restore();
    if(p.speed>210&&race.phase!=='countdown')this.speedLines(race);
    const g=c.createRadialGradient(640,360,220,640,360,730);g.addColorStop(0,'#0b202500');g.addColorStop(1,'#061a2245');c.fillStyle=g;c.fillRect(0,0,W,H);
  }
  drawScenery(race){
    const c=this.ctx,t=race.track;let scene=this.scenery.get(t.id);
    if(!scene){const rng=seededRandom(701+t.id);scene=[];for(let i=0;i<390;i++){let x=-700+rng()*2300,y=-500+rng()*2100;let near=t.nearest(x,y);if(near.distance>t.width*.5+95)scene.push({x,y,r:8+rng()*18,type:rng()});}this.scenery.set(t.id,scene);}
    c.strokeStyle='#d4e4b00b';c.lineWidth=1;for(let x=-800;x<2000;x+=80){c.beginPath();c.moveTo(x,-600);c.lineTo(x,1600);c.stroke();}for(let y=-600;y<1800;y+=80){c.beginPath();c.moveTo(-800,y);c.lineTo(2100,y);c.stroke();}
    if(t.id===0){
      c.fillStyle='#2c5b68';c.fillRect(-800,-1000,2800,705);c.fillStyle='#9cae91';c.fillRect(-800,-306,2800,22);c.fillStyle='#193d4b';for(let i=0;i<30;i++){let x=-700+i*100;c.fillRect(x,-350,58,3);c.fillRect(x+30,-410,90,3);}
      for(let i=0;i<8;i++){let x=-420+i*240;c.fillStyle='#193c46';c.fillRect(x,-410,125,55);c.fillStyle='#d9dfc6';c.beginPath();c.moveTo(x,-420);c.lineTo(x+116,-420);c.lineTo(x+143,-395);c.lineTo(x+116,-370);c.lineTo(x,-370);c.closePath();c.fill();c.fillStyle=i%2?'#ec8b64':'#75b9bd';c.fillRect(x+20,-410,67,30);c.fillStyle='#365760';c.fillRect(x+60,-407,15,24);}
    }
    for(const s of scene){
      if(s.type>.20){c.fillStyle='#163e3740';c.beginPath();c.ellipse(s.x+6,s.y+8,s.r+4,s.r*.8,0,0,Math.PI*2);c.fill();c.fillStyle=s.type>.5?'#2c5748':'#35614e';c.beginPath();c.arc(s.x,s.y,s.r,0,Math.PI*2);c.fill();c.fillStyle='#65916d';c.beginPath();c.arc(s.x-3,s.y-4,s.r*.56,0,Math.PI*2);c.fill();}else{c.fillStyle='#c8c99826';c.fillRect(s.x,s.y,s.r*1.8,3);}
    }
    for(let i=0;i<5;i++)this.grandstand(-40+i*146,-189,i);
    this.pitBuilding(50,206);
    c.save();c.translate(-140,162);c.rotate(-.06);text(c,'TAILWIND',0,0,35,'#c9e0b453',900);text(c,'MOTOR CLUB',2,25,15,'#d0e2b04d',800);c.restore();
    for(let i=0;i<12;i++){let p=t.pointAt(t.length*(i+.5)/12,t.width/2+105);if(p.y<0)continue;c.save();c.translate(p.x,p.y);c.rotate(p.heading);c.fillStyle='#183b35';c.fillRect(-35,-10,70,20);text(c,i%2?'TAILWIND':'RACE / LOCAL',0,5,10,i%2?'#def49a':'#a3d7cb',800,'center');c.restore();}
  }
  grandstand(x,y,n){const c=this.ctx;c.fillStyle='#153b37';c.fillRect(x+7,y+8,137,62);c.fillStyle='#c7ceb4';c.fillRect(x,y,132,55);for(let j=0;j<4;j++){c.fillStyle=j%2?'#41646a':'#53797b';c.fillRect(x+6,y+7+j*11,120,8);for(let k=0;k<15;k++){c.fillStyle=['#e8cf8c','#ed8e75','#9bc6bd','#d6dece'][(k+n+j)%4];c.fillRect(x+9+k*8,y+8+j*11,4,4);}}c.fillStyle='#1b3f43';c.fillRect(x-5,y-7,142,9);}
  pitBuilding(x,y){const c=this.ctx;c.fillStyle='#244e44';c.fillRect(x+12,y+12,480,93);c.fillStyle='#a9b8a5';c.fillRect(x,y,480,90);c.fillStyle='#d4dac0';c.fillRect(x-9,y-9,498,58);for(let i=0;i<8;i++){c.fillStyle='#31535a';c.fillRect(x+8+i*59,y+54,46,29);c.fillStyle=['#ed8b6b','#a6d9c5','#d2e78b'][i%3];c.fillRect(x+9+i*59,y+55,44,4);}text(c,'TAILWIND   /   HARBOR MOTOR CLUB',x+18,y+26,17,'#284d4a',900);c.fillStyle='#284b4b';c.fillRect(x+16,y-22,174,14);text(c,'PIT LANE  •  60',x+24,y-11,10,'#dfebc9',800);}
  drawTrack(race){
    const c=this.ctx,t=race.track,w=t.width;
    strokeRoad(c,t,w+150,'#345b4c');strokeRoad(c,t,w+108,'#b4a78b');strokeRoad(c,t,w+73,'#b6b69d');strokeRoad(c,t,w+49,'#254139');strokeRoad(c,t,w+34,'#172d31');strokeRoad(c,t,w+18,'#f0e6c9');strokeRoad(c,t,w+18,'#e87964',[21,21]);strokeRoad(c,t,w,'#354348');
    strokeRoad(c,t,w-12,'#8d9c9137');strokeRoad(c,t,w-16,'#354348');
    strokeRoad(c,t,2,'#cad0aa36',[15,27]);
    // An inset pit lane belongs to the main straight, with painted entry separators.
    c.strokeStyle='#e4d9ad';c.lineWidth=3;c.beginPath();c.moveTo(-120,65);c.lineTo(540,65);c.stroke();c.lineWidth=1;c.strokeStyle='#bbd6b444';for(let x=-100;x<540;x+=34){c.beginPath();c.moveTo(x,66);c.lineTo(x+20,77);c.stroke();}
    const finish=t.at(0);c.save();c.translate(finish.x,finish.y);c.rotate(finish.heading);
    for(let x=0;x<4;x++)for(let y=0;y<16;y++){c.fillStyle=(x+y)%2?'#172d31':'#f6f0d6';c.fillRect(-18+x*9,-w/2+y*w/16,9,w/16);}
    c.fillStyle='#f0e6c9';c.fillRect(-26,-w/2,3,w);c.fillRect(22,-w/2,3,w);
    text(c,'START / FINISH',-43,-w/2-25,12,'#e5e6c4',800,'right');
    for(let row=0;row<4;row++)for(let lane=0;lane<2;lane++){const x=-69-row*61,y=lane?36:-36;c.strokeStyle='#e1e2bb88';c.lineWidth=2;c.strokeRect(x-25,y-17,42,34);text(c,String(row*2+lane+1),x-38,y+4,9,'#dde8c0',600);}
    c.restore();
    const q=t.pointAt(t.length*t.cornerAt,-w/2-68);c.save();c.translate(q.x,q.y);c.fillStyle='#162e32';rounded(c,-100,-21,200,44,4);c.fill();c.fillStyle='#d8fc72';c.fillRect(-100,-21,5,44);text(c,t.corner,0,-3,14,'#f1edd4',800,'center');text(c,'BRAKE  ›  ROTATE  ›  RELEASE',0,13,8,'#92b9aa',600,'center');c.restore();
    for(let i=1;i<12;i++){let s=t.pointAt(t.length*i/12,-w/2-25);c.fillStyle='#d5dfb0';c.fillRect(s.x-2,s.y-2,4,4);}
  }
  drawTrail(car){const c=this.ctx,a=car.trail;if(a.length<2)return;c.lineWidth=3.6;for(let side of [-1,1]){c.beginPath();for(let i=0;i<a.length;i++){let p=a[i],x=p.x-Math.sin(p.a)*side*10,y=p.y+Math.cos(p.a)*side*10;i?c.lineTo(x,y):c.moveTo(x,y);}c.strokeStyle='#0a1a1e66';c.stroke();}}
  drawCar(car,player=false,x=null,y=null,angle=null,scale=1){
    const c=this.ctx;c.save();c.translate(x??car.x,y??car.y);c.rotate(angle??car.heading);c.scale(scale,scale);
    if(car.boostTime>0){c.fillStyle='#bceff0';c.beginPath();c.moveTo(-20,-8);c.lineTo(-54-Math.sin(car.x)*12,0);c.lineTo(-20,8);c.fill();c.fillStyle='#f4f9c3';c.beginPath();c.moveTo(-20,-4);c.lineTo(-42,0);c.lineTo(-20,4);c.fill();}
    c.fillStyle='#0c20274d';rounded(c,-23+5,-14+5,49,31,7);c.fill();
    if(player){c.strokeStyle='#f6f3db';c.lineWidth=2.5;c.beginPath();c.ellipse(0,0,35,24,0,0,Math.PI*2);c.stroke();}
    c.fillStyle='#111f26';for(let xx of [-16,12])for(let yy of [-17,11]){c.save();c.translate(xx,yy);if(xx>0)c.rotate(car.drifting?.25:0);rounded(c,-5,-1,11,7,2);c.fill();c.restore();}
    c.beginPath();
    if(car.spec.shape===0){c.moveTo(29,0);c.lineTo(12,-12);c.lineTo(-20,-13);c.lineTo(-24,-7);c.lineTo(-24,7);c.lineTo(-20,13);c.lineTo(12,12);}
    else if(car.spec.shape===1){c.moveTo(25,-12);c.lineTo(16,-17);c.lineTo(-24,-17);c.lineTo(-28,-9);c.lineTo(-28,9);c.lineTo(-24,17);c.lineTo(16,17);c.lineTo(25,12);}
    else{c.moveTo(30,0);c.lineTo(14,-12);c.lineTo(-15,-12);c.lineTo(-28,-20);c.lineTo(-22,-2);c.lineTo(-22,2);c.lineTo(-28,20);c.lineTo(-15,12);c.lineTo(14,12);}
    c.closePath();c.fillStyle=car.color;c.fill();c.lineWidth=2.5;c.strokeStyle='#10252c';c.stroke();
    c.fillStyle='#17353e';rounded(c,-8,-10,18,20,4);c.fill();c.fillStyle='#77b4bc';c.beginPath();c.moveTo(5,-8);c.lineTo(11,-6);c.lineTo(11,6);c.lineTo(5,8);c.fill();c.fillStyle='#f3efda';c.beginPath();c.arc(-13,0,7.5,0,Math.PI*2);c.fill();
    text(c,String(car.number),-13,3.3,8,'#172c32',900,'center');c.fillStyle='#f7f0c9';c.fillRect(18,-9,5,3);c.fillRect(18,6,5,3);c.fillStyle='#f45d51';c.fillRect(-23,-9,3,4);c.fillRect(-23,5,3,4);
    c.restore();
    if(player&&x===null){const pos=this.worldToScreen(car.x,car.y);c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#d8fc72';c.beginPath();c.moveTo(pos.x,pos.y-44);c.lineTo(pos.x-5,pos.y-53);c.lineTo(pos.x+5,pos.y-53);c.fill();text(c,'YOU',pos.x,pos.y-61,11,'#f4f3d9',800,'center');c.restore();}
  }
  drawGantry(race){
    const c=this.ctx,t=race.track,p=t.at(0);c.save();c.translate(p.x,p.y);c.rotate(p.heading);
    c.fillStyle='#0b1c2590';c.fillRect(48,-t.width/2-14,18,t.width+44);
    c.fillStyle='#0d252d';c.fillRect(27,-t.width/2-25,15,t.width+50);c.fillStyle='#6a8580';c.fillRect(28,-t.width/2-25,4,t.width+50);
    for(let i=0;i<9;i++){c.strokeStyle='#9eb5a3';c.lineWidth=1;c.beginPath();c.moveTo(30,-t.width/2+i*23);c.lineTo(40,-t.width/2+(i+1)*23);c.stroke();}
    c.fillStyle='#15313a';rounded(c,-72,-t.width/2-101,209,62,4);c.fill();c.fillStyle='#d8fc72';c.fillRect(-72,-t.width/2-101,209,4);
    text(c,'TAILWIND GP',32,-t.width/2-74,18,'#e9f0cd',900,'center');
    for(let i=0;i<3;i++){c.fillStyle=race.phase==='countdown'&&(3-race.countdown)>=i?'#ff725b':race.phase==='racing'?'#d8fc72':'#6b4542';c.beginPath();c.arc(8+i*23,-t.width/2-54,6,0,Math.PI*2);c.fill();}c.restore();
  }
  speedLines(race){const c=this.ctx,p=race.player,dir=Math.atan2(p.vy,p.vx)-.20;c.save();c.strokeStyle=p.boostTime>0?'#c9ffff8a':'#e6eddc38';c.lineWidth=p.boostTime>0?2:1;for(let i=0;i<27;i++){const x=(i*179+race.time*160)%1280,y=(i*83)%720;if(x>240&&x<990&&y>140&&y<560)continue;const len=20+(i%5)*10;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(dir)*len,y-Math.sin(dir)*len);c.stroke();}c.restore();}
}
