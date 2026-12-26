'use strict';
// Simulação em tempo real: pessoa, bots e criaturas dividem o mesmo mapa e as mesmas regras de combate.
const fresh=()=>({x:HOME[0],y:HOME[1],lv:1,xp:0,g:20,w:0,a:0,tea:3,hp:75,mp:36,q:0,qn:0,on:false,kills:0,deaths:0,inv:[0,0,0,0,0,0]});
let mobs=[],fx=[],target=null,chase=false,path=[],goal=null,now=0,field=new Map(),cd=[0,0,0,0],hurt=-9999,joy=null,keys={},zone=0,dead=0,paused=false;
let say=()=>{},onTalk=()=>{},onSave=()=>{};
const still=e=>Object.assign(e,{ox:e.x,oy:e.y,t:1,dur:1,f:1});
const near=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const pop=(e,t,col)=>{if(near(e,P)<12)fx.push({x:e.x,y:e.y,s:t,col,b:now,d:900})};
function spawn(){mobs=[];let s=7;for(const k in MOB){const m=MOB[k],z=ZONES[m.z],spots=[...reach.keys()].map(i=>[i%N,i/N|0]).filter(([x,y])=>Math.hypot(x-z.x,y-z.y)<z.r-.5&&at(x,y)==z.g&&!mobs.some(o=>o.x==x&&o.y==y));
 for(let i=0;i<m.q;i++){const p=k=='polvo'?[50,13]:spots.splice(h2(i,s++)*spots.length|0,1)[0];if(p)mobs.push(still({k,m,x:p[0],y:p[1],hx:p[0],hy:p[1],hp:m.hp,mv:0,ac:0,dead:0,dp:0,foe:null}))}}}
function placeBots(){const cells=[...reach.keys()];for(const b of bots){const z=Math.random()<.35?0:pickZone(b),l=cells.filter(i=>Math.hypot(i%N-ZONES[z].x,(i/N|0)-ZONES[z].y)<ZONES[z].r*.8),i=l[Math.random()*l.length|0];
 Object.assign(b,{x:i%N,y:i/N|0,st:z?'hunt':'town',z,until:now+rnd(3000,25000),nx:now+rnd(0,900),ac:0,tg:null,dead:0,say:null});still(b)}}
const mobAt=(x,y)=>mobs.find(m=>!m.dead&&m.x==x&&m.y==y);
function step(e,x,y,dur){if(x!=e.x)e.f=Math.sign(x-e.x);e.ox=e.x;e.oy=e.y;e.x=x;e.y=y;e.t=0;e.dur=dur}
const roll=(a,mul,d)=>Math.max(1,Math.round(a*mul*rnd(.75,1.25)-d*.5));
// ---------- Pessoa ----------
function hitMob(m,mul=1){const d=roll(atkOf(P),mul,m.m.def);m.hp-=d;m.dp+=d;m.hit=now;m.angry=now;m.foe=null;pop(m,d,'#fff0dc');if(m.hp<=0)fall(m)}
// Quem causou 35% do dano ou mais tem prioridade no saque; senão fica com o bot.
function fall(m,bot){m.dead=now;if(target==m)target=null;if(bot&&m.dp<m.m.hp*.35){if(botGain(bot,m.m))levelUp(bot);return}
 const g=Math.round(rnd(...m.m.g));P.g+=g;P.kills++;pop(m,'+'+g,'#ffd23f');
 const q=QUEST[P.q];if(q&&P.on&&q.k==m.k&&P.qn<q.q&&++P.qn==q.q)say('Missão pronta! Volte até Nilce, na vila.',4000);
 if(Math.random()<m.m.drop){const n=m.k=='polvo'?12:1;P.inv[m.m.m]+=n;say('+'+n+' '+GOODS[m.m.m].n,1400)}gain(m.m.xp)}
function levelUp(b){if(near(b,P)<12)fx.push({ring:1,x:b.x,y:b.y,b:now,d:800,col:'#4fd0d8'});b.say='Nível '+b.lv+'!';b.sayT=now+2500}
function gain(x){P.xp+=x;while(P.xp>=need(P.lv)){P.xp-=need(P.lv);P.lv++;P.hp=mhp(P);P.mp=mmp(P);fx.push({ring:1,x:P.x,y:P.y,b:now,d:800,col:'#ffd23f'});say('Nível '+P.lv+(P.lv==3?'! Você aprendeu Onda':'!'),3000)}}
function hitMe(m){if(dead)return;const d=Math.max(1,Math.round(m.m.atk*rnd(.7,1.15)-defOf(P)));P.hp-=d;P.hit=hurt=now;pop(P,d,'#ff8d80');
 if(m.m.rg>1&&near(m,P)>1)fx.push({shot:1,x:m.x,y:m.y,x2:P.x,y2:P.y,b:now,d:180,col:'#b8f5e8'});
 if(P.hp<=0){P.hp=0;dead=now;P.deaths++;const l=Math.round(P.g*.1);P.g-=l;W.sunk+=l;target=null;path=[];chase=false;goal=null;say('A maré te levou. Você perdeu '+l+' moedas.',3500)}}
const seen=r=>mobs.filter(m=>!m.dead&&near(m,P)<=r).sort((a,b)=>near(a,P)-near(b,P));
function use(i){if(paused||dead||now<cd[i])return;
 if(i==0){const l=seen(6);if(!l.length)return say('Nenhuma criatura por perto');target=l[(l.indexOf(target)+1)%l.length];chase=true;goal=null;path=[];cd[0]=now+200}
 if(i==1){const m=target&&near(target,P)<=5?target:seen(5)[0];if(!m)return say('Fisgada alcança 5 casas');if(P.mp<8)return say('Falta fôlego');P.mp-=8;cd[1]=now+2000;target=m;fx.push({shot:1,x:P.x,y:P.y,x2:m.x,y2:m.y,b:now,d:200,col:'#ffd23f'});hitMob(m,1.6)}
 if(i==2){if(P.lv<3)return say('Onda abre no nível 3');if(P.mp<18)return say('Falta fôlego');P.mp-=18;cd[2]=now+6000;fx.push({ring:1,x:P.x,y:P.y,b:now,d:600,col:'#8ff0e6'});seen(2).forEach(m=>hitMob(m,1.4))}
 if(i==3){if(!P.tea)return say('Sem chá. Bento vende na vila.');if(P.hp>=mhp(P))return say('Sua vida está cheia');P.tea--;cd[3]=now+1500;const v=Math.round(mhp(P)*.45);P.hp=Math.min(mhp(P),P.hp+v);pop(P,'+'+v,'#8ff0a0')}}
function route(x,y,adj){const f=flood(x,y,60),out=[];let cx=P.x,cy=P.y,v=f.get(cy*N+cx);if(v===undefined)return[];while(v>(adj?1:0)){const n=D4.map(([a,b])=>[cx+a,cy+b]).find(([a,b])=>f.get(b*N+a)===v-1);if(!n)break;[cx,cy]=n;v--;out.push(n)}return out}
function tryStep(x,y){if(!walk(x,y)||mobAt(x,y))return false;step(P,x,y,Math.max(150,215-P.lv*3));field=flood(x,y,9);const z=zoneOf(x,y);if(z>=0&&z!=zone){zone=z;say(ZONES[z].n)}return true}
function dir(){let a=0,b=0;if(joy&&Math.hypot(joy.x,joy.y)>14){a=joy.x;b=joy.y}else{a=(keys.d||0)-(keys.a||0);b=(keys.s||0)-(keys.w||0)}
 if(!a&&!b)return null;const h=[Math.sign(a),0],v=[0,Math.sign(b)];return Math.abs(a)>=Math.abs(b)?(Math.abs(b)>Math.abs(a)*.4?[h,v]:[h]):(Math.abs(a)>Math.abs(b)*.4?[v,h]:[v])}
// ---------- Bots ----------
// Eles não disputam criatura a menos de 4 casas da pessoa, para nunca faltar caça.
function follow(b,z){const f=FLOW[z],v=f.get(b.y*N+b.x)??9999,o=D4.filter(([a,c])=>(f.get((b.y+c)*N+b.x+a)??9999)<v&&!mobAt(b.x+a,b.y+c));
 const s=o.length?o[Math.random()*o.length|0]:D4[Math.random()*4|0];if(walk(b.x+s[0],b.y+s[1])&&!mobAt(b.x+s[0],b.y+s[1]))step(b,b.x+s[0],b.y+s[1],250);return v}
function goHome(b){b.st='back';if(b.tg&&b.tg.foe==b)b.tg.foe=null;b.tg=null}
function botAct(b){
 if(b.dead){if(now>b.dead){b.dead=0;b.x=HOME[0]+(b.id%7)-3;b.y=HOME[1]+2;if(!walk(b.x,b.y))[b.x,b.y]=HOME;still(b);b.hp=mhp(b);b.st='town';b.until=now+8000;town(b)}else b.nx=b.dead;return}
 b.nx=now+rnd(270,340);
 if(b.st=='town'){b.nx=now+rnd(700,2600);if(b.hp<mhp(b))b.hp=Math.min(mhp(b),b.hp+mhp(b)*.15);
  if(now>b.until){town(b);b.z=pickZone(b);b.st='go';return}
  const s=D4[Math.random()*4|0];if(walk(b.x+s[0],b.y+s[1])&&Math.hypot(b.x+s[0]-HOME[0],b.y+s[1]-HOME[1])<9)step(b,b.x+s[0],b.y+s[1],300);return}
 if(b.hp<mhp(b)*.4){if(b.tea){b.tea--;b.hp=Math.min(mhp(b),b.hp+mhp(b)*.45);pop(b,'chá','#8ff0a0')}else if(b.st!='back')goHome(b)}
 if(b.st=='go'||b.st=='back'){const z=b.st=='go'?b.z:0;if(follow(b,z)<(z?3+b.id%12:2+b.id%7)){if(z){b.st='hunt';b.until=now+rnd(150000,330000)}else{b.st='town';town(b);b.until=now+rnd(9000,30000)}}return}
 if(now>b.until||b.inv.reduce((s,n)=>s+n,0)>=40)return goHome(b);
 let m=b.tg;if(m&&(m.dead||m.foe!=b||near(m,b)>9))m=b.tg=null;
 if(!m){let d=8;for(const o of mobs){if(o.dead||o.foe||o.dp||o==target||o.m.z!=b.z||near(o,P)<4&&!inTown(P.x,P.y))continue;const e=near(o,b);if(e<d){d=e;m=o}}if(m){b.tg=m;m.foe=b;b.tries=0}
  else{const s=D4[Math.random()*4|0],x=b.x+s[0],y=b.y+s[1];if(walk(x,y)&&!mobAt(x,y)&&Math.hypot(x-ZONES[b.z].x,y-ZONES[b.z].y)<ZONES[b.z].r)step(b,x,y,280);else if(Math.random()<.3)follow(b,b.z);return}}
 if(near(m,b)<=1){if(now<b.ac)return;b.ac=now+1000;b.f=Math.sign(m.x-b.x)||b.f;const d=roll(atkOf(b),1.15,m.m.def);m.hp-=d;m.hit=now;if(near(m,P)<12)fx.push({slash:1,x:m.x,y:m.y,b:now,d:200});if(m.hp<=0){fall(m,b);b.tg=null}return}
 const o=D4.filter(([a,c])=>walk(b.x+a,b.y+c)&&!mobAt(b.x+a,b.y+c)),g=o.filter(([a,c])=>Math.abs(b.x+a-m.x)+Math.abs(b.y+c-m.y)<Math.abs(b.x-m.x)+Math.abs(b.y-m.y)),l=g.length?g:o;
 if(++b.tries>24){m.foe=null;b.tg=null}if(l.length){const s=l[Math.random()*l.length|0];step(b,b.x+s[0],b.y+s[1],250)}}
function hitBot(m,b){const d=Math.max(1,Math.round(m.m.atk*rnd(.7,1.15)-defOf(b)));b.hp-=d;if(m.m.rg>1&&near(m,P)<12&&near(m,b)>1)fx.push({shot:1,x:m.x,y:m.y,x2:b.x,y2:b.y,b:now,d:180,col:'#b8f5e8'});
 if(b.hp<=0){const l=Math.round(b.g*.1);b.g-=l;W.sunk+=l;m.foe=null;b.tg=null;b.dead=now+5000}}
let chatT=0;
function chat(){const l=bots.filter(b=>!b.dead&&near(b,P)<6&&!(b.sayT>now));if(!l.length)return;const b=l[Math.random()*l.length|0],o=book.filter(o=>o.w==b.id);let t;
 if(o.length){const k=o[Math.random()*o.length|0];t=(k.s=='s'?'Vendo ':'Compro ')+k.q+' '+GOODS[k.g].n+' a '+k.p}
 else if(b.st=='back')t=b.hp<mhp(b)*.4?'Sem chá, voltando!':'Bolsa cheia, indo vender';else if(b.st=='go')t='Indo para '+ZONES[b.z].n;else{const u=nextUp(b,want(b));t='Juntando para '+u.n}
 b.say=t;b.sayT=now+3500}
// ---------- Relógio ----------
let regen=0,saveT=0,sampT=0;
function tick(dt){now+=dt;for(const e of[P,...mobs,...bots])if(e.t<1)e.t=Math.min(1,e.t+dt/e.dur);
 fx=fx.filter(f=>now-f.b<f.d);
 if(dead){if(now-dead>2200){dead=0;Object.assign(P,{x:HOME[0],y:HOME[1],hp:mhp(P),mp:mmp(P)});still(P);zone=0;field=flood(P.x,P.y,9);onSave()}}
 else if(!paused){if(target&&(target.dead||near(target,P)>9))target=null;
  if(P.t>=1){const d=dir();if(d){path=[];chase=false;goal=null;for(const[a,b]of d)if(tryStep(P.x+a,P.y+b))break}
   else if(target&&chase){if(near(target,P)>1){const r=route(target.x,target.y,true)[0];if(r)tryStep(...r)}}
   else if(path.length){if(tryStep(...path[0]))path.shift();else path=goal?route(goal.x,goal.y):[]}
   if(goal&&goal.npc&&near(goal.npc,P)<=1){const n=goal.npc;goal=null;path=[];onTalk(n.id)}}
  if(target&&near(target,P)<=1&&now>(P.ac||0)){P.ac=now+1000;P.f=Math.sign(target.x-P.x)||P.f;fx.push({slash:1,x:target.x,y:target.y,b:now,d:200});hitMob(target)}
  regen+=dt;if(regen>1000){regen=0;P.mp=Math.min(mmp(P),P.mp+1+P.lv*.3);if(now-hurt>5000||zone==0)P.hp=Math.min(mhp(P),P.hp+Math.ceil(mhp(P)*(zone==0?.08:.02)))}}
 for(const b of bots)if(now>b.nx&&b.t>=1)botAct(b);
 const safe=dead||paused||inTown(P.x,P.y);
 for(const m of mobs){if(m.dead){if(now-m.dead>(m.k=='polvo'?120000:22000)&&Math.max(Math.abs(m.hx-P.x),Math.abs(m.hy-P.y))>5&&!mobAt(m.hx,m.hy)){Object.assign(m,{dead:0,hp:m.m.hp,x:m.hx,y:m.hy,angry:0,dp:0,foe:null});still(m)}continue}
  if(m.foe){const b=m.foe;if(b.dead||b.tg!=m){m.foe=null}else{if(near(m,b)<=m.m.rg&&now>m.ac){m.ac=now+1500;m.f=Math.sign(b.x-m.x)||m.f;hitBot(m,b)}continue}}
  const d=near(m,P),far=Math.hypot(m.x-m.hx,m.y-m.hy)>12,on=!safe&&!far&&(d<=3||m.angry&&now-m.angry<8000&&d<=9);
  if(on&&d<=m.m.rg){if(now>m.ac&&m.t>=1){m.ac=now+(m.k=='polvo'?1300:1500);m.f=Math.sign(P.x-m.x)||m.f;hitMe(m)}continue}
  if(m.t<1||now<m.mv)continue;let bs=null;
  if(on){let v=field.get(m.y*N+m.x)??99;for(const[a,b]of D4){const w=field.get((m.y+b)*N+m.x+a);if(w!==undefined&&w<v&&w>0&&!mobAt(m.x+a,m.y+b)){v=w;bs=[m.x+a,m.y+b]}}m.mv=now+m.m.sp}
  else{m.mv=now+rnd(900,2800);if(!m.angry||now-m.angry>12000){m.hp=Math.min(m.m.hp,m.hp+m.m.hp*.1);if(m.hp>=m.m.hp)m.dp=0}
   const o=far?D4.slice().sort((a,b)=>Math.hypot(m.x+a[0]-m.hx,m.y+a[1]-m.hy)-Math.hypot(m.x+b[0]-m.hx,m.y+b[1]-m.hy))[0]:D4[Math.random()*4|0],x=m.x+o[0],y=m.y+o[1];if(far||Math.hypot(x-m.hx,y-m.hy)<4)bs=[x,y]}
  if(bs&&walk(...bs)&&!mobAt(...bs)&&!(bs[0]==P.x&&bs[1]==P.y)&&!inTown(...bs))step(m,...bs,Math.min(420,m.m.sp*.8))}
 if(now>chatT){chatT=now+2600;chat()}
 sampT+=dt;if(sampT>20000){sampT=0;sample()}
 saveT+=dt;if(saveT>10000){saveT=0;onSave()}}
