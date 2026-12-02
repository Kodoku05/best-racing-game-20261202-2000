import { spawn,execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync,statSync } from 'node:fs';
const chrome='/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const child=spawn(chrome,['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=9202','--user-data-dir=/tmp/tailwind-capture','--window-size=1280,720','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws,id=0;const pending=new Map();
try {
  let list;for(let i=0;i<80;i++){try{list=await(await fetch('http://127.0.0.1:9202/json')).json();break;}catch{await sleep(100);}}
  ws=new WebSocket(list.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){pending.get(m.id)(m.result);pending.delete(m.id);}});
  const send=(method,params={})=>new Promise(resolve=>{const n=++id;pending.set(n,resolve);ws.send(JSON.stringify({id:n,method,params}));});
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
  for(const shot of JSON.parse(readFileSync('shots.json','utf8'))){
    if(process.argv.length>2&&!process.argv.slice(2).includes(shot.name))continue;
    await send('Page.navigate',{url:'http://127.0.0.1:8901/'+shot.query});
    let ready=false;for(let n=0;n<100;n++){const r=await send('Runtime.evaluate',{expression:'window.__shotReady===true',returnByValue:true});if(r.result?.value){ready=true;break;}await sleep(100);}
    if(!ready)throw new Error('Scene did not paint: '+shot.name);
    const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    const png='/tmp/tailwind-'+shot.name+'.png';writeFileSync(png,Buffer.from(r.data,'base64'));
    execFileSync('python3',['-c','from PIL import Image; import sys; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=86,optimize=True)',png,'screenshots/'+shot.name]);
    console.log(shot.name+' '+statSync('screenshots/'+shot.name).size+' bytes');
  }
} finally {ws?.close();child.kill();}
