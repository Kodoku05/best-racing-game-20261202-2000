import { STEP } from './config.js';
import { SynthAudio } from './audio.js';
import { Input } from './input.js';
import { Race } from './race.js';
import { Renderer } from './render.js';
import { drawHUD,drawMenu,drawPause,drawResults } from './hud.js';
import { stageScene } from './shots.js';

const canvas=document.getElementById('game'),renderer=new Renderer(canvas),sound=new SynthAudio(),input=new Input(canvas,()=>sound.start());
const params=new URLSearchParams(location.search),selection={car:2,track:0},seed=Number(params.get('seed')||1);
let race=new Race(Number(params.get('track')||0),Number(params.get('car')??2),seed,sound),screen='title',previous=0,accumulator=0;
function start(){race=new Race(selection.track,selection.car,seed,sound);screen='race';sound.sfx('click');}
function paint(dt=0,instant=false){renderer.draw(race,dt,instant);if(screen==='title')drawMenu(renderer.ctx,race,renderer,selection);else{drawHUD(renderer.ctx,race,sound.muted);if(race.phase==='finished')drawResults(renderer.ctx,race);if(race.phase==='paused')drawPause(renderer.ctx);}}
function actions(){
  if(input.hit('KeyM'))sound.toggle();
  if(screen==='title'){
    if(input.hit('Enter'))start();
    const m=input.mouse;if(m.clicked){if(m.y>=249&&m.y<406&&m.x>=52&&m.x<811){selection.car=Math.floor((m.x-52)/253);sound.sfx('click');}if(m.y>=466&&m.y<564&&m.x>=52&&m.x<811){selection.track=Math.floor((m.x-52)/253);race=new Race(selection.track,selection.car,seed,sound);sound.sfx('click');}if(m.y>=599&&m.y<=663)start();}
  }else{
    if(input.hit('KeyP')||input.hit('Escape')){if(race.phase==='paused')race.phase=race.beforePause;else if(race.phase!=='finished'){race.beforePause=race.phase;race.phase='paused';}}
    if(input.hit('KeyR'))start();
    if(input.hit('Enter')&&(race.phase==='finished'||race.phase==='paused'))screen='title';
  }
}
function frame(now){const dt=Math.min(.05,(now-previous)/1000||0);previous=now;actions();if(screen==='race'){accumulator+=dt;while(accumulator>=STEP){race.update(STEP,input.driving(race.player,renderer.camera));accumulator-=STEP;}}paint(dt);sound.tick(race.player,screen==='race'&&race.phase==='racing');input.end();requestAnimationFrame(frame);}
window.__game={get race(){return race;},input,renderer,sound,start,selection,step:(dt=STEP,pilot=false)=>race.update(dt,input.driving(race.player,renderer.camera),pilot),paint:()=>paint(0,true)};
if(params.has('shot')){race=stageScene(params.get('shot'),seed);screen='race';paint(0,true);paint(0,true);window.__shotReady=true;}
else if(params.has('selftest')){
  screen='race';const result=race.selftest();document.getElementById('selftest').textContent=`${result.pass?'PASS':'FAIL'} ${JSON.stringify(result)}`;window.__selftest=result;paint(0,true);window.__shotReady=true;
}else{paint(0,true);requestAnimationFrame(frame);}
