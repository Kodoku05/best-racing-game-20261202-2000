import { TRACKS, angleDiff } from './config.js';
function spline(a,b,c,d,t){const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);}
export class Track {
  constructor(id=0){
    Object.assign(this,TRACKS[id]);this.id=id;this.samples=[];const p=this.points,n=p.length;
    for(let i=0;i<n;i++)for(let j=0;j<36;j++){const t=j/36;this.samples.push({x:spline(p[(i+n-1)%n][0],p[i][0],p[(i+1)%n][0],p[(i+2)%n][0],t),y:spline(p[(i+n-1)%n][1],p[i][1],p[(i+1)%n][1],p[(i+2)%n][1],t)});}
    this.n=this.samples.length;this.length=0;
    for(let i=0;i<this.n;i++){const s=this.samples[i],b=this.samples[(i+1)%this.n];s.s=this.length;s.heading=Math.atan2(b.y-s.y,b.x-s.x);this.length+=Math.hypot(b.x-s.x,b.y-s.y);}
    this.spacing=this.length/this.n;
    for(let i=0;i<this.n;i++){const s=this.samples[i],a=this.at(i-4),b=this.at(i+4);s.curve=Math.abs(angleDiff(b.heading-a.heading))/(8*this.spacing);}
    this.bounds={minX:Math.min(...this.samples.map(s=>s.x)),maxX:Math.max(...this.samples.map(s=>s.x)),minY:Math.min(...this.samples.map(s=>s.y)),maxY:Math.max(...this.samples.map(s=>s.y))};
  }
  at(i){return this.samples[(Math.round(i)%this.n+this.n)%this.n];}
  pointAt(distance,offset=0){let s=(distance%this.length+this.length)%this.length;let lo=0,hi=this.n-1;while(lo<hi){let m=Math.ceil((lo+hi)/2);if(this.samples[m].s<=s)lo=m;else hi=m-1;}const a=this.samples[lo],b=this.at(lo+1),seg=Math.hypot(b.x-a.x,b.y-a.y),t=(s-a.s)/(seg||1);return {x:a.x+(b.x-a.x)*t-Math.sin(a.heading)*offset,y:a.y+(b.y-a.y)*t+Math.cos(a.heading)*offset,heading:a.heading,index:lo};}
  nearest(x,y,hint=null){let best=Infinity,idx=0;const start=hint===null?0:hint-35,end=hint===null?this.n:hint+36;for(let k=start;k<end;k++){let i=(k+this.n)%this.n,s=this.samples[i],d=(s.x-x)**2+(s.y-y)**2;if(d<best){best=d;idx=i;}}const p=this.samples[idx];return {index:idx,distance:Math.sqrt(best),signed:-(x-p.x)*Math.sin(p.heading)+(y-p.y)*Math.cos(p.heading),s:p.s,heading:p.heading};}
}
