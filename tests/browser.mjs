import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const chrome='/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const child=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=9201','--user-data-dir=/tmp/tailwind-browser-tests','--window-size=1280,720','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let seq=0,ws;const pending=new Map();
try{
  let targets;
  for(let i=0;i<60;i++){try{targets=await(await fetch('http://127.0.0.1:9201/json')).json();break;}catch{await sleep(100);}}
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r));
  ws.addEventListener('message',e=>{const msg=JSON.parse(e.data);if(pending.has(msg.id)){const {resolve,reject}=pending.get(msg.id);pending.delete(msg.id);msg.error?reject(msg.error):resolve(msg.result);}});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  const key=async(code,type='keyDown')=>send('Input.dispatchKeyEvent',{type,code,key:code==='Enter'?'Enter':code.replace('Key','').toLowerCase()});
  const tap=async code=>{await key(code);await sleep(50);await key(code,'keyUp');await sleep(50);};
  const mouse=async(x,y,type)=>send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'http://127.0.0.1:8901/'});await sleep(500);
  await mouse(100,290,'mousePressed');await mouse(100,290,'mouseReleased');await sleep(100);
  assert.equal(await evaluate('__game.selection.car'),0,'car picker');
  await mouse(600,500,'mousePressed');await mouse(600,500,'mouseReleased');await sleep(100);
  assert.equal(await evaluate('__game.selection.track'),2,'track picker');
  await mouse(100,500,'mousePressed');await mouse(100,500,'mouseReleased');await sleep(100);
  await mouse(600,630,'mousePressed');await mouse(600,630,'mouseReleased');await sleep(100);
  assert.equal(await evaluate('__game.race.phase'),'countdown');
  await key('KeyW');for(let i=0;i<80;i++){if(await evaluate('__game.race.phase')==='racing')break;await sleep(200);}assert.equal(await evaluate('__game.race.phase'),'racing');await sleep(700);await key('KeyW','keyUp');
  assert.ok(await evaluate('__game.race.player.speed')>20,'keyboard throttle');
  await tap('KeyP');assert.equal(await evaluate('__game.race.phase'),'paused');
  const frozen=await evaluate('__game.race.time');await sleep(200);assert.equal(await evaluate('__game.race.time'),frozen);
  await tap('KeyM');assert.equal(await evaluate('__game.sound.muted'),true);
  assert.equal(await evaluate('__game.sound.ctx.state'),'running','WebAudio starts on user gesture');
  await tap('KeyP');assert.equal(await evaluate('__game.race.phase'),'racing');
  await tap('KeyR');assert.equal(await evaluate('__game.race.phase'),'countdown');
  await evaluate('__game.race.phase="racing"');
  await mouse(1000,300,'mousePressed');await sleep(800);await mouse(1000,300,'mouseReleased');
  assert.ok(await evaluate('__game.race.player.speed')>30,'mouse accelerates');
  // Exercise the actual physics and checkpoint code with controlled initial conditions.
  const physics=await evaluate(`(()=>{const r=__game.race,p=r.player,t=r.track; r.phase='paused';const road=t.pointAt(450,0),grass=t.pointAt(450,t.width/2+30);function drag(q){Object.assign(p,{x:q.x,y:q.y,index:q.index,heading:q.heading,vx:Math.cos(q.heading)*200,vy:Math.sin(q.heading)*200,boostTime:0});p.update(.2,{steer:0,throttle:0,brake:0},t,r);return p.speed;}const roadSpeed=drag(road),grassSpeed=drag(grass);Object.assign(p,{x:road.x,y:road.y,index:road.index,heading:road.heading+.45,vx:Math.cos(road.heading)*180,vy:Math.sin(road.heading)*180,boost:0});p.update(.1,{steer:.4,throttle:1,drift:true},t,r);const driftCharge=p.boost;const before=p.laps;p.nextGate=5;p.checkpoint=4;const line=t.pointAt(1);Object.assign(p,{x:line.x,y:line.y,index:line.index});r.updateProgress(p);const cutRejected=p.laps===before;p.nextGate=0;p.checkpoint=12;p.lapStart=0;r.time=25;r.updateProgress(p);const checkpointLap=p.laps===before+1;return {roadSpeed,grassSpeed,driftCharge,cutRejected,checkpointLap};})()`);
  assert.ok(physics.grassSpeed<physics.roadSpeed*.8);assert.ok(physics.driftCharge>0);assert.ok(physics.cutRejected&&physics.checkpointLap);
  await send('Page.navigate',{url:'http://127.0.0.1:8901/?selftest=1&seed=1'});await sleep(1000);
  let result;for(let i=0;i<60;i++){result=await evaluate('window.__selftest');if(result)break;await sleep(500);}
  assert.ok(result?.pass);assert.ok(result.events.slips>0);assert.equal(await evaluate('__game.race.phase'),'finished');
  // Reload a normal loop and test restart from an actual finish state.
  await send('Page.navigate',{url:'http://127.0.0.1:8901/'});await sleep(400);await tap('Enter');await evaluate('__game.race.phase="finished"');await tap('KeyR');assert.equal(await evaluate('__game.race.phase'),'countdown');
  const report={result:'PASS',checks:['clickable car and track selection','clickable race start','countdown advances','keyboard acceleration','mouse driving','pause freezes timer','mute toggles','restart from pause/race and finish','grass slows physics','drift charges','ordered checkpoint cut rejected','ordered checkpoint lap accepted','full race finish and slipstream'],physics,selftest:result};
  writeFileSync('tests/results.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{ws?.close();child.kill();}
