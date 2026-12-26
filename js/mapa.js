'use strict';
// O mundo é uma função: tile(x,y) sempre devolve o mesmo resultado, em qualquer aparelho.
// Continente fixo até ~130 casas do centro, um braço de mar e, depois, terras geradas até o limite de 32 mil casas.
const LIM=32000,key=(x,y)=>(y+32768)*65536+x+32768,D4=[[0,1],[0,-1],[1,0],[-1,0]];
const h2=(x,y,s=0)=>{let n=Math.imul(x+s*31,374761393)+Math.imul(y+s*17,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y,s)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,f=u*u*(3-2*u),g=v*v*(3-2*v),p=h2(a,b,s),q=h2(a+1,b,s),r=h2(a,b+1,s),t=h2(a+1,b+1,s);return(p+(q-p)*f)*(1-g)+(r+(t-r)*f)*g};
const pt=i=>Array.isArray(i)?{x:i[0],y:i[1]}:(i[0]=='c'?CITIES:REGIONS)[+i.slice(1)];
const road=new Set();
for(const[a,b]of ROADS){const p=pt(a),q=pt(b),d=Math.hypot(q.x-p.x,q.y-p.y),nx=-(q.y-p.y)/d,ny=(q.x-p.x)/d;
 for(let i=0;i<=d*2;i++){const t=i/d/2,o=Math.sin(t*9.4)*Math.sin(t*Math.PI)*6,x=Math.round(p.x+(q.x-p.x)*t+nx*o),y=Math.round(p.y+(q.y-p.y)*t+ny*o);for(let j=0;j<9;j++)road.add(key(x+j%3-1,y+(j/3|0)-1))}}
const NPC=[],npcAt=new Map();
CITIES.forEach((c,i)=>{NPC.push({id:'guia',city:i,n:c.guia,x:c.x,y:c.y-3,c:'#ffd23f'},{id:'loja',city:i,n:c.loja,x:c.x-4,y:c.y,c:'#4fd0d8'})});NPC.forEach(n=>npcAt.set(key(n.x,n.y),n));
const HOUSES=[[-6,-5],[6,-5],[-8,4],[8,4],[-3,8],[4,8]];
const cityAt=(x,y,r=11)=>CITIES.findIndex(c=>Math.hypot(x-c.x,y-c.y)<r),inTown=(x,y)=>cityAt(x,y,12)>=0;
// Nome de região fora do continente
const S1=['Va','Oru','Mira','Ke','Tar','Ul','Bre','Sa','Ico','Dra','Nho','Pe','Zar','Lu','Ama','Gri'],S2=['len','ro','bar','ni','du','vor','ta','qui','mel','ra','sso','can'],S3=['da','ra','nia','que','to','or','ia','lha','va','não'];
const TIPO={grass:'Campinas',jungle:'Selva',rock:'Serra',forest:'Bosque',swamp:'Brejo',sand:'Dunas',snow:'Neves',ash:'Cinzas',lava:'Fornalha'},BIO=Object.keys(TIPO);
const cells=new Map();
function outer(cx,cy){const k=cx+','+cy;let r=cells.get(k);if(!r){const h=i=>h2(cx,cy,40+i),b=BIO[h(0)*BIO.length|0],x=Math.round((cx+.5)*CELL+(h(1)-.5)*20),y=Math.round((cy+.5)*CELL+(h(2)-.5)*20),d=Math.hypot(x,y),l=Math.round(clamp(24+(d-150)/9,24,9999)),nm=S1[h(3)*S1.length|0]+S2[h(4)*S2.length|0]+S3[h(5)*S3.length|0];
 r={id:k,n:TIPO[b]+' de '+nm,x,y,b,lv:[l,l+4],mobs:WILD[b],out:1,way:[x,y]};cells.set(k,r)}return r}
const coast=(x,y)=>Math.hypot(x,y)-128-(vn(x/26,y/26,9)-.5)*30;
function regAt(x,y){if(coast(x,y)<8){const u=x+(vn(x/13,y/13,1)-.5)*26,v=y+(vn(x/13,y/13,2)-.5)*26;let b=0,bd=1e9;REGIONS.forEach((r,i)=>{const d=Math.hypot(u-r.x,v-r.y);if(d<bd){bd=d;b=i}});return REGIONS[b]}
 return outer(Math.floor((x+(vn(x/11,y/11,3)-.5)*20)/CELL),Math.floor((y+(vn(x/11,y/11,4)-.5)*20)/CELL))}
REGIONS.forEach((r,i)=>r.id='r'+i);
const DENS={grass:.05,forest:.17,jungle:.16,rock:.05,swamp:.09,sand:.05,snow:.08,ash:.06,lava:.07},OB={grass:'tree',forest:'tree',jungle:'palm',rock:'rock',swamp:'dead',sand:'cactus',snow:'pine',ash:'rock',lava:'spike'};
// Construções que dão cara a cada bioma
const SIG={grass:'cart',forest:'lamp',jungle:'idol',rock:'totem',swamp:'tomb',sand:'obel',snow:'igloo',ash:'bones',lava:'altar'};
const pageAt=new Map(),pageRing=new Set();function setPages(){pageAt.clear();pageRing.clear();PAGES.forEach((p,i)=>{pageAt.set(key(p.x,p.y),i);for(let j=0;j<25;j++)pageRing.add(key(p.x+j%5-2,p.y+(j/5|0)-2))})}setPages();
function gen(x,y){if(Math.abs(x)>LIM||Math.abs(y)>LIM)return[null,null];
 const ci=cityAt(x,y,10+(vn(x/4,y/4,6)-.5)*2);if(ci>=0){const c=CITIES[ci],a=x-c.x,b=y-c.y;return['stone',a==4&&!b?'way':HOUSES.some(h=>h[0]==a&&h[1]==b)?'house':null]}
 const co=coast(x,y),r=regAt(x,y),rd=road.has(key(x,y));
 if(rd)return[co>0&&co<17?'wood':'road',null];
 if(co>0&&co<17)return[null,null];
 if(r.out){const d=Math.hypot(x-r.x,y-r.y);if(d<.5)return[r.b,'way'];if(d<3)return[r.b,null]}else if(Math.hypot(x-r.x,y-r.y)<3)return[r.b,null];
 if(pageRing.has(key(x,y)))return[r.b,pageAt.has(key(x,y))?'ruin':null];
 const lake=vn(x/9,y/9,5);if(lake<({swamp:.27,jungle:.2,grass:.13,forest:.12,snow:.14}[r.b]||(r.out?.1:0)))return[r.b=='snow'?'ice':null,null];
 if((r.b=='rock'||r.b=='snow'||r.b=='ash')&&vn(x/5,y/5,7)>.71)return[r.b,'mont'];
 if(r.b=='lava'&&vn(x/5,y/5,8)>.74)return['magma',null];
 if(h2(x,y,11)<(r.out?.0016:.0006))return[r.b,'chest'];if(h2(x,y,12)<.03&&vn(x/6,y/6,13)>.6)return[r.b,SIG[r.b]];
 return[r.b,h2(x,y,3)<DENS[r.b]*(.4+1.2*vn(x/7,y/7,10))?OB[r.b]:null]}
// Cache em blocos de 32 × 32
const CH=32,chunks=new Map();let ck=null,cc=null;let opened=new Set();
function chunk(x,y){const k=key(x>>5,y>>5);if(k===ck)return cc;let c=chunks.get(k);if(!c){if(chunks.size>700)chunks.clear();const X=(x>>5)*CH,Y=(y>>5)*CH;c={g:[],o:[]};for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const[g,o]=gen(X+i,Y+j);c.g.push(g);c.o.push(o)}chunks.set(k,c)}ck=k;cc=c;return c}
const at=(x,y)=>chunk(x,y).g[(y&31)*CH+(x&31)],ob=(x,y)=>{const o=chunk(x,y).o[(y&31)*CH+(x&31)];return o=='chest'&&opened.has(key(x,y))?null:o};
const walk=(x,y)=>{const g=at(x,y);return!!g&&g!='magma'&&!ob(x,y)&&!npcAt.has(key(x,y))};
// Distâncias a pé em volta de um ponto, numa janela de números (rápido o bastante para recalcular a cada passo)
class Near{constructor(x,y,r){this.x=x-r;this.y=y-r;this.w=2*r+1;this.d=new Int16Array(this.w*this.w).fill(-1);this.size=0}
 at(x,y){const i=x-this.x,j=y-this.y;if(i<0||j<0||i>=this.w||j>=this.w)return undefined;const v=this.d[j*this.w+i];return v<0?undefined:v}
 get(k){const a=k%65536;return this.at(a-32768,(k-a)/65536-32768)}has(k){return this.get(k)!==undefined}}
const FQ=new Int32Array(300*300);
function flood(x,y,max){const f=new Near(x,y,max),w=f.w,d=f.d;let n=0;d[max*w+max]=0;FQ[n++]=max*w+max;for(let i=0;i<n;i++){const k=FQ[i],v=d[k];if(v>=max)continue;const a=k%w,b=(k-a)/w;for(let s=0;s<4;s++){const u=a+D4[s][0],t=b+D4[s][1],q=t*w+u;if(d[q]<0&&walk(f.x+u,f.y+t)){d[q]=v+1;FQ[n++]=q}}}f.size=n;return f}
// Bússola dos bots: distância de cada casa do continente até uma cidade ou região
const GN=320,GO=160,gi=(x,y)=>x<-GO||y<-GO||x>=GO||y>=GO?-1:(y+GO)*GN+x+GO;let grid=null;const flows={};
function flow(id){if(flows[id])return flows[id];if(!grid){grid=new Uint8Array(GN*GN);for(let y=0;y<GN;y++)for(let x=0;x<GN;x++)grid[y*GN+x]=walk(x-GO,y-GO)?1:0}
 const f=new Uint16Array(GN*GN).fill(65535),p=pt(id),q=new Int32Array(GN*GN);let n=0;q[n++]=gi(p.x,p.y);f[q[0]]=0;for(let i=0;i<n;i++){const k=q[i],x=k%GN;for(const e of[x<GN-1?k+1:-1,x?k-1:-1,k+GN,k-GN])if(e>=0&&e<GN*GN&&grid[e]&&f[e]==65535){f[e]=f[k]+1;q[n++]=e}}return flows[id]=f}
// Baú aberto vira chão: avisa a bússola
function openTile(x,y){opened.add(key(x,y));const k=gi(x,y);if(!grid||k<0)return;grid[k]=1;for(const id in flows){const f=flows[id];f[k]=Math.min(65535,1+Math.min(...D4.map(([a,b])=>f[gi(x+a,y+b)]??65535)))}}
const reachable=(x,y)=>{const i=gi(x,y);return i<0||Math.hypot(x,y)>150||flow('c0')[i]<65535};
const ROSA=['leste','sudeste','sul','sudoeste','oeste','noroeste','norte','nordeste'];
const toward=(a,b)=>`${Math.round(Math.hypot(b.x-a.x,b.y-a.y))} casas a ${ROSA[(Math.round(Math.atan2(b.y-a.y,b.x-a.x)/(Math.PI/4))+8)%8]}`;
