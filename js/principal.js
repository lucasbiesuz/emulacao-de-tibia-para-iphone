'use strict';
const SAVE='mare-funda-v1',MAXAWAY=480;// minutos de mundo simulados, no máximo, ao voltar
// ---------- Controles ----------
const J=$('joy'),jm=e=>{const r=J.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y),k=d>46?46/d:1;joy={x:x*k,y:y*k,id:e.pointerId};$('nub').style.transform=`translate(${joy.x}px,${joy.y}px)`};
J.onpointerdown=e=>{e.preventDefault();J.setPointerCapture(e.pointerId);jm(e)};J.onpointermove=e=>{if(joy&&joy.id==e.pointerId)jm(e)};J.onpointerup=J.onpointercancel=()=>{joy=null;$('nub').style.transform=''};
for(let i=0;i<4;i++){$('a'+i).onpointerdown=e=>{e.preventDefault();use(i)};$('a'+i).onclick=e=>{if(e.detail==0)use(i)}}
cv.onpointerdown=e=>{if(dead||paused)return;const cx=ex(P)*T+T/2-VW/2,cy=ey(P)*T+T/2-VH*.46,x=Math.floor((e.clientX+cx)/T),y=Math.floor((e.clientY+cy)/T);
 const m=mobAt(x,y)||mobAt(x,y+1)||mobs.find(m=>!m.dead&&Math.hypot(m.x-x,m.y-y)<1.1);if(m){target=m;chase=true;path=[];goal=null;return}
 chase=false;const n=NPC.find(n=>n.x==x&&(n.y==y||n.y==y+1));if(n){if(near(n,P)<=1)return onTalk(n.id);const w=D4.map(([a,b])=>[n.x+a,n.y+b]).filter(p=>walk(...p)).map(p=>[p,route(...p)]).filter(q=>q[1].length).sort((a,b)=>a[1].length-b[1].length)[0];if(w){goal={x:w[0][0],y:w[0][1],npc:n};path=w[1]}return}
 if(walk(x,y)){path=route(x,y);goal={x,y}}};
const KM={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'},kk=e=>KM[e.key.toLowerCase()]||e.key.toLowerCase();
addEventListener('keydown',e=>{const k=kk(e);if(k=='escape'&&paused)return hide();if(paused)return;if('wasd'.includes(k)){keys[k]=1;e.preventDefault()}const i='1234'.indexOf(k);if(i>=0)use(i)});
addEventListener('keyup',e=>{keys[kk(e)]=0});addEventListener('blur',()=>keys={});
// ---------- Salvar e carregar ----------
const pick=(o,ks)=>Object.fromEntries(ks.map(k=>[k,o[k]]));
const PK=Object.keys(fresh()),BK=['id','n','lv','xp','g','w','a','tea','hp','inv','sold','bel','am','hat','sk'];
const pack=()=>({v:1,ts:Date.now(),P:pick(P,PK),bots:bots.map(b=>{const o=pick(b,BK);o.bel=o.bel.map(v=>+v.toFixed(2));o.xp=Math.round(o.xp);o.hp=Math.round(o.hp);return o}),book,W,oid});
onSave=()=>{try{localStorage.setItem(SAVE,JSON.stringify(pack()))}catch{}};
function boot(s){P={...fresh(),...(s?.P||{})};if(!walk(P.x,P.y))[P.x,P.y]=HOME;still(P);
 bots=s?.bots?.length?s.bots:Array.from({length:NBOTS},(_,i)=>newBot(i));book=s?.book||[];W=s?.W||newWorld();oid=s?.oid||1;
 const away=s?.ts?clamp(Math.floor((Date.now()-s.ts)/60000),0,MAXAWAY):0,g0=P.g,t0=W.trades;
 if(!s)for(let i=0;i<30;i++)awayMinute(i);// aquece o mercado de um mundo novo
 for(let i=0;i<away;i++)awayMinute(i);
 target=null;chase=false;path=[];goal=null;dead=0;fx=[];spawn();placeBots();zone=Math.max(0,zoneOf(P.x,P.y));field=flood(P.x,P.y,9);
 if(away>2)say(`Em ${away} min fora, o mercado fechou ${nf(W.trades-t0)} negócios${P.g>g0?` e suas ofertas renderam ${nf(P.g-g0)} moedas`:''}`,6000);else say(P.on||P.q?'Bem-vindo de volta':'Toque em Nilce para começar',5000)}
let last=0,ht=0,hid=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();onSave()}else if(hid){const m=clamp(Math.floor((Date.now()-hid)/60000),0,MAXAWAY);for(let i=0;i<m;i++)awayMinute(i);hid=0;last=0}});
addEventListener('pagehide',()=>onSave());
function loop(t){const dt=Math.min(50,t-last||16);last=t;real=t;tick(dt);draw();if(t-ht>90){ht=t;hud()}requestAnimationFrame(loop)}
function start(d){let s=null;try{s=JSON.parse(localStorage.getItem(SAVE))}catch{}if(d?.P)s={...(s||{}),P:d.P};size();boot(s);hud();new ResizeObserver(size).observe(cv);requestAnimationFrame(loop)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>{onSave();return{P:pick(P,PK)}});hot?.ready?hot.ready(start):start(hot?.data);
if('serviceWorker'in navigator&&location.protocol=='https:'&&self==self.top)navigator.serviceWorker.register('sw.js').catch(()=>{});
