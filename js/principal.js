'use strict';
const SAVE='infinda-v1',OLD='mare-funda-v1',MAXAWAY=480;// minutos de mundo simulados, no máximo, ao voltar
// ---------- Controles ----------
const J=$('joy'),jm=e=>{const r=J.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y),R=r.width*.31,k=d>R?R/d:1;joy={x:x*k,y:y*k,id:e.pointerId};$('nub').style.transform=`translate(${joy.x}px,${joy.y}px)`};
J.onpointerdown=e=>{e.preventDefault();J.setPointerCapture(e.pointerId);jm(e)};J.onpointermove=e=>{if(joy&&joy.id==e.pointerId)jm(e)};J.onpointerup=J.onpointercancel=()=>{joy=null;$('nub').style.transform=''};
for(let i=0;i<4;i++){$('a'+i).onpointerdown=e=>{e.preventDefault();use(i)};$('a'+i).onclick=e=>{if(e.detail==0)use(i)}}
let hold=null,holdT=0;// segurar o mouse ou o dedo no chão continua andando
cv.onpointerdown=e=>{if(e.pointerType=='touch')document.body.classList.add('touch');if(dead||paused||e.button>0)return;hold={clientX:e.clientX,clientY:e.clientY,id:e.pointerId};holdT=performance.now()+350;press(e)};
cv.onpointermove=e=>{if(hold&&hold.id==e.pointerId){hold.clientX=e.clientX;hold.clientY=e.clientY}};for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>hold=null);
const spotOf=e=>[Math.floor((e.clientX+ex(P)*T+T/2-VW/2)/T),Math.floor((e.clientY+ey(P)*T+T/2-VH*.46)/T)];
function press(e){const[x,y]=spotOf(e);
 const m=mobAt(x,y)||mobAt(x,y+1)||mobs.find(m=>!m.dead&&Math.hypot(m.x-x,m.y-y)<1.1);if(m){target=m;chase=true;path=[];goal=null;return}
 chase=false;const hot=o=>o=='chest'||o=='ruin';if(hot(ob(x,y))||hot(ob(x,y+1))){const cyy=hot(ob(x,y))?y:y+1,w=D4.map(([a,b])=>[x+a,cyy+b]).filter(p=>walk(...p)).map(p=>near(P,{x:p[0],y:p[1]})?route(...p):[[P.x,P.y]]).filter(q=>q.length).sort((a,b)=>a.length-b.length)[0];if(w){path=[...w.filter(p=>p[0]!=P.x||p[1]!=P.y),[x,cyy]];goal=null}return}
 const n=NPC.find(n=>n.x==x&&(n.y==y||n.y==y+1));if(n){if(near(n,P)<=1)return onTalk(n);const w=D4.map(([a,b])=>[n.x+a,n.y+b]).filter(p=>walk(...p)).map(p=>[p,route(...p)]).filter(q=>q[1].length).sort((a,b)=>a[1].length-b[1].length)[0];if(w){goal={x:w[0][0],y:w[0][1],npc:n};path=w[1]}return}
 if(walk(x,y)){path=route(x,y);goal={x,y}}}
const KM={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'},kk=e=>KM[e.key.toLowerCase()]||e.key.toLowerCase();
addEventListener('keydown',e=>{const k=kk(e);if(k=='escape'&&paused)return hide();if(paused||e.ctrlKey||e.metaKey||e.altKey)return;const W2={b:bag,m:world,t:market,g:group}[k];if(W2&&!e.repeat)return go(W2);if(k==' '){e.preventDefault();return use(0)}if('wasd'.includes(k)){keys[k]=1;e.preventDefault()}const i='1234'.indexOf(k);if(i>=0)use(i)});
addEventListener('keyup',e=>{keys[kk(e)]=0});addEventListener('blur',()=>keys={});
// ---------- Salvar e carregar ----------
const pick=(o,ks)=>Object.fromEntries(ks.map(k=>[k,o[k]]));
const PK=Object.keys(fresh()),BK=['id','n','cls','r','c','lv','xp','g','w','a','tea','hp','inv','sold','bel','am','hat','sk','pf','ws','hd','bt','sl'];
const pack=()=>({v:1,ts:Date.now(),P:pick(P,PK),bots:bots.map(b=>{const o=pick(b,BK);o.bel=o.bel.map(v=>+v.toFixed(2));o.xp=Math.round(o.xp);o.hp=Math.round(o.hp);return o}),book,W,oid});
onSave=()=>{try{localStorage.setItem(SAVE,JSON.stringify(pack()))}catch{}};
// Código para levar o personagem a outro navegador. Tudo que chega é conferido campo a campo.
const exportCode=()=>btoa(JSON.stringify({...pick(P,PK),ways:P.ways.map(w=>[w.x,w.y]),seen:P.seen}).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')));
function importCode(t){try{const o=JSON.parse(atob(t.replace(/\s/g,''))),f=fresh(),int=(v,a,b)=>{v=Math.floor(Number(v));if(!Number.isFinite(v))throw 0;return clamp(v,a,b)},ar=v=>Array.isArray(v)?v:[];
 for(const[k,a,b]of[['x',-LIM,LIM],['y',-LIM,LIM],['cls',0,3],['lv',1,9999],['xp',0,1e12],['g',0,1e12],['w',0,999],['a',0,999],['hd',0,999],['bt',0,999],['sl',0,999],['ws',0,2],['tea',0,99999],['hp',1,1e6],['mp',0,1e6],['q',0,1e6],['qn',0,999],['kills',0,1e9],['deaths',0,1e9],['far',0,99999],['pd',0,1e6],['sk',0,3],['hat',0,5],['ti',-1,TITLES.length-1]])f[k]=int(o[k]??f[k],a,b);
 f.on=!!o.on;f.po={};f.bf={};for(const k in BREW){const n=int(o.po?.[k]??0,0,9999),t=int(o.bf?.[k]??0,0,(BREW[k].t||0)*60e3);if(n)f.po[k]=n;if(t)f.bf[k]=t}f.ev=int(o.ev??0,0,1e6);f.rest=int(o.rest??0,0,need(f.lv)*.2);f.bk={};for(const k in MOB){const n=int(o.bk?.[k]??0,0,1e9);if(n)f.bk[k]=n}f.rl=[...new Set(ar(o.rl))].filter(k=>Object.hasOwn(MOB,k));f.eq=[...new Set(ar(o.eq))].filter(k=>f.rl.includes(k)).slice(0,2);if(o.pe){const r=int(o.pe.r,0,REGIONS.length-1),q=int(o.pe.q,1,999);if(REGIONS[r].mobs.includes(o.pe.k))f.pe={r,k:o.pe.k,q,n:int(o.pe.n,0,q)}}f.hard=!!o.hard;f.nm=cleanName(o.nm||'');for(const[k,n]of[['pages',PAGES.length],['bosses',PAGES.length],['won',TITLES.length]])f[k]=[...new Set(ar(o[k]).map(v=>int(v,0,n-1)))];f.inv=GOODS.map((_,i)=>int(ar(o.inv)[i]??0,0,1e9));f.seen=ar(o.seen).filter(s=>typeof s=='string'&&/^[cr\d,-]{1,20}$/.test(s));f.open=ar(o.open).filter(Number.isSafeInteger).slice(-1500);f.party=[...new Set(ar(o.party).map(v=>int(v,0,NBOTS-1)))].slice(0,PARTY);
 f.home=[int(ar(o.home)[0]??0,-LIM,LIM),int(ar(o.home)[1]??0,-LIM,LIM)];for(const w of ar(o.ways)){const x=int(ar(w)[0],-LIM,LIM),y=int(ar(w)[1],-LIM,LIM);if(ob(x,y)=='way'){const c=cityAt(x,y);f.ways.push({n:c>=0?CITIES[c].n:regAt(x,y).n,x,y})}}
 if(!walk(f.x,f.y))[f.x,f.y]=[0,0];f.hp=Math.min(f.hp,mhp(f));f.mp=Math.min(f.mp,mmp(f));return f}catch{return null}}
// Quem jogava a versão anterior mantém nível, moedas e equipamento, e só escolhe a classe.
function convert(o){const p=o.P,f=fresh();for(const k of['lv','xp','g','w','a','tea','kills','deaths'])f[k]=p[k]??f[k];p.inv?.forEach((n,i)=>f.inv[i]=n);for(const b of o.book||[])if(b.w<0){if(b.s=='s')f.inv[b.g]+=b.q;else f.g+=b.q*b.p}return{P:f}}
function boot(s){P={...fresh(),...(s?.P||{})};opened=new Set(P.open);if(!walk(P.x,P.y))[P.x,P.y]=[0,0];still(P);const old=s?.bots?.length;
 bots=old?s.bots:Array.from({length:NBOTS},(_,i)=>newBot(i));book=old?s.book:[];W=old?s.W:newWorld();oid=s?.oid||1;widen(bots,W);
 const away=old&&s.ts?clamp(Math.floor((Date.now()-s.ts)/60000),0,MAXAWAY):0,g0=P.g,t0=W.trades;
 for(let i=0;i<(old?away:30);i++)awayMinute(i);if(away>2)rested(away);// mundo novo: aquece o mercado por 30 min
 dead=0;ev=null;evT=0;cd=[0,0,0,0];place0='';reset();placeBots();discover();
 if(P.cls==null)classes();else if(away>2)say(`Em ${away} min fora, o mercado fechou ${nf(W.trades-t0)} negócios${P.g>g0?` e suas ofertas renderam ${nf(P.g-g0)} moedas`:''}`,6000);else say('Bem-vindo de volta',3000)}
let last=0,ht=0,hid=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();onSave()}else if(hid){const m=clamp(Math.floor((Date.now()-hid)/60000),0,MAXAWAY);for(let i=0;i<m;i++)awayMinute(i);if(m>2)rested(m);hid=0;last=0}});
addEventListener('pagehide',()=>onSave());
function loop(t){const dt=Math.min(50,t-last||16);last=t;real=t;if(hold&&!paused&&!dead&&!chase&&t>holdT){holdT=t+220;const[x,y]=spotOf(hold);if(walk(x,y)&&(x!=P.x||y!=P.y)){path=route(x,y);goal={x,y}}}tick(dt);draw();if(t-ht>90){ht=t;hud()}requestAnimationFrame(loop)}
function start(d){let s=null;try{s=JSON.parse(localStorage.getItem(SAVE));if(!s){const o=JSON.parse(localStorage.getItem(OLD));if(o?.P)s=convert(o)}}catch{}if(d?.P)s={...(s||{}),P:d.P};size();boot(s);hud();new ResizeObserver(size).observe(cv);requestAnimationFrame(loop)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>{onSave();return{P:pick(P,PK)}});hot?.ready?hot.ready(start):start(hot?.data);
if('serviceWorker'in navigator&&location.protocol=='https:'&&self==self.top)navigator.serviceWorker.register('sw.js').catch(()=>{});
