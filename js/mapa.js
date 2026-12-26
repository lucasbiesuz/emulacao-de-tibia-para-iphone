'use strict';
// Mapa gerado sempre igual a partir de ZONES e PATHS.
const h2=(x,y,s=0)=>{let n=Math.imul(x+s*31,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const map=[],obj=[],at=(x,y)=>x<0||y<0||x>=N||y>=N?null:map[y*N+x];
for(let y=0;y<N;y++)for(let x=0;x<N;x++){let g=null,o=null;
 ZONES.forEach((z,i)=>{const d=Math.hypot(x-z.x,y-z.y),a=Math.atan2(y-z.y,x-z.x);
  if(d<z.r+Math.sin(a*3+i)*1.6+Math.sin(a*7)*.8){g=z.g;
   if(i&&d>1.5&&h2(x,y,3)<(i==4?.05:.12))o={mud:'tree',salt:'pile',reef:'rock'}[g]}});
 map.push(g);obj.push(o)}
const put=(x,y)=>{const i=y*N+x;if(!map[i])map[i]='wood';obj[i]=null};
for(const[a,b]of PATHS){let{x,y}=ZONES[a];const e=ZONES[b];while(x!=e.x||y!=e.y){if(x!=e.x&&(Math.abs(x-e.x)>=Math.abs(y-e.y)||y==e.y))x+=Math.sign(e.x-x);else y+=Math.sign(e.y-y);for(let i=0;i<3;i++){put(x+i-1,y);put(x,y+i-1)}}}
for(const[x,y]of[[14,72],[24,72],[12,82],[24,82],[19,85]])obj[y*N+x]='house';
obj[10*N+50]='light';
const zoneOf=(x,y)=>ZONES.findIndex(z=>Math.hypot(x-z.x,y-z.y)<z.r+2);
const inTown=(x,y)=>Math.hypot(x-HOME[0],y-HOME[1])<13;
const walk=(x,y)=>!!at(x,y)&&!obj[y*N+x]&&!NPC.some(n=>n.x==x&&n.y==y);
const D4=[[0,1],[0,-1],[1,0],[-1,0]];
function flood(x,y,max){const d=new Map([[y*N+x,0]]),q=[[x,y]];for(let i=0;i<q.length;i++){const[a,b]=q[i],v=d.get(b*N+a);if(v>=max)continue;for(const[u,w]of D4){const k=(b+w)*N+a+u;if(!d.has(k)&&walk(a+u,b+w)){d.set(k,v+1);q.push([a+u,b+w])}}}return d}
// Distância de cada casa até o centro de cada zona: é a bússola dos bots.
const FLOW=ZONES.map((z,i)=>flood(z.x,i==4?z.y+1:z.y,9999)),reach=FLOW[0];
