'use strict';
// Mercado: livro de ofertas real. Moedas e materiais ficam retidos na oferta e só trocam de dono.
// Dono -1 é a pessoa que joga; 0 a 199 são bots.
let P=null,bots=[],book=[],W=null,oid=1;
// Progresso de versões anteriores ganha as posições dos materiais novos
function widen(bots,W){for(const e of[P,...bots])for(const[k,f]of[['inv',()=>0],['sold',()=>0],['bel',g=>g.p]])if(e[k])for(let g=e[k].length;g<GOODS.length;g++)e[k].push(f(GOODS[g]));for(let g=W.last.length;g<GOODS.length;g++){W.last.push(GOODS[g].p);W.hist.push([GOODS[g].p])}bots.forEach((b,i)=>{b.ws??=i%3;for(const k of['hd','bt','sl'])b[k]??=0})}
// Poções e comidas
const brewOk=(e,k)=>e.g>=BREW[k].c&&e.inv[BREW[k].g]>=BREW[k].q;
function brew(e,k){if(!brewOk(e,k))return false;const b=BREW[k];e.g-=b.c;W.sunk+=b.c;e.inv[b.g]-=b.q;e.po[k]=(e.po[k]||0)+1;return true}
function restyle(e,s){const c=80+(e.w||0)*150;if(e.g<c||s==e.ws||!STY[s])return false;e.g-=c;W.sunk+=c;e.ws=s;return true}
const newWorld=()=>({trades:0,vol:0,tax:0,sunk:0,last:GOODS.map(g=>g.p),hist:GOODS.map(g=>[g.p]),log:[]});
const acct=w=>w<0?P:bots[w],nameOf=w=>w<0?'Você':bots[w].n;
const best=(g,s)=>book.filter(o=>o.g==g&&o.s==s).sort((a,b)=>(s=='s'?a.p-b.p:b.p-a.p)||a.id-b.id);
let onSale=()=>{};
function settle(buyer,seller,g,q,p){const t=q*p,tax=Math.floor(t*TAX);acct(buyer).inv[g]+=q;acct(seller).g+=t-tax;
 W.trades++;W.vol+=t;W.tax+=tax;W.last[g]=p;W.log.unshift([nameOf(buyer),nameOf(seller),g,q,p]);W.log.length=Math.min(12,W.log.length);
 if(seller<0||buyer<0)onSale(buyer,seller,g,q,p)}
// s: 's' vende, 'b' compra. Casa com as melhores ofertas e deixa o resto anunciado (rest=false descarta).
function place(who,g,s,q,p,rest=true){const a=acct(who);p=Math.max(1,Math.round(p));q=Math.floor(q);
 if(s=='s')q=Math.min(q,a.inv[g]);else q=Math.min(q,Math.floor(a.g/p));if(q<=0)return 0;
 if(s=='s')a.inv[g]-=q;else a.g-=q*p;let left=q;
 for(const o of best(g,s=='s'?'b':'s')){if(!left||(s=='s'?o.p<p:o.p>p))break;if(o.w==who)continue;
  const n=Math.min(left,o.q);left-=n;o.q-=n;if(s=='s')settle(o.w,who,g,n,o.p);else{a.g+=n*(p-o.p);settle(who,o.w,g,n,o.p)}}
 book=book.filter(o=>o.q>0);
 if(left&&rest)book.push({id:oid++,w:who,g,s,q:left,q0:left,p});else if(left){if(s=='s')a.inv[g]+=left;else a.g+=left*p}
 return q-left}
function cancel(o){const a=acct(o.w);if(o.s=='s')a.inv[o.g]+=o.q;else a.g+=o.q*o.p;book=book.filter(x=>x!=o)}
// Bolsa cheia: 40 itens, sem contar o material guardado para o próximo equipamento
const full=b=>{const u=wish(b);let n=0;for(const v of b.inv)n+=v;return n-Math.min(b.inv[u.m],u.q)>=40};
const canUp=(e,k)=>{const u=nextUp(e,k);return e.g>=u.c&&e.inv[u.m]>=u.q};
function upgrade(e,k){if(!canUp(e,k))return false;const u=nextUp(e,k);e.g-=u.c;e.inv[u.m]-=u.q;e[k]=(e[k]||0)+1;W.sunk+=u.c;return true}
const floorP=g=>Math.max(1,Math.floor(GOODS[g].p*.5));// piso: a loja compra qualquer material
function buyTea(e,n){n=Math.min(n,Math.floor(e.g/TEA));if(n<=0)return 0;e.g-=n*TEA;e.tea+=n;W.sunk+=n*TEA;return n}
// ---------- Obras: cada cidade junta o material que mais sobra no mercado ----------
const workNew=l=>({l,n:0,q:800+l*400,g:GOODS.map((g,i)=>[W.last[i]/g.p*rnd(.9,1.1),i]).sort((a,b)=>a[0]-b[0])[0][1]});
const works=()=>W.wk??(W.wk=CITIES.map(()=>workNew(0)));
let onWork=()=>{};
function give(e,c,n){const w=works()[c];n=Math.min(n,e.inv[w.g],w.q-w.n);if(n<=0)return 0;e.inv[w.g]-=n;w.n+=n;if(w.n>=w.q){works()[c]=workNew(w.l+1);onWork(c,w.l+1)}return n}
const workSum=()=>works().reduce((s,w)=>s+w.l,0),workGold=()=>1+Math.min(.15,workSum()*.01);
// Bots melhoram o que sai mais em conta, com preferência por arma e peito
function want(b){const s=b.w+b.a+(b.hd||0)+(b.bt||0)+(b.sl||0);if(b.wS===s)return b.wK;let k0='w',v0=1e12;for(const k of SLOTS){const u=nextUp(b,k),v=(u.c+u.q*GOODS[u.m].p*2)*(k=='w'?.4:k=='a'?.5:1);if(v<v0){v0=v;k0=k;b.wU=u}}b.wS=s;return b.wK=k0}
const wish=b=>{want(b);return b.wU};// próxima melhoria do bot, guardada até ele melhorar algo
const pf=b=>PERF[b.pf??b.id%8];
// Visita do bot à vila: revê preços, melhora equipamento, vende sobra e compra o que falta.
function town(b){const mine=book.filter(o=>o.w==b.id);
 for(const o of mine){const sold=o.q<o.q0;b.bel[o.g]=clamp(b.bel[o.g]*(o.s=='s'?(sold?1:.93):(sold?1:1.07)),floorP(o.g),GOODS[o.g].p*15);cancel(o)}
 for(let g=0;g<GOODS.length;g++)if(b.sold[g]){b.bel[g]=clamp(b.bel[g]*1.03,1,GOODS[g].p*15);b.sold[g]=0}
 while(upgrade(b,want(b)));
 if(pf(b).n=='Comerciante')for(let g=0;g<GOODS.length;g++){const h=W.hist[g],m=h.reduce((s,v)=>s+v,0)/h.length,o=best(g,'s')[0];if(o&&o.w!=b.id&&o.p<m*.85&&b.g>o.p*20){place(b.id,g,'b',Math.min(12,o.q),o.p,false);b.bel[g]=Math.max(b.bel[g],m)}}// revenda
 const wc=b.c||0,wk=works()[wc];if(b.g>150+b.lv*20){place(b.id,wk.g,'b',15,GOODS[wk.g].p*1.4,false);if(wish(b).m!=wk.g)give(b,wc,15)}
 buyTea(b,4-b.tea);const u=wish(b),miss=u.q-b.inv[u.m];
 for(let g=0;g<GOODS.length;g++){const spare=b.inv[g]-(g==u.m?u.q:0);if(spare<=0)continue;const p=b.bel[g];
  if(p<=floorP(g)+.5){b.inv[g]-=spare;b.g+=spare*floorP(g);W.sunk-=spare*floorP(g)}
  else{place(b.id,g,'s',spare,p);if(!book.some(o=>o.w==b.id&&o.g==g))b.sold[g]=1}}
 if(miss>0){const p=Math.max(1,Math.round(b.bel[u.m])),save=u.c*(b.g>u.c?1:.35),q=Math.min(miss,Math.floor(Math.max(0,b.g-save)/p));
  if(q>0&&place(b.id,u.m,'b',q,p)==q)b.bel[u.m]*=.985}
 while(upgrade(b,want(b)));}
function sample(){for(let g=0;g<GOODS.length;g++){const h=W.hist[g];h.push(W.last[g]);if(h.length>60)h.shift()}}
const money=()=>P.g+bots.reduce((s,b)=>s+b.g,0)+book.reduce((s,o)=>s+(o.s=='b'?o.q*o.p:0),0);
// O ganho de xp do bot se ajusta ao nível da pessoa, para o mundo evoluir junto. am dá a cada bot um ritmo próprio.
const pace=b=>clamp(1+(P.lv+b.am-b.lv)*.9,.1,20)*(b.hot??1);
function botGain(b,m){b.g+=Math.round(rnd(...m.g));if(Math.random()<m.drop)b.inv[m.m]++;b.xp+=m.xp*pace(b);let up=false;while(b.xp>=need(b.lv)){b.xp-=need(b.lv);b.lv++;b.hp=mhp(b);up=true}return up}
const MIX=[0,1,2,3,0,2,1,0,3,2];// 30% guerreiros, 20% magos, 30% arqueiros, 20% sacerdotes
function newBot(i){const lv=1+Math.floor(Math.random()**2*24),t=lv>17?3:lv>9?2:lv>4?1:0,cls=MIX[(i+(i/10|0))%10],b={id:i,n:NOMES[i%20]+' '+APELIDOS[i/20|0],cls,lv,ws:i%3,hd:0,bt:0,sl:0,xp:0,g:Math.round(rnd(20,60)+lv*18),w:t,a:Math.max(0,t-(i%2)),tea:3,inv:GOODS.map(()=>0),sold:GOODS.map(()=>0),
  bel:GOODS.map(g=>+(g.p*rnd(.75,1.3)).toFixed(2)),am:Math.round(rnd(-4,9)),hat:i*7%4,sk:i*3%4,pf:i%8};b.hp=mhp(b);return b}
// O bot só vai aonde o nível permite e prefere o que rende mais: moedas por abate + material a preço de mercado.
// Se falta material para o próximo equipamento e ninguém vende, vai buscar ele mesmo.
const SRC=GOODS.map((g,i)=>REGIONS.map((r,j)=>r.mobs.some(k=>MOB[k].m==i)?j:-1).filter(j=>j>=0));
function pickRegion(b){const c=pf(b).caca,ok=j=>REGIONS[j].lv[0]<=b.lv+(c=='acima'?3:0),l=REGIONS.map((r,j)=>j).filter(ok);if((c=='topo'||c=='acima')&&Math.random()<.7)return l[l.length-1];if(c=='livre'&&Math.random()<.7)return any(l);
 const u=wish(b),src=SRC[u.m].filter(ok);
 if(src.length&&b.inv[u.m]<u.q&&Math.random()<(c=='material'?.9:book.some(o=>o.g==u.m&&o.s=='s')?.2:.6))return any(src);
 let bz=0,bv=0;REGIONS.forEach((r,j)=>{if(!ok(j))return;const l=Math.min(b.lv,(r.lv[0]+r.lv[1])/2),m=MOB[r.mobs[0]],v=(1+l*.85+.34*W.last[m.m]+(8+4*l+.35*l*l)*.12)/(6+(14+13*l)*m.hp/atkOf(b))*rnd(.5,1.5);if(v>bv){bv=v;bz=j}});return bz}
const prey=j=>{const r=REGIONS[j];return mk(any(r.mobs),Math.round(rnd(...r.lv)))};
// Um minuto de mundo com o jogo fechado, sem mapa: mesmas regras, ritmo de caça médio.
function awayMinute(t){for(const b of bots){if((t+b.id)%6==0||b.r==null)b.r=pickRegion(b);
  for(let i=Math.floor(2+Math.random());i--;)botGain(b,prey(b.r));
  if(Math.random()<.3){if(b.tea)b.tea--;else if(Math.random()<.3){const f=Math.round(b.g*.1);b.g-=f;W.sunk+=f}}
  if((t+b.id)%6==0)town(b)}
 if(t%10==0)sample()}
