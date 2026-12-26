// Roda o mundo sem tela. Uma parte: node test/simulacao.js mapa|classes|economia. Sem argumento, roda as 3 em paralelo.
if(!process.argv[2]){const{spawn}=require('child_process');for(const a of['mapa','classes','economia'])spawn(process.execPath,[__filename,a],{stdio:'inherit'}).on('exit',c=>{if(c)process.exitCode=1})}else{
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=['dados','mapa','economia','mundo'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInNewContext(src+`
const T0=Date.now();P={...fresh(),cls:0};still(P);bots=Array.from({length:NBOTS},(_,i)=>newBot(i));W=newWorld();
const av=k=>bots.reduce((s,b)=>s+b[k],0)/bots.length,row=t=>log(t.padEnd(12),'nível',av('lv').toFixed(1),'| arma',av('w').toFixed(1),'| moedas',money(),'| negócios',W.trades,'| ofertas',book.length,'| preços',W.last.join(' '));
const ok=()=>{for(const b of[P,...bots])assert(b.g>=0&&Number.isInteger(b.g)&&b.inv.every(n=>n>=0&&Number.isInteger(n)),'conta inválida');assert(book.every(o=>o.q>0&&o.p>0))};
assert.equal(new Set(bots.map(b=>b.n)).size,200);
if(part=='mapa'){
// mapa: tudo do continente se alcança a pé a partir da capital
[...CITIES.map((c,i)=>'c'+i),...REGIONS.map((r,i)=>'r'+i)].forEach(id=>{const p=pt(id);assert(walk(p.x,p.y),id+' bloqueado');assert(flow('c0')[gi(p.x,p.y)]<65535,id+' isolado')});
PAGES.forEach((p,i)=>{assert.equal(ob(p.x,p.y),'ruin');assert(walk(p.x,p.y+1)&&walk(p.x+1,p.y+1),'página '+i+' cercada');if(i<10){assert.equal(regAt(p.x,p.y),REGIONS[i]);assert(flow('c0')[gi(p.x,p.y+1)]<65535,'página '+i+' isolada')}else assert(flood([-15,188,-10,-188][i-10],[-188,30,188,0][i-10],100).at(p.x,p.y+1)!==undefined,'página '+i+' isolada')});
let land=0,cut=0;for(let y=-150;y<150;y++)for(let x=-150;x<150;x++)if(Math.hypot(x,y)<110&&walk(x,y)){land++;if(!reachable(x,y))cut++}log('continente:',land,'casas,',(cut/land*100).toFixed(1)+'% isoladas, em',Date.now()-T0,'ms');
for(const[x,y]of[[-15,-188],[188,30],[-10,188],[-188,0]]){assert(walk(x,y));let f=flood(x,y,120);assert(f.size>4000,'saída fechada');assert(regAt(x,y).out)}
for(const x of[1000,9000,31000])log('a',x,'casas:',regAt(x,300).n,'nível',regAt(x,300).lv.join('-'));
// conservação: um negócio não cria moedas nem material, só tira a taxa
P.g=1000;P.inv[0]=50;bots[0].g=1000;const m0=money(),c0=P.inv[0]+bots[0].inv[0];
place(-1,0,'s',10,7);assert.equal(place(0,0,'b',10,9),10);assert.equal(P.inv[0]+bots[0].inv[0],c0);assert.equal(money(),m0-W.tax);assert.equal(W.last[0],7);
place(-1,0,'b',5,3);cancel(book.find(o=>o.w<0));assert.equal(money(),m0-W.tax);ok();
}
// as 4 classes jogando sozinhas e em grupo, com equipamento comum ao nível
function trial(cls,r,lv,gear,party){const R=REGIONS[r];P={...fresh(),cls,lv,w:gear,a:gear,tea:4,x:R.x,y:R.y};P.hp=mhp(P);P.mp=mmp(P);still(P);dead=0;cd=[0,0,0,0];placeBots();reset();if(party)for(const c of[0,1,2,3].filter(c=>c!=cls).slice(0,3)){const b=invite(c);b.lv=lv;b.w=b.a=gear;b.hp=mhp(b);b.tea=2}
 const t0=now;P.kills=0;while(P.kills<20&&now-t0<4e5){if(dead){tick(50);if(!dead){P.x=R.x;P.y=R.y;still(P);reset()}continue}
  if(P.hp<mhp(P)*.4){if(P.cls==3)use(1);use(3)}if(!target){const l=seen(20).filter(m=>!m.m.boss&&!m.foe);const m=l[0];if(m){target=m;chase=true}}if(target&&near(target,P)<=cl(P).rg){if(P.cls!=3)use(1);use(2)}
  if(!target){const s=any(D4);if(P.t>=1)tryStep(P.x+s[0],P.y+s[1])}tick(50);if(target&&near(target,P)>9)target=null}
 return{s:Math.round((now-t0)/1000),k:P.kills,d:P.deaths}}
if(part=='classes')for(const[r,lv,g]of[[0,1,0],[3,11,2],[8,31,5]])for(const pt of[0,1])log((REGIONS[r].n+(pt?' em grupo':' sozinho')).padEnd(34),CLS.map((c,i)=>{const t=trial(i,r,lv,g,pt);assert(t.k>=20,c.n+' não consegue caçar em '+REGIONS[r].n);return c.n+' '+t.s+' s, '+t.d+' quedas'}).join(' | '));
if(part=='economia'){P={...fresh(),cls:0};still(P);W=newWorld();book=[];bots=Array.from({length:NBOTS},(_,i)=>newBot(i));dead=0;row('início');for(let i=0;i<30;i++)awayMinute(i);ok();row('30 min fora');
placeBots();reset();let kills=0;const f0=botGain;botGain=(b,m)=>{kills++;return f0(b,m)};const a=Date.now();for(let j=0;j<12000;j++)tick(50);ok();row('10 min vivo');
log('abates por bot por minuto:',(kills/2000).toFixed(2),'| custo por tick:',((Date.now()-a)/12000).toFixed(3),'ms | criaturas ativas',mobs.length);
P.lv=30;paused=true;for(let j=0;j<36000;j++)tick(200);const idos={};botGain=(b,m)=>{idos[b.id]=1;return f0(b,m)};for(let j=0;j<18000;j++)tick(200);const ocioso=NBOTS-Object.keys(idos).length;log('após 2 h, bots sem caçar por 1 h:',ocioso);assert(ocioso<25,'bots parados');
{const S=P;P={...fresh(),cls:0};for(let i=0;i<400;i++){P.lv=1+i%60;const a=askOf(i),p=askPay(a);assert(ASKS[a.k]&&REGIONS[a.r].lv[0]<=P.lv+1&&a.q>=40&&a.q<=70&&p.g>0&&p.xp>0&&p.n>0,'pedido inválido')}P.lv=5;askTake();assert(!askDone());P.pe.n=P.pe.q;assert(track().done);const g=P.g;askEnd();assert(P.pd==1&&!P.pe&&P.g>g);P=S}
// Mancha de tinta, bestiário, relíquias, obras e descanso
{const S=P;P={...fresh(),cls:0,lv:12};P.hp=mhp(P);paused=false;inkStart();assert(ev&&REGIONS[ev.r].lv[0]<=13);P.x=ev.x;P.y=ev.y;still(P);reset();for(let w=0;w<3;w++){inkTick();const l=inks();assert(l.length==WAVE[w],'onda '+w+': '+l.length);assert(l.every(m=>walk(m.x,m.y)&&mobAt(m.x,m.y)==m));if(w==1){reset();assert(ev.left==WAVE[1]);inkTick()}for(const m of inks())hitMob(m,1e6)}
 assert(!ev&&P.ev==1&&!inks().length,'mancha não fechou');P.bk.orc=500;assert(bst('orc')==2);const h=mhp(P);relic('gigante');assert(rel('gigante')&&mhp(P)>h);relic('orc');relic('elfo');assert(P.eq.length==2&&P.rl.length==3);
 const w=works()[0],l=w.l;P.inv[w.g]=w.q+5;const n=give(P,0,1e9);assert(works()[0].l==l+1&&P.inv[w.g]>=5&&n>0);rested(9999);assert(Math.abs(P.rest-need(P.lv)*.2)<1);const r=P.rest;hitMob(mobs.find(m=>!m.dead),1e6);assert(P.rest<r);P=S;evT=0;paused=true;reset()}
// Expansão: progresso antigo ganha espaço para os materiais novos, peças, poções, estilos e criatura no caminho
{const S=P;for(const e of[P,...bots])for(const k of['inv','sold','bel'])if(e[k])e[k].length=9;W.last.length=9;W.hist.length=9;for(const b of bots)delete b.hd;widen(bots,W);assert(bots.every(b=>b.inv.length==GOODS.length&&b.hd===0)&&W.last.length==GOODS.length);
 P={...fresh(),cls:0,lv:20,g:1e7,inv:GOODS.map(()=>5000)};still(P);paused=false;for(let i=0;i<14;i++)for(const k of SLOTS){const v=[mhp(P),defOf(P),atkOf(P)].reduce((a,b)=>a+b);assert(upgrade(P,k)!==false&&gearName(P,k),'melhoria '+k);assert([mhp(P),defOf(P),atkOf(P)].reduce((a,b)=>a+b)>=v)}
 for(const k in BREW){assert(brew(P,k)&&P.po[k]==1,'poção '+k);P.hp=1;P.mp=0;assert(drink(k)&&!P.po[k],'usar '+k)}assert(Object.keys(P.bf).length==2,'uma comida e um elixir');for(const c of[0,1,2,3])for(const s of[1,2]){P.cls=c;P.ws=0;const w=gearName(P,'w');assert(restyle(P,s)&&gearName(P,'w')!=w)}
 for(const k in MOB){assert(ASKS[k]&&RELIC[k]&&MOB[k].m<GOODS.length&&REGIONS.some(r=>r.mobs.includes(k)),'criatura incompleta '+k)}assert(GOODS.every((_,g)=>Object.values(MOB).some(m=>m.m==g)),'material sem origem');
 P={...fresh(),cls:0,lv:10};{const d=defOf(P);for(let i=0;i<400;i++)train('guarda');assert(P.pr.guarda[0]>=3&&defOf(P)>d&&periPct('guarda')==P.pr.guarda[0],'perícia');P.pr.guarda[0]=100;assert(periPct('guarda')==40)}
 P={...fresh(),cls:1,lv:10};P.hp=mhp(P);P.mp=100;hurtMe(100);assert(P.mp<100&&P.hp>mhp(P)-100,'escudo de mana');
 P={...fresh(),cls:0,lv:9,x:0,y:45};while(!D4.every(([a,b])=>walk(P.x+a,P.y+b)&&walk(P.x+2*a,P.y+2*b)))P.y++;P.hp=mhp(P);still(P);reset();mobs=[];occ.clear();const bl={k:'lobo',m:mk('lobo',2),x:P.x+1,y:P.y,hx:P.x+1,hy:P.y,dead:0,mv:1e15,ac:1e15,angry:0};still(bl);mobs.push(bl);occ.set(key(bl.x,bl.y),bl);goal={x:P.x+2,y:P.y};path=[[P.x+1,P.y],[P.x+2,P.y]];const gx=P.x+2;for(let i=0;i<60;i++)tick(50);assert(P.x==gx||target==bl||bl.dead,'criatura no caminho prende');
 P=S;P.bf={};paused=true;reset()}
P.lv=4;P.home=[96,31];assert.deepEqual([...wakeAt()],[4,1]);P.lv=20;assert.equal(wakeAt()[0],96);
for(const lv of[5,15,25,35]){P.lv=lv;const n0=W.trades,t=Date.now();for(let i=0;i<480;i++)awayMinute(i);ok();row('+8 h, nv '+lv);assert(W.trades-n0>1000,'mercado parou')}}
`,{part:process.argv[2],log:console.log,assert,Date,Math,console});
console.log(process.argv[2]+': tudo certo')}
