'use strict';
// Simulação em tempo real. Perto da pessoa os bots lutam de verdade; longe, andam pelo mapa e caçam por cálculo.
const fresh=()=>({x:0,y:0,cls:null,lv:1,xp:0,g:20,w:0,a:0,tea:3,hp:75,mp:36,q:0,qn:0,on:false,kills:0,deaths:0,inv:GOODS.map(()=>0),seen:[],ways:[],open:[],party:[],home:[0,0],far:0,pages:[],bosses:[],won:[],hard:false,nm:'',ti:-1,hat:0,sk:0,pd:0,pe:null,bk:{},rl:[],eq:[],ev:0,rest:0,ws:0,hd:0,bt:0,sl:0,po:{},bf:{},pr:{}});
let mobs=[],fx=[],target=null,chase=false,path=[],goal=null,field=new Map(),cd=[0,0,0,0],hurt=-9999,keys={},place0='',dead=0,paused=false;
let say=()=>{},onTalk=()=>{},onRead=()=>{},onSave=()=>{},sfx=()=>{};
const still=e=>Object.assign(e,{ox:e.x,oy:e.y,t:1,dur:1,f:e.f||1});
const near=(a,b)=>{let x=a.x-b.x,y=a.y-b.y;if(x<0)x=-x;if(y<0)y=-y;return x>y?x:y};
const pop=(e,t,col)=>{if(near(e,P)<12)fx.push({x:e.x,y:e.y,s:t,col,b:now,d:900})};
const ring=(e,col,r=2.6)=>{if(near(e,P)<14)fx.push({ring:1,x:e.x,y:e.y,r,b:now,d:650,col})},shot=(a,b,col)=>{if(near(a,P)<14)fx.push({shot:1,x:a.x,y:a.y,x2:b.x,y2:b.y,b:now,d:190,col})};
const SHOT=['#fff','#ff8b3d','#efe3c4','#ffe680'];
// ---------- Criaturas por blocos de 16 × 16 em volta da pessoa ----------
const AC=3,occ=new Map(),act=new Map();
const mobAt=(x,y)=>occ.get(key(x,y));
function lairs(cx,cy){const l=[],n=Math.round(4+h2(cx,cy,21)*4);for(let i=0;i<n;i++){const x=cx*16+(h2(cx,cy,30+i)*16|0),y=cy*16+(h2(cx,cy,60+i)*16|0),r=regAt(x,y);
  if(!walk(x,y)||!reachable(x,y)||CITIES.some(c=>Math.hypot(x-c.x,y-c.y)<15)||mobAt(x,y)||l.some(m=>m.x==x&&m.y==y))continue;
  const k=r.mobs[h2(x,y,22)*r.mobs.length|0],boss=r.out&&h2(cx,cy,23)<.06&&!i;l.push(alive(mk(k,r.lv[0]+Math.floor(h2(x,y,24)*(r.lv[1]-r.lv[0]+1)),boss),x,y))}
 PAGES.forEach((p,i)=>{const x=p.x+1,y=p.y+1;if(x>>4==cx&&y>>4==cy&&!mobAt(x,y)&&!l.some(m=>m.x==x&&m.y==y)){const r=regAt(x,y);l.push(Object.assign(alive(mk(r.mobs[r.mobs.length-1],r.lv[1]+2,p.b),x,y),{pg:i}))}});return l}
const born=(m,x,y)=>still({k:m.k,b:m,m:!m.boss&&Math.random()<.04?champ(m):m,x,y,hx:x,hy:y,hp:0,mv:0,ac:0,dead:0,dp:0,foe:null,foeT:0,angry:0,cold:0});
const alive=(...a)=>{const m=born(...a);m.hp=m.m.hp;return m};
function populate(){const cx=P.x>>4,cy=P.y>>4,want=new Set();for(let j=-AC;j<=AC;j++)for(let i=-AC;i<=AC;i++){const k=key(cx+i,cy+j);want.add(k);if(!act.has(k)){const l=lairs(cx+i,cy+j);act.set(k,l);for(const m of l){mobs.push(m);occ.set(key(m.x,m.y),m)}}}
 for(const[k,l]of act)if(!want.has(k)){for(const m of l){if(mobAt(m.x,m.y)==m)occ.delete(key(m.x,m.y));m.dead=m.dead||now;m.gone=1;if(target==m)target=null}act.delete(k)}
 mobs=mobs.filter(m=>!m.gone)}
function reset(){mobs=[];occ.clear();act.clear();target=null;chase=false;path=[];goal=null;fx=[];populate();field=flood(P.x,P.y,13)}
function step(e,x,y,dur){if(x!=e.x)e.f=Math.sign(x-e.x);if(e.m){if(mobAt(e.x,e.y)==e)occ.delete(key(e.x,e.y));occ.set(key(x,y),e)}e.ox=e.x;e.oy=e.y;e.x=x;e.y=y;e.t=0;e.dur=dur}
const free=(x,y)=>walk(x,y)&&!mobAt(x,y);
const roll=(a,mul,d)=>Math.max(1,Math.round(a*mul*rnd(.75,1.25)-d*.5));
// Um passo na direção de alvo, contornando o que der
function approach(e,t,dur){const o=D4.filter(([a,c])=>free(e.x+a,e.y+c)&&!(e.m&&e.x+a==P.x&&e.y+c==P.y)&&!(e.m&&inTown(e.x+a,e.y+c))),D=(x,y)=>Math.abs(x-t.x)+Math.abs(y-t.y),g=o.filter(([a,c])=>D(e.x+a,e.y+c)<D(e.x,e.y)),l=g.length?g:o;if(l.length){const s=any(l);step(e,e.x+s[0],e.y+s[1],dur)}}
// ---------- Grupo ----------
const team=()=>P.party.map(i=>bots[i]).filter(Boolean);
const inParty=b=>P.party.includes(b.id);
function invite(cls){if(P.party.length>=PARTY)return null;const b=bots.filter(b=>b.cls==cls&&!inParty(b)).sort((a,b)=>Math.abs(a.lv-P.lv)-Math.abs(b.lv-P.lv)||near(a,P)-near(b,P))[0];if(!b)return null;
 if(b.tg&&b.tg.foe==b)b.tg.foe=null;P.party.push(b.id);Object.assign(b,{st:'party',tg:null,dead:0,hp:mhp(b),nx:now});beside(b);b.say='Vamos juntos!';b.sayT=now+3000;return b}
function dismiss(id){P.party=P.party.filter(i=>i!=id);const b=bots[id];b.tg=null;if(gi(b.x,b.y)<0||flow('c0')[gi(b.x,b.y)]==65535){[b.x,b.y]=[CITIES[0].x,CITIES[0].y+2];still(b)}b.c=0;b.st='back'}
function beside(b){const l=D4.map(([a,c])=>[P.x+a*2,P.y+c*2]).concat(D4.map(([a,c])=>[P.x+a,P.y+c])).filter(p=>free(...p)&&field.has(key(...p)));[b.x,b.y]=l.length?any(l):[P.x,P.y];still(b)}
function heal(who,to,f){const v=Math.round(mhp(to)*f);to.hp=Math.min(mhp(to),to.hp+v);pop(to,'+'+v,'#8ff0a0');if(who!=to)shot(who,to,'#ffe680')}
// ---------- Dano ----------
function wound(m,d,b){m.hp-=d;m.dp+=d;m.hit=now;pop(m,d,b?'#cfe8ff':'#fff0dc');if(m.hp<=0)fall(m)}
function hitMob(m,mul=1){if(m.dead)return;m.angry=now;const f=m.foe;if(!(f&&inParty(f)&&f.cls==0&&P.cls!=0))m.foe=null;let k=mul*(1+.04*bst(m.k));if(rel('escorpiao')&&m.hp<m.m.hp*.3)k*=1.2;if(rel('urso')&&m.hp>=m.m.hp)k*=1.4;if(rel('aranha')&&Math.random()<.08)m.cold=now+2500;const c=(rel('lobo')?.06:0)+(rel('dragao')?.1:0);if(c&&Math.random()<c){k*=2;pop(m,'Dobrado!','#ffd23f')}
 const d=roll(atkOf(P),k,m.m.def);if(rel('demonio'))P.hp=Math.min(mhp(P),P.hp+d*.03);sfx('hit');wound(m,d)}
const strikeMob=hitMob;
const aoe=(x,y,r,fn)=>mobs.filter(m=>!m.dead&&Math.max(Math.abs(m.x-x),Math.abs(m.y-y))<=r).forEach(fn);
// Quem causou 35% do dano ou mais (pessoa e grupo) fica com o saque; senão é do bot.
function fall(m,bot){if(m.dead)return;m.dead=now;if(mobAt(m.x,m.y)==m)occ.delete(key(m.x,m.y));if(target==m)target=null;if(m.ink)inkFall(bot&&m.dp<m.m.hp*.35);if(bot&&m.dp<m.m.hp*.35){if(botGain(bot,m.m))levelUp(bot);return}
 const H=P.hard?1.3:1,g=Math.round(rnd(...m.m.g)*H*workGold()*(rel('goblin')?1.15:1)*(fed('to')?1.1:1));if(rel('planta')&&!dead)P.hp=Math.min(mhp(P),P.hp+mhp(P)*.03);if(m.m.tr=='estoura'&&near(m,P)<=1){ring(m,'#a6d64f',1.6);hurtMe(m.m.atk*.6-defOf(P)*.5)}P.g+=g;P.kills++;tally(m);if(m.pg!=null&&!P.bosses.includes(m.pg)){P.bosses.push(m.pg);say('Guardião vencido: '+m.m.n,4000)}pop(m,'+'+g,'#ffd23f');for(const b of team())if(botGain(b,m.m))levelUp(b);
 const q=questOf(P.q);if(P.on&&q.k==m.k&&m.m.lv>=(q.min||0)&&P.qn<q.q&&++P.qn==q.q)say('Missão pronta! Fale com o guia de qualquer cidade.',4000);
 const e=P.pe;if(e&&e.k==m.k&&e.n<e.q&&++e.n==e.q)say('Pedido atendido! Conte a um guia.',4000);
 if(Math.random()<m.m.drop*(rel('carnical')?1.12:1)){const n=m.m.boss?15:1;P.inv[m.m.m]+=n;say('+'+n+' '+GOODS[m.m.m].n,1400)}let x=Math.max(1,Math.round(m.m.xp*H*clamp(1-(P.lv-m.m.lv-6)*.08,.1,1)));if(P.rest>0){const r=Math.min(P.rest,x*.5);P.rest-=r;x+=Math.round(r)}gain(x)}// criatura fraca demais ensina pouco
// Bestiário e relíquias
function tally(m){const k=m.k,n=P.bk[k]=(P.bk[k]||0)+1;if(BEST.includes(n)){sfx('page');say(`Bestiário: ${n} vitórias sobre ${MOB[k].n}. Você fere mais 4%.`,4000)}
 if(m.m.ch){sfx('coin');say('Campeão vencido: '+m.m.n,3000)}if(!P.rl.includes(k)&&Math.random()<(m.m.boss?.03:m.m.ch?.003:.0001))relic(k)}
function relic(k){P.rl.push(k);if(P.eq.length<2)P.eq.push(k);sfx('relic');ring(P,'#ffd23f',5);say('Relíquia encontrada: '+RELIC[k][0]+'!',5000)}
// Descanso: o tempo com o jogo fechado vira um bônus de 50% nas próximas vitórias (enche em 8 h, até 20% do nível)
function rested(min){const c=need(P.lv)*.2;P.rest=Math.max(P.rest,Math.min(c,P.rest+c*min/480))}
function levelUp(b){ring(b,'#4fd0d8');b.say='Nível '+b.lv+'!';b.sayT=now+2500}
function gain(x){P.xp+=x;while(P.xp>=need(P.lv)){P.xp-=need(P.lv);P.lv++;P.hp=mhp(P);P.mp=mmp(P);ring(P,'#ffd23f');sfx('level');say('Nível '+P.lv+(P.lv==3?'! Você aprendeu '+cl(P).b.n:'!'),3000)}}
let hardT=0;// na Provação, a experiência só é cobrada uma vez a cada 10 minutos
// Sem grupo você recebe 25% menos dano: jogar só continua mais difícil, mas não é castigo.
const SOLO=.65;
function train(k){const p=P.pr[k]||=[0,0];if(++p[1]>=periNeed(k,p[0])){p[0]++;p[1]=0;pop(P,PERI[k].n+' '+p[0],'#ffd23f');sfx('page')}}
// Escudo de mana: 45% do dano no Mago sai da mana, 1 ponto a cada 2 de dano, enquanto houver
function soak(d){if(P.cls!=1)return d;const s=Math.min(Math.floor(d*.45),Math.floor(P.mp)*2);if(s<=0)return d;P.mp=Math.max(0,P.mp-s/2);return d-s}
function hurtMe(d){d=soak(Math.max(1,Math.round(d)));if(dead)return;P.hp-=d;P.hit=hurt=now;pop(P,d,'#ff8d80');if(P.hp<=0)downed()}
let burn=null,rootT=0;// veneno ou fogo ativo; até quando os pés ficam presos
function trait(m,d){const t=m.m.tr;if((t=='veneno'&&!rel('vespa')||t=='fogo')&&!fed('an'))burn={e:now+4000,d:Math.max(1,d*.15),c:t};
 if(t=='prende'&&now>rootT+4000&&Math.random()<.35){rootT=now+1300;path=[];pop(P,'Preso!','#a6d64f')}if(t=='dreno')P.mp=Math.max(0,P.mp-mmp(P)*.07);
 if(t=='empurra'&&Math.random()<.3){const a=Math.sign(P.x-m.x),b=Math.sign(P.y-m.y),s=[[a,0],[0,b]].find(([a,b])=>(a||b)&&free(P.x+a,P.y+b)&&!ob(P.x+a,P.y+b));if(s){step(P,P.x+s[0],P.y+s[1],140);field=flood(P.x,P.y,13);populate();path=[]}}}
function hitMe(m){if(dead)return;train('guarda');if(Math.random()<partVal('bt',P.bt)/100)return pop(P,'Escapou','#cfe8ff');if(rel('espectro')&&Math.random()<.07)return pop(P,'Escapou','#cfe8ff');const d=soak(Math.max(1,Math.round((m.m.atk*rnd(.7,1.15)*(P.hard?1.4:1)*(m.m.tr=='furia'&&m.hp<m.m.hp*.4?1.4:1)-defOf(P))*(P.party.length?1:SOLO)*(rel('ente')?.95:1)*(rel('javali')&&P.hp<mhp(P)*.3?.85:1))));if(m.m.ch?.vamp)m.hp=Math.min(m.m.hp,m.hp+d*m.m.ch.vamp);if(rel('alvo')&&Math.random()<.15)m.cold=now+3000;sfx('hurt');P.hp-=d;P.hit=hurt=now;pop(P,d,'#ff8d80');if(m.m.rg>1&&near(m,P)>1)shot(m,P,'#ff9c6b');
 if(P.hp<=0)downed();else if(m.m.tr)trait(m,d);
 if(rel('serpente')&&!m.dead)wound(m,Math.ceil(d*.25))}
function downed(){P.hp=0;dead=now;burn=null;P.deaths++;const l=Math.round(P.g*(P.hard?.2:.1));P.g-=l;W.sunk+=l;if(P.hard&&now>hardT){hardT=now+6e5;P.xp=Math.max(0,P.xp-Math.round(need(P.lv)*.05))}target=null;path=[];chase=false;goal=null;sfx('fall');say('Você caiu e perdeu '+l+' moedas.',3500)}
// ---------- Habilidades ----------
function drink(k){const b=BREW[k];if(dead||!P.po[k]||!b)return false;if(b.h&&P.hp>=mhp(P)||b.m&&P.mp>=mmp(P))return false;P.po[k]--;if(b.h)heal(P,P,b.h*(rel('harpia')?1.2:1));if(b.m)P.mp=Math.min(mmp(P),P.mp+mmp(P)*b.m);
 if(b.t){for(const o in P.bf)if(BREW[o].k==b.k)delete P.bf[o];P.bf[k]=b.t*60e3}P.hp=Math.min(P.hp,mhp(P));sfx('page');return true}
const costOf=s=>Math.round(s.c*(rel('fatuo')?.88:1));
const seen=r=>mobs.filter(m=>!m.dead&&near(m,P)<=r).sort((a,b)=>near(a,P)-near(b,P));
function use(i){if(paused||dead||now<cd[i])return;const K=cl(P);
 if(i==0){const l=seen(7);if(!l.length)return say('Nenhuma criatura por perto');target=l[(l.indexOf(target)+1)%l.length];chase=true;goal=null;path=[];cd[0]=now+200;return}
 if(i==3){const big=!P.tea&&P.po.vg;if(!P.tea&&!big)return say('Sem poção. Compre na loja de uma cidade.');if(P.hp>=mhp(P))return say('Sua vida está cheia');if(big)P.po.vg--;else P.tea--;cd[3]=now+1500;return heal(P,P,(big?.8:.45)*(rel('harpia')?1.2:1))}
 const s=i==1?K.a:K.b,sk=(rel('elfo')?1.1:1)*peri('magia'),hitMob=(m,f=1)=>strikeMob(m,f*sk);if(i==2&&P.lv<3)return say(s.n+' abre no nível 3');if(P.mp<costOf(s))return say('Falta mana');
 const m=target&&near(target,P)<=6?target:seen(6)[0],aim=(P.cls==1&&i==1)||P.cls==2;if(aim&&!m)return say('Nenhum alvo a 6 casas');
 if(aim){target=m;shot(P,m,SHOT[P.cls])}
 if(P.cls==0){if(i==1){ring(P,'#fff',1.6);aoe(P.x,P.y,1,m=>hitMob(m,1.5))}else{ring(P,'#ff5a4d',6);P.buff=now+6000;aoe(P.x,P.y,6,m=>{m.foe=null;m.angry=now})}}
 if(P.cls==1){if(i==1){ring(m,'#ff8b3d',1.6);const{x,y}=m;hitMob(m,1.6);aoe(x,y,1,o=>o!=m&&hitMob(o,.9))}else{ring(P,'#9fe4ff',4);aoe(P.x,P.y,4,o=>{o.cold=now+3000;hitMob(o,1.3)})}}
 if(P.cls==2){if(i==1)hitMob(m,2);else{const{x,y}=m;ring(m,'#efe3c4',2.6);aoe(x,y,2,o=>hitMob(o,1.35))}}
 if(P.cls==3){const al=[P,...bots.filter(b=>!b.dead&&near(b,P)<=6)];if(i==1){const t=al.sort((a,b)=>a.hp/mhp(a)-b.hp/mhp(b))[0];if(t.hp>=mhp(t))return say('Todos por perto estão bem');heal(P,t,.35*peri('magia'));if(t!=P)gain(3+P.lv)}
  else{ring(P,'#ffe680',4.5);al.filter(a=>a==P||inParty(a)||near(a,P)<=4).forEach(a=>heal(P,a,.25*peri('magia')));aoe(P.x,P.y,4,o=>hitMob(o,o.m.dark?2.2:1))}}
 train('magia');P.mp-=costOf(s);cd[i]=now+s.cd*(rel('djinn')?.92:1)}
// ---------- Exploração ----------
const wayId=w=>w.join();
function discover(){const c=cityAt(P.x,P.y),r=regAt(P.x,P.y),n=c>=0?CITIES[c].n:r.n;
 if(n!=place0&&(c>=0||at(P.x,P.y)!='wood')){place0=n;const id=c>=0?'c'+c:r.id;if(!P.seen.includes(id)){P.seen.push(id);const l=c>=0?1:r.lv[0],x=Math.round((20+10*l)*(P.seen.length>1?1:0)),g=x?5+l*3:0;P.g+=g;say(n+(x?': região descoberta, +'+x+' xp e +'+g+' moedas':''),3500);if(x)gain(x)}else say(n+(c>=0?'':', nível '+r.lv.join(' a ')))}
 const w=c>=0?{n:CITIES[c].n,x:CITIES[c].x+4,y:CITIES[c].y}:r.out?{n:r.n,x:r.x,y:r.y}:null;
 if(w&&near(P,w)<=(c>=0?12:3)&&at(w.x,w.y)&&!P.ways.some(o=>o.x==w.x&&o.y==w.y)){P.ways.push(w);if(c<0)say('Marco ativado: '+w.n,3500)}
 if(w&&near(P,w)<=(c>=0?12:3)&&at(w.x,w.y))P.home=[w.x,w.y+1];P.far=Math.max(P.far,Math.round(Math.hypot(P.x,P.y)))}
function travel(x,y){[P.x,P.y]=walk(x,y+1)?[x,y+1]:[x+1,y];still(P);reset();team().forEach(beside);discover()}
function chest(x,y){openTile(x,y);P.open=[...opened].slice(-1500);const r=regAt(x,y),l=r.lv[0],g=Math.round(rnd(12,24)*(1+l*.6)*(rel('ratazana')?1.5:1)),m=MOB[r.mobs[0]].m,n=2+(Math.random()*4|0);P.g+=g;P.inv[m]+=n;sfx('coin');ring({x,y},'#ffd23f',1.5);say(`Baú: ${g} moedas e ${n} ${GOODS[m].n}`,3000)}
function route(x,y,rg=0){const f=flood(x,y,45),out=[];let cx=P.x,cy=P.y,v=f.get(key(cx,cy));if(v===undefined)return[];while(v>0&&!(rg&&Math.max(Math.abs(cx-x),Math.abs(cy-y))<=rg)){const n=D4.map(([a,b])=>[cx+a,cy+b]).find(([a,b])=>f.get(key(a,b))===v-1);if(!n)break;[cx,cy]=n;v--;out.push(n)}return out}
function readPage(x,y){const i=pageAt.get(key(x,y)),nw=!P.pages.includes(i);if(nw){sfx('page');P.pages.push(i);const l=regAt(x,y).lv[0];gain(Math.round(need(l)*.1)+20)}path=[];goal=null;onRead(i,nw)}
function tryStep(x,y){if(now<rootT)return false;if(ob(x,y)=='ruin'){readPage(x,y);return true}if(ob(x,y)=='chest'){chest(x,y);return true}if(!free(x,y))return false;const a=P.x>>4,b=P.y>>4;step(P,x,y,at(x,y)=='road'?140:Math.max(150,200-P.lv*2)*(rel('diabrete')?.88:1)*(fed('ve')?.9:1)*(1-Math.min(.1,(P.bt||0)*.01)));field=flood(x,y,13);if(a!=x>>4||b!=y>>4)populate();discover();return true}
// Criatura no caminho: contorna por perto e, se não houver volta, abre passagem atacando quem bloqueia
let side=[];
function around(ok,max=500){const q=[[P.x,P.y,null]],v=new Set([key(P.x,P.y)]);for(let i=0;i<q.length&&i<max;i++){const[x,y]=q[i];if(i&&ok(x,y)){const o=[];for(let n=q[i];n[2];n=n[2])o.unshift([n[0],n[1]]);return o}for(const[a,b]of D4){const u=x+a,t=y+b,k=key(u,t);if(!v.has(k)&&Math.max(Math.abs(u-P.x),Math.abs(t-P.y))<13&&free(u,t)){v.add(k);q.push([u,t,q[i]])}}}return null}
const clear=(x,y)=>{const m=mobAt(x,y);if(m&&!m.m.boss){target=m;chase=true;side=[];return true}return false};
function pursue(rg){if(side.length&&side.t==target){if(!tryStep(...side.shift()))side=[];return}
 const n=route(target.x,target.y,rg)[0];if(!n||tryStep(...n)||now<rootT||!mobAt(...n))return;const t=target,o=around((x,y)=>Math.max(Math.abs(x-t.x),Math.abs(y-t.y))<=rg);if(o){side=o;side.t=t;tryStep(...side.shift())}else clear(...n)}
function walkOn(){if(tryStep(...path[0])){path.shift();return}if(now<rootT)return;if(!mobAt(...path[0])){path=goal?route(goal.x,goal.y):[];return}
 const at=new Map(path.map((p,i)=>[key(...p),i])),o=around((x,y)=>at.has(key(x,y)));if(o){path=[...o,...path.slice(at.get(key(...o[o.length-1]))+1)];tryStep(...path[0])&&path.shift()}else if(!clear(...path[0])){path=[];goal=null}}
function dir(){let a=0,b=0;a=(keys.d||0)-(keys.a||0);b=(keys.s||0)-(keys.w||0);
 if(!a&&!b)return null;const h=[Math.sign(a),0],v=[0,Math.sign(b)];return Math.abs(a)>=Math.abs(b)?(Math.abs(b)>Math.abs(a)*.4?[h,v]:[h]):(Math.abs(a)>Math.abs(b)*.4?[v,h]:[v])}
// ---------- Missões ----------
function questOf(i){if(i<QUEST.length){const[k,r,q,t]=QUEST[i],R=REGIONS[r],m=mk(k,R.lv[1]);return{k,q,t,R,g:Math.round(40+m.g[1]*q*.8),f:QUEST[i][4],xp:Math.round(Math.max(m.xp*q*.7,need(R.lv[0])*.2))}}
 // Contratos levam para além do mar, cada vez mais longe; só valem criaturas de nível parecido.
 const n=i-QUEST.length,h=s=>h2(i,77,s),L=Math.round(26+n*1.2),d=Math.min(LIM-200,165+(L-24)*9),a=h(1)*6.283,R=outer(Math.floor(Math.cos(a)*d/CELL),Math.floor(Math.sin(a)*d/CELL)),k=R.mobs[h(2)*R.mobs.length|0],q=12+(h(3)*14|0),min=Math.max(20,Math.min(R.lv[0],L)-4),m=mk(k,R.lv[0]);
 return{k,q,R,min,f:'',t:`Contrato ${n+1}: algo novo foi desenhado além do mar. Derrube ${q} (${MOB[k].n}) de nível ${min} ou mais e volte para contar.`,g:Math.round(m.g[1]*q*1.2),xp:Math.round(m.xp*q*1.2)}}
const questDone=()=>P.on&&P.qn>=questOf(P.q).q;
function questTake(){P.on=true;P.qn=0}
function questEnd(){const q=questOf(P.q);P.g+=q.g;P.q++;P.on=false;P.qn=0;gain(q.xp);return q}
// Pedidos: uma criatura de uma das três regiões mais fortes que você já aguenta, com recompensa em material.
function askOf(i){const l=REGIONS.map((r,j)=>j).filter(j=>REGIONS[j].lv[0]<=P.lv+1).slice(-3),r=l[i%l.length],R=REGIONS[r],a=[...new Set(R.mobs)];return{r,k:a[h2(i,5,91)*a.length|0],q:40+(h2(i,6,91)*31|0),n:0}}
const askPay=e=>{const m=mk(e.k,REGIONS[e.r].lv[0]);return{g:Math.round(m.g[1]*e.q*.35),xp:Math.round(m.xp*e.q*.15),m:m.m,n:Math.round(e.q/6)}};
const askDone=()=>!!P.pe&&P.pe.n>=P.pe.q;
function askTake(){P.pe=askOf(P.pd)}
function askEnd(){const e=P.pe,p=askPay(e);P.g+=p.g;P.inv[p.m]+=p.n;P.pd++;P.pe=null;gain(p.xp);return p}
// O que o painel mostra: o que está pronto primeiro; senão a missão principal, a menos que ela ainda seja forte demais.
function track(){const q=questOf(P.q),e=P.pe;if(askDone()&&!questDone())return{pe:true,done:true,k:e.k,n:e.n,q:e.q,R:REGIONS[e.r]};if(e&&!questDone()&&(!P.on||q.R.lv[0]>P.lv+1))return{pe:true,k:e.k,n:e.n,q:e.q,R:REGIONS[e.r]};return P.on?{done:P.qn>=q.q,k:q.k,n:P.qn,q:q.q,R:q.R}:null}
// ---------- Manchas de tinta: o mundo sendo reescrito, de tempos em tempos ----------
// Três ondas no centro de uma região do seu nível. Bots da região correm para ajudar.
let ev=null,evT=0,evN=0;
const WAVE=[5,7,1],inks=()=>mobs.filter(m=>m.ink&&!m.dead);
function inkStart(){const l=REGIONS.map((r,j)=>j).filter(j=>REGIONS[j].lv[0]<=P.lv+1).slice(-2),r=any(l),R=REGIONS[r];ev={r,x:R.x,y:R.y,w:0,left:WAVE[0],me:0,end:now+12*60e3};let n=0;
 for(const b of bots)if(n<14&&!b.dead&&!inParty(b)&&(b.st=='hunt'||b.st=='town')&&b.lv>=R.lv[0]-1){n++;drop(b);b.r=r;b.st='go'}
 sfx('event');say(`Uma mancha de tinta abriu em ${R.n}! Ela seca em 12 minutos.`,6000)}
function inkFall(bot){if(!ev)return;ev.left--;if(!bot)ev.me++;if(ev.left>0)return;if(++ev.w<WAVE.length){ev.left=WAVE[ev.w];say(ev.w==2?'Algo grande sai da tinta...':'A tinta ferve outra vez!',3000);return}
 const e=ev;inkStop();if(!e.me&&near(P,e)>16)return;const R=REGIONS[e.r],g=Math.round((60+R.lv[0]*25)*(P.hard?1.3:1)),m=MOB[any(R.mobs)].m;P.ev++;P.g+=g;P.inv[m]+=12;gain(Math.round(need(P.lv)*.03));sfx('relic');ring(P,'#4fd0d8',6);
 for(const b of bots)if(!b.dead&&near(b,P)<10){b.say='Fechamos a mancha!';b.sayT=now+3500;b.g+=g>>2}
 const left=Object.keys(MOB).filter(k=>R.mobs.includes(k)&&!P.rl.includes(k));if(left.length&&Math.random()<.015)relic(any(left));else say(`Mancha fechada! +${g} moedas e 12 ${GOODS[m].n}`,5000)}
function inkStop(){ev=null;evT=now+rnd(14,22)*60e3;for(const m of mobs)if(m.ink)inkGone(m);mobs=mobs.filter(m=>!m.gone)}
function inkGone(m){if(mobAt(m.x,m.y)==m)occ.delete(key(m.x,m.y));m.gone=1;m.dead=m.dead||now;if(target==m)target=null}
function inkTick(){if(!evT)evT=now+rnd(5,9)*60e3;if(!ev){if(now>evT&&!dead&&P.cls!=null)inkStart();return}if(now>ev.end){const far=near(P,ev)>40;inkStop();return void(far||say('A mancha secou.',3000))}
 if(dead||paused||near(P,ev)>14||inks().length)return;const R=REGIONS[ev.r],last=ev.w==2;mobs=mobs.filter(m=>!m.ink);
 for(let i=0;i<ev.left;i++){let x,y,t=60;do{x=ev.x+Math.round(rnd(-6,6));y=ev.y+Math.round(rnd(-6,6))}while(t--&&(!free(x,y)||near({x,y},P)<3||!reachable(x,y)));if(t<0)continue;
  let q=mk(any(R.mobs),clamp(P.lv,R.lv[0],R.lv[1]));if(last){q=champ(q);q.n='O Borrão';q.hp=Math.round(q.hp*1.8)}const m=born(q,x,y);m.m=q;m.hp=q.hp;m.ink=1;m.angry=now;mobs.push(m);occ.set(key(x,y),m)}ring(ev,'#2c2f5e',7)}
// ---------- Bots ----------
const LIVE=30,botFree=(x,y)=>walk(x,y)&&!wall(x,y);
// Longe da pessoa as criaturas dormem paradas; ali os bots passam por elas em vez de ficar presos.
const wall=(x,y)=>Math.max(Math.abs(x-P.x),Math.abs(y-P.y))<=24&&!!mobAt(x,y);
function follow(b,id){const f=flow(id),v=f[gi(b.x,b.y)]??65535,o=D4.filter(([a,c])=>(f[gi(b.x+a,b.y+c)]??65535)<v&&!wall(b.x+a,b.y+c)),s=o.length?any(o):any(D4);if(v==65535){[b.x,b.y]=[CITIES[0].x,CITIES[0].y+2];still(b);return 0}
 if(botFree(b.x+s[0],b.y+s[1]))step(b,b.x+s[0],b.y+s[1],250);return v}
function drop(b){if(b.tg&&b.tg.foe==b)b.tg.foe=null;b.tg=null}
function goHome(b){drop(b);b.st='back';b.c=b.r==null?0:REGIONS[b.r].c}
function strike(b,m,own){b.ac=now+1000;b.f=Math.sign(m.x-b.x)||b.f;const d=roll(atkOf(b),b.cls==3&&m.m.dark?1.5:1.1,m.m.def);if(b.cls)shot(b,m,SHOT[b.cls]);else if(near(m,P)<12)fx.push({slash:1,x:m.x,y:m.y,b:now,d:200});
 if(own){wound(m,d,b);if(!m.dead&&b.cls==0){m.foe=b;m.foeT=now}else if(!m.dead&&!m.foe&&!(now-m.angry<8000)){m.foe=b;m.foeT=now}}else{m.hp-=d;m.hit=now;m.foe=b;m.foeT=now;if(m.hp<=0){fall(m,b);b.tg=null}}}
function partyAct(b){b.nx=now+rnd(190,240);
 if(near(b,P)>13||!field.has(key(b.x,b.y)))return beside(b);
 if(b.hp<mhp(b)*.35&&b.tea&&!(b.pt>now)){b.tea--;b.pt=now+6000;return heal(b,b,.45)}
 if(b.cls==3&&now>(b.hc||0)){const t=[P,...team()].filter(a=>!a.dead&&a.hp>0&&a.hp<mhp(a)*.7&&near(a,b)<=7).sort((x,y)=>x.hp/mhp(x)-y.hp/mhp(y))[0];if(t&&!(t==P&&dead)){b.hc=now+2600;return heal(b,t,.22)}}
 const hot=m=>!m.dead&&(m.angry&&now-m.angry<7000||m.foe&&inParty(m.foe))&&near(m,P)<=8;let m=target&&hot(target)?target:null;if(!m)m=mobs.filter(hot).sort((x,y)=>near(x,b)-near(y,b))[0];
 if(b.cls==0){const loose=mobs.find(x=>hot(x)&&!(x.foe&&x.foe.cls==0)&&near(x,b)<=5);if(loose&&P.cls!=0&&now>(b.br||0)){b.br=now+7000;ring(b,'#ff5a4d',3);aoe(b.x,b.y,4,x=>{if(hot(x)){x.foe=b;x.foeT=now}})}}
 if(m){if(near(m,b)<=cl(b).rg){if(now>b.ac)strike(b,m,true)}else approach(b,m,190);return}
 b.hp=Math.min(mhp(b),b.hp+mhp(b)*.008);if(inTown(P.x,P.y)&&now>(b.tt||0)){b.tt=now+20000;town(b)}
 const v=field.get(key(b.x,b.y));if(v>2+P.party.indexOf(b.id)){const s=D4.find(([a,c])=>field.get(key(b.x+a,b.y+c))<v&&!mobAt(b.x+a,b.y+c));if(s)step(b,b.x+s[0],b.y+s[1],180)}}
function botAct(b){
 if(b.dead){if(now<b.dead)return void(b.nx=b.dead);b.dead=0;b.hp=mhp(b);if(inParty(b))return beside(b);const c=CITIES[b.c||0];[b.x,b.y]=[c.x+b.id%5-2,c.y+2];still(b);b.st='town';b.until=now+8000;return town(b)}
 if(inParty(b))return partyAct(b);
 b.nx=now+rnd(270,340);
 if(b.st=='town'){b.nx=now+rnd(700,2600);b.hp=Math.min(mhp(b),b.hp+mhp(b)*.15);if(now>b.until){town(b);b.r=pickRegion(b);b.st='go';return}
  const s=any(D4),c=CITIES[b.c||0];if(botFree(b.x+s[0],b.y+s[1])&&Math.hypot(b.x+s[0]-c.x,b.y+s[1]-c.y)<9)step(b,b.x+s[0],b.y+s[1],300);return}
 if(b.hp<mhp(b)*.4){if(b.tea){b.tea--;heal(b,b,.45)}else if(b.st!='back')goHome(b)}
 if(b.st=='go'){if(follow(b,'r'+b.r)<4+b.id%22){b.st='hunt';b.until=now+rnd(150000,330000)*pf(b).fica}return}
 if(b.st=='back'){if(follow(b,'c'+(b.c||0))<2+b.id%7){b.st='town';town(b);b.until=now+rnd(9000,30000)*pf(b).vila;if(pf(b).n=='Criativo'&&Math.random()<.3)b.hat=Math.random()*4|0}return}
 if(now>b.until||full(b))return goHome(b);
 const R=REGIONS[b.r];
 if(near(b,P)>LIVE){drop(b);b.nx=now+rnd(18000,30000);const m=prey(b.r),k=m.atk*2.5-defOf(b)*2;b.hp-=Math.max(4,k*rnd(.4,1.3));if(b.hp<=0){b.hp=1;if(!b.tea&&Math.random()<.25)return die(b)}if(botGain(b,m))levelUp(b);for(let i=0;i<2;i++){const s=any(D4);if(botFree(b.x+s[0],b.y+s[1])){step(b,b.x+s[0],b.y+s[1],300);break}}b.hp=Math.min(mhp(b),b.hp+mhp(b)*.12);return}
 if(b.cls==3&&now>(b.hc||0)){const t=bots.find(a=>a!=b&&!a.dead&&near(a,b)<=4&&a.hp<mhp(a)*.6);if(t){b.hc=now+4000;return heal(b,t,.25)}}
 let m=b.tg;if(m&&(m.dead||m.foe!=b||near(m,b)>10))m=b.tg=null;
 if(!m){let d=8;const bx=b.x,by=b.y,px=P.x,py=P.y,safe=inTown(px,py);for(let i=0;i<mobs.length;i++){const o=mobs[i];if(o.dead)continue;let e=o.x-bx,f=o.y-by;if(e<0)e=-e;if(f<0)f=-f;if(f>e)e=f;if(e>=d||o.foe||o.dp||o.m.boss||o.m.ch||o==target||o.m.lv>b.lv+3||!safe&&Math.max(Math.abs(o.x-px),Math.abs(o.y-py))<4)continue;d=e;m=o}// não disputa criatura a menos de 4 casas da pessoa
  if(m){b.tg=m;m.foe=b;m.foeT=now;b.tries=0}else{const s=any(D4),x=b.x+s[0],y=b.y+s[1];if(botFree(x,y)&&Math.hypot(x-R.x,y-R.y)<26)step(b,x,y,280);else if(Math.random()<.3)follow(b,'r'+b.r);return}}
 if(near(m,b)<=cl(b).rg){if(now>b.ac)strike(b,m);return}
 if(++b.tries>30){drop(b);return}approach(b,m,250)}
function die(b){const l=Math.round(b.g*.1);b.g-=l;W.sunk+=l;drop(b);b.hp=0;b.dead=now+(inParty(b)?8000:5000)}
function placeBots(){for(const b of bots){if(b.r==null)b.r=pickRegion(b);b.c=REGIONS[b.r].c;const town=b.id%3==0,p=town?CITIES[b.id%2?b.c:0]:REGIONS[b.r];if(town&&b.id%2==0)b.c=0;let x=p.x,y=p.y;for(let i=0;i<60;i++){const s=any(D4);if(walk(x+s[0],y+s[1])){x+=s[0];y+=s[1]}}
 Object.assign(b,{x,y,st:town?'town':'hunt',until:now+rnd(3000,town?25000:250000),nx:now+rnd(0,900),ac:0,tg:null,dead:0,say:null});still(b);if(inParty(b))beside(b)}}
let chatT=0;
// Fala conforme o perfil; dicas de página e baú apontam para lugares reais
function talkOf(b){const k=pf(b).n;if(k=='Fã de história'){const p=PAGES.filter((p,i)=>i<10&&!P.pages.includes(i)).sort((a,c)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(c.x-P.x,c.y-P.y))[0];if(p&&Math.random()<.6)return'Vi uma ruína, '+toward(P,p)}
 if(k=='Explorador')for(let r=4;r<22;r++)for(let i=0;i<24;i++){const x=Math.round(P.x+Math.cos(i*.262)*r),y=Math.round(P.y+Math.sin(i*.262)*r);if(ob(x,y)=='chest')return'Tem um baú, '+toward(P,{x,y})}
 return any(pf(b).f)}
function chat(){const l=bots.filter(b=>!b.dead&&near(b,P)<6&&!(b.sayT>now));if(!l.length)return;const b=any(l),o=book.filter(o=>o.w==b.id);let t;
 if(o.length&&Math.random()<.7){const k=any(o);t=(k.s=='s'?'Vendo ':'Compro ')+k.q+' '+GOODS[k.g].n+' a '+k.p}
 else if(Math.random()<.45)t=talkOf(b);else if(inParty(b))t=b.hp<mhp(b)*.5?'Preciso de cura!':'Junto com você';else if(b.st=='back')t='Voltando para '+CITIES[b.c||0].n;else if(b.st=='go')t='Indo para '+REGIONS[b.r].n;else t='Juntando para '+wish(b).n;
 b.say=t;b.sayT=now+3500}
// Renasce no último marco, a menos que a região seja forte demais: aí volta à capital.
const wakeAt=()=>regAt(...P.home).lv[0]>P.lv+4?[4,1]:P.home;
// ---------- Relógio ----------
let inkT=0,titleT=0,regen=0,saveT=0,sampT=0;
function tick(dt){now+=dt;for(const e of P.t<1?[P,...mobs]:mobs)if(e.t<1)e.t=Math.min(1,e.t+dt/e.dur);for(const e of bots)if(e.t<1)e.t=Math.min(1,e.t+dt/e.dur);
 fx=fx.filter(f=>now-f.b<f.d);
 if(dead){if(now-dead>2200){dead=0;burn=null;rootT=0;[P.x,P.y]=wakeAt();if(!walk(P.x,P.y))[P.x,P.y]=[0,0];P.hp=mhp(P);P.mp=mmp(P);still(P);place0='';reset();team().forEach(beside);onSave()}}
 else if(!paused){if(target&&(target.dead||near(target,P)>10))target=null;const rg=cl(P).rg;
  if(P.t>=1){const d=dir();if(d){path=[];chase=false;goal=null;for(const[a,b]of d)if(tryStep(P.x+a,P.y+b))break}
   else if(target&&chase){if(near(target,P)>rg)pursue(rg)}
   else if(path.length)walkOn()
   if(goal&&goal.npc&&near(goal.npc,P)<=1){const n=goal.npc;goal=null;path=[];onTalk(n)}}
  if(target&&near(target,P)<=rg&&now>(P.ac||0)){P.ac=now+styOf(P).cd*(rel('cao')?.94:1);P.f=Math.sign(target.x-P.x)||P.f;if(rg>1)shot(P,target,SHOT[P.cls]);else fx.push({slash:1,x:target.x,y:target.y,b:now,d:200});train('arma');hitMob(target,(P.cls==3&&target.m.dark?1.4:1)*styOf(P).m*peri('arma')*(rel('fundeiro')?1.07:1)*(rel('salamandra')?1.06:1))}
  for(const k in P.bf)if((P.bf[k]-=dt)<=0){delete P.bf[k];P.hp=Math.min(P.hp,mhp(P));say(BREW[k].n+' acabou')}
  regen+=dt;if(regen>1000){regen=0;if(burn){if(now>burn.e)burn=null;else hurtMe(burn.d)}if(!dead){const t=inTown(P.x,P.y);P.mp=Math.min(mmp(P),P.mp+(1.5+P.lv*.4)*(rel('xama')?1.5:1)*(fed('ca')?1.3:1));if(now-hurt>5000||t)P.hp=Math.min(mhp(P),P.hp+Math.ceil(mhp(P)*(t?.08:(P.party.length?.03:.045)*(rel('mumia')?2:1)*(fed('pa')?1.5:1))))}}}
 for(const b of bots)if(now>b.nx&&b.t>=1)botAct(b);
 const safe=dead||paused||inTown(P.x,P.y),calm=at(P.x,P.y)=='road';// na estrada, criatura nenhuma ataca primeiro
 for(const m of mobs){if(m.dead){if(m.ink)continue;if(now-m.dead>(m.m.boss?120000:22000)&&Math.max(Math.abs(m.hx-P.x),Math.abs(m.hy-P.y))>5&&!mobAt(m.hx,m.hy)){m.m=!m.b.boss&&Math.random()<.04?champ(m.b):m.b;Object.assign(m,{dead:0,hp:m.m.hp,x:m.hx,y:m.hy,angry:0,dp:0,foe:null});still(m);occ.set(key(m.x,m.y),m)}continue}
  if(m.foe){const b=m.foe;if(b.dead||near(m,b)>10||now-m.foeT>9000||paused&&inParty(b))m.foe=null;else{if(near(m,b)<=m.m.rg){if(now>m.ac){m.ac=now+(m.cold>now?2600:1500);m.f=Math.sign(b.x-m.x)||m.f;const d=Math.max(1,Math.round(m.m.atk*rnd(.7,1.15)*(P.hard&&inParty(b)?1.4:1)*(inParty(b)&&rel('cultista')?.9:1)-defOf(b)));b.hp-=d;if(inParty(b))pop(b,d,'#ff8d80');if(m.m.rg>1&&near(m,b)>1)shot(m,b,'#ff9c6b');if(b.hp<=0){die(b);m.foe=null}}}
    else if(m.t>=1&&now>m.mv){m.mv=now+m.m.sp*(m.cold>now?2.2:1);approach(m,b,Math.min(420,m.m.sp*.8))}continue}}
  if(m.m.tr=='cura'&&now>(m.hc||0)){const t=mobs.find(o=>o!=m&&!o.dead&&o.hp<o.m.hp*.8&&near(o,m)<=4&&(o.foe||now-o.angry<8000));m.hc=now+(t?4500:1000);if(t){const v=Math.round(t.m.hp*.12);t.hp=Math.min(t.m.hp,t.hp+v);pop(t,'+'+v,'#8ff0a0');shot(m,t,'#ffb0d0')}}
  const d=Math.max(Math.abs(m.x-P.x),Math.abs(m.y-P.y));if(d>26)continue;const far=Math.hypot(m.x-m.hx,m.y-m.hy)>13,on=!safe&&!far&&(d<=(m.m.tr=='investida'?5:3)&&(!calm||m.ink)||m.angry&&now-m.angry<8000&&d<=10);
  if(on&&d<=m.m.rg){if(now>m.ac&&m.t>=1){m.ac=now+(m.cold>now?2600:1500);m.angry=now;m.f=Math.sign(P.x-m.x)||m.f;hitMe(m)}continue}
  if(m.t<1||now<m.mv)continue;let s=null;
  if(on){let v=field.get(key(m.x,m.y))??99;for(const[a,b]of D4){const w=field.get(key(m.x+a,m.y+b));if(w<v&&w>0&&!mobAt(m.x+a,m.y+b)){v=w;s=[m.x+a,m.y+b]}}m.mv=now+m.m.sp*(m.cold>now?2.2:1)*(m.m.tr=='investida'&&d>1?.5:1)}
  else{m.mv=now+rnd(900,2800);if(!m.angry||now-m.angry>12000){m.hp=Math.min(m.m.hp,m.hp+m.m.hp*.1);if(m.hp>=m.m.hp)m.dp=0}
   if(far){approach(m,{x:m.hx,y:m.hy},300);continue}const o=any(D4),x=m.x+o[0],y=m.y+o[1];if(Math.hypot(x-m.hx,y-m.hy)<4)s=[x,y]}
  if(s&&free(...s)&&!(s[0]==P.x&&s[1]==P.y)&&!inTown(...s))step(m,...s,Math.min(420,m.m.sp*.8))}
 if(now>titleT){titleT=now+3000;TITLES.forEach(([n,,f],i)=>{const[a,b]=f(P);if(a>=b&&!P.won.includes(i)){P.won.push(i);say('Título conquistado: '+n,4000)}})}
 if(now>inkT){inkT=now+1000;inkTick()}
 if(now>chatT){chatT=now+2600;chat()}
 sampT+=dt;if(sampT>20000){sampT=0;sample()}
 saveT+=dt;if(saveT>10000){saveT=0;onSave()}}
