export const W = 1280, H = 720, STEP = 1 / 120;
export const COLORS = { ink:'#10252c', panel:'#0c2029ee', cream:'#f4f3d9', lime:'#d8fc72', teal:'#67d8c0', red:'#f16d57', asphalt:'#354348', grass:'#477563', grassDark:'#3b6859', water:'#285563', gravel:'#b6a482' };
export const CARS = [
  { name:'Dart', label:'THE APEX HUNTER', speed:330, accel:170, brake:290, grip:8.5, steer:2.8, mass:.85, charge:1, shape:0, color:'#d8fc72', stats:[8,10,6] },
  { name:'Hammer', label:'STRAIGHT-LINE THUNDER', speed:370, accel:150, brake:240, grip:6.6, steer:2.3, mass:1.35, charge:1, shape:1, color:'#f59b6e', stats:[10,6,5] },
  { name:'Wasp', label:'BORN TO GO SIDEWAYS', speed:345, accel:165, brake:280, grip:6.2, steer:2.65, mass:1, charge:2, shape:2, color:'#d8fc72', stats:[8,7,10] }
];
export const TRACKS = [
  { name:'Harbor Loop', subtitle:'HIGH SPEED / LATE BRAKING', width:160, color:'#477563', corner:'ANCHOR HAIRPIN', points:[[0,0],[600,0],[950,180],[1000,480],[760,610],[1020,830],[680,1080],[100,1000],[-300,650],[-450,180],[-300,0],[-150,0]], cornerAt:.37 },
  { name:'Serpent Ridge', subtitle:'LINKED ESSES / FIND YOUR RHYTHM', width:148, color:'#6c795f', corner:'THE SWITCHBACK', points:[[0,0],[520,0],[850,180],[600,410],[940,650],[650,910],[320,680],[40,990],[-290,740],[-120,450],[-350,180],[-160,0]], cornerAt:.3 },
  { name:'Cinder Yard', subtitle:'TECHNICAL / PRECISION WINS', width:145, color:'#77725a', corner:'FOUNDRY CHICANE', points:[[0,0],[540,0],[830,180],[800,560],[540,780],[180,780],[-120,650],[-150,440],[110,300],[-140,180],[-160,0]], cornerAt:.71 }
];
export const DRIVERS = [
  ['YOU',27,'#d8fc72',2,1.02],['M. VEGA',11,'#f07c62',0,1.01],['S. KATO',8,'#76d6df',2,1],['J. SOL',64,'#c5a1e8',1,.98],['A. REED',5,'#f8d585',0,.97],['N. VALE',19,'#f6a6bb',1,.96],['I. NOOR',32,'#a8cba8',2,.95],['R. FENN',3,'#8ca8f0',0,.94]
];
export const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
export const angleDiff = a => Math.atan2(Math.sin(a),Math.cos(a));
export function timeText(t) { return !Number.isFinite(t) || t<=0 ? '—:—.——' : `${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`; }
