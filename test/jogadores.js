// Jogadores de teste: cada perfil joga 24 h simuladas com as mesmas regras de quem joga de verdade.
// node test/jogadores.js [horas] [perfil,perfil]   (sem perfil, roda todos, 4 por vez)
const fs=require('fs'),vm=require('vm'),path=require('path'),{spawn}=require('child_process');
const PERFIS=['competitivo','criativo','historia','personagem','dificuldade','explorador','comerciante','social'];
const horas=+(process.argv[2]||24),quais=(process.argv[3]||PERFIS.join()).split(',');
if(quais.length>1){const fila=[...quais],res=[];let vivos=0;const go=()=>{while(vivos<4&&fila.length){const q=fila.shift();vivos++;let o='';const p=spawn(process.execPath,[__filename,horas,q]);p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('exit',c=>{vivos--;if(c)process.exitCode=1;console.log(o.trim()+'\n');go()})}};go()}
else{
const src=['dados','mapa','economia','mundo'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInNewContext(src+`
const DT=100,H=3600e3,T0=Date.now();
const CLASSE={competitivo:0,criativo:1,historia:2,personagem:3,dificuldade:0,explorador:2,comerciante:1,social:3}[perfil];
P={...fresh(),cls:CLASSE};P.hard=perfil=='dificuldade';P.hp=mhp(P);P.mp=mmp(P);still(P);bots=Array.from({length:NBOTS},(_,i)=>newBot(i));W=newWorld();for(let i=0;i<30;i++)awayMinute(i);reset();placeBots();discover();
const erros=new Map(),err=(k,x='')=>{const e=erros.get(k)||{n:0,x,t:(now/H).toFixed(2)};e.n++;erros.set(k,e)};
// ---------- Verificações a cada 5 s de jogo ----------
let parado=0,ux=0,uy=0,ultimo=0,pausa=0,pausaT=0,sig='';const niveis={},marcos=[1,3,6,12,24],fotos=[];
function confere(){for(const[n,b]of[['Você',P],...bots.map(b=>[b.n,b])]){
  if(![b.x,b.y,b.hp,b.g,b.xp,b.lv].every(Number.isFinite))err('número inválido',n);if(b.g<0||!Number.isInteger(b.g))err('moedas inválidas',n+' '+b.g);if(b.inv.some(v=>v<0||!Number.isInteger(v)))err('bolsa inválida',n);
  if(!b.dead&&b.hp>mhp(b)+1)err('vida acima do máximo',n+' '+b.hp+'/'+mhp(b));if(!walk(b.x,b.y))err(b==P?'pessoa dentro de obstáculo':'bot dentro de obstáculo',n+' '+b.x+','+b.y+' '+(b.st||''))}
 const pos=new Set();for(const m of mobs)if(!m.dead){const k=key(m.x,m.y);if(pos.has(k))err('duas criaturas na mesma casa',m.k);pos.add(k);if(occ.get(k)!=m)err('criatura fantasma',m.k);if(!walk(m.x,m.y))err('criatura dentro de obstáculo',m.k+' '+m.x+','+m.y);if(m.hp<=0)err('criatura viva sem vida',m.k)}
 if(occ.size!=pos.size)err('ocupação fora de sincronia',occ.size+' x '+pos.size);
 if(book.some(o=>o.q<=0||o.p<=0||!Number.isInteger(o.p)))err('oferta inválida');if(fx.length>400)err('efeitos acumulados',fx.length);if(P.party.length>PARTY||new Set(P.party).size!=P.party.length)err('grupo inválido');
 for(const b of team())if(!b.dead&&!dead&&near(b,P)>16)err('aliado perdido',b.n+' '+near(b,P));
 const s=[P.lv,P.q,P.on,P.seen.length,P.w,P.a,P.hd,P.bt,P.sl,P.open.length,P.pages.length,P.bosses.length,P.pd,!!P.pe,P.rl.length,P.ev,Object.keys(P.bk).reduce((s,k)=>s+bst(k),0)].join();if(s!=sig){const g=now-ultimo;if(g>pausa){pausa=g;pausaT=ultimo}sig=s;ultimo=now}
 if(P.x==ux&&P.y==uy&&P.kills==uk&&!dead){if((parado+=5)==180){err('parado 3 min',tarefa+' em '+P.x+','+P.y+' nv '+P.lv+' alvo '+(target?target.k+' '+target.x+','+target.y+' hp '+target.hp+' rota '+route(target.x,target.y,cl(P).rg).length:'-')+' caminho '+path.length+' '+JSON.stringify(path[0]||0)+' livres '+D4.filter(([a,b])=>free(P.x+a,P.y+b)).length+' t '+P.t+' perseguir '+chase);plano=null;alvoFora=null;path=[];travel(4,0);parado=0}}else parado=0;ux=P.x;uy=P.y;uk=P.kills}
let uk=0,tarefa='',mata={},perdidas=0,quedas={};
const _fall=fall;fall=(m,b)=>{const k=P.kills;_fall(m,b);if(P.kills>k)mata[m.k]=(mata[m.k]||0)+1};
// ---------- Andar ----------
const rota=f=>{const v=f[gi(P.x,P.y)]??65535;if(v==65535){if(path.length)return true;const n=flood(P.x,P.y,45);let b=null,bd=99;for(let j=-44;j<45;j++)for(let i=-44;i<45;i++){const d=n.at(P.x+i,P.y+j);if(d<bd&&d>0&&(f[gi(P.x+i,P.y+j)]??65535)<65535){bd=d;b=[P.x+i,P.y+j]}}if(!b){err('PRESO de verdade',P.x+','+P.y);return false}path=route(...b);return true}const s=D4.map(([a,b])=>[P.x+a,P.y+b]).filter(p=>(f[gi(...p)]??65535)<v&&!mobAt(...p));if(s.length)return tryStep(...s[0]);const c=D4.map(([a,b])=>[P.x+a,P.y+b]).find(p=>(f[gi(...p)]??65535)<v);if(c){path=[c];goal=null;for(let i=0;i<14;i++){const[x,y]=path[path.length-1],w=f[gi(x,y)],n=D4.map(([a,b])=>[x+a,y+b]).find(p=>(f[gi(...p)]??65535)<w);if(!n)break;path.push(n)}return true}const o=any(D4);return tryStep(P.x+o[0],P.y+o[1])};
let desvio=0;
function anda(x,y){if(P.t<1)return;if(Math.hypot(P.x,P.y)<150&&Math.hypot(x,y)<150){let id=null;CITIES.forEach((c,i)=>{if(c.x==x&&c.y==y)id='c'+i});REGIONS.forEach((c,i)=>{if(c.x==x&&c.y==y)id='r'+i});if(id)return rota(flow(id))}
 if(path.length)return;if(desvio-->0){const s=any(D4);for(let i=0;i<3;i++)tryStep(P.x+s[0],P.y+s[1]);return}
 const d=Math.hypot(x-P.x,y-P.y),k=Math.min(1,26/d);let gx=Math.round(P.x+(x-P.x)*k),gy=Math.round(P.y+(y-P.y)*k);for(let i=0;i<40&&!walk(gx,gy);i++){gx+=(Math.random()*5|0)-2;gy+=(Math.random()*5|0)-2}path=route(gx,gy);goal={x:gx,y:gy};if(!path.length)desvio=12}
const chegou=(o,r)=>Math.max(Math.abs(o.x-P.x),Math.abs(o.y-P.y))<=r;
// Pontos das 4 estradas que cruzam o mar
const via=ROADS.slice(-4).map(([a,b])=>{const p=pt(a),q=pt(b),d=Math.hypot(q.x-p.x,q.y-p.y),l=[];for(let i=0;i<=d;i+=4){const t=i/d,o=Math.sin(t*9.4)*Math.sin(t*Math.PI)*6;l.push([Math.round(p.x+(q.x-p.x)*t-(q.y-p.y)/d*o),Math.round(p.y+(q.y-p.y)*t+(q.x-p.x)/d*o)])}return{c:+a[1],l}});
function sai(o){const c=CITIES.map((c,i)=>[c,i]).filter(([c,i])=>i&&P.ways.some(w=>w.n==c.n)).sort((a,b)=>Math.hypot(a[0].x-o.x,a[0].y-o.y)-Math.hypot(b[0].x-o.x,b[0].y-o.y))[0];if(!c)return false;const v=via.find(v=>v.c==c[1]);const k=v.l.findIndex(p=>chegou({x:p[0],y:p[1]},4));if(k<0){if(!inimigo())travel(c[0].x+4,c[0].y);if(near(P,c[0])<14){path=route(...v.l[2]);if(!path.length)tryStep(P.x+any(D4)[0],P.y+any(D4)[1])}return true}let n=v.l.length-1;while(n>0&&!chegou({x:v.l[n][0],y:v.l[n][1]},4))n--;const g=v.l[Math.min(v.l.length-1,n+3)];path=route(...g);if(!path.length)tryStep(P.x+any(D4)[0],P.y);return true}
function marco(o){const w=P.ways.filter(w=>!inimigo()).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];if(w&&Math.hypot(w.x-o.x,w.y-o.y)+30<Math.hypot(P.x-o.x,P.y-o.y)){travel(w.x,w.y);return true}}
const inimigo=()=>mobs.some(m=>!m.dead&&m.angry&&now-m.angry<5000&&near(m,P)<9);
// ---------- Decisões ----------
let medo=0;// cada queda deixa mais cauteloso; passa com o tempo (1 a cada 10 min)
const forte=()=>P.lv+(P.party.length?2:0)+({dificuldade:4,competitivo:1}[perfil]||0)-Math.min(6,medo|0);
const melhor=()=>{let b=0;REGIONS.forEach((r,i)=>{if(r.lv[0]<=forte())b=i});return b};
const grupo={social:[0,1,2],personagem:[0,1],historia:[0,3],criativo:[0,3],competitivo:[3,1]}[perfil]||[];
const visto=new Map();let plano=null,fim=0,compra=0,alvoFora=null,volta=0;
function cidade(){if(P.party.length<Math.min(PARTY,grupo.length))for(const k of grupo.slice(P.party.length))invite(k);
 if(perfil!='dificuldade')buyTea(P,Math.max(0,8-P.tea));if(P.pd%3==1&&!P.ws)restyle(P,1+P.cls%2);for(let i=0;i<4;i++)for(const k of SLOTS)upgrade(P,k);for(const k of['en','pa','fo','pe'])if(P.g>400&&!(P.po[k]>0)&&!fed(k))brew(P,k);
 const falta={};for(const k of SLOTS){const u=nextUp(P,k),n=u.q-P.inv[u.m];falta[u.m]=(falta[u.m]||0)+u.q;if(n>0&&P.g>u.c+n*W.last[u.m]*1.3&&!book.some(o=>o.w<0&&o.g==u.m&&o.s=='b'))place(-1,u.m,'b',n,Math.ceil(W.last[u.m]*1.25))}
 GOODS.forEach((g,i)=>{const n=P.inv[i]-(falta[i]||0);if(n>4)place(-1,i,'s',n,Math.max(1,Math.round(W.last[i]*.95)))});for(const o of book.filter(o=>o.w<0&&Math.random()<.25))cancel(o);
 if(perfil=='comerciante')GOODS.forEach((g,i)=>{const m=W.hist[i].reduce((a,b)=>a+b)/W.hist[i].length;if(W.last[i]<m*.8&&P.g>200)place(-1,i,'b',Math.min(20,P.g/5/W.last[i]|0),W.last[i],true)});
 for(const k of SLOTS)upgrade(P,k);{const c=CITIES.findIndex(c=>near(c,P)<13);if(c>=0){const g=works()[c].g;if(!SLOTS.some(k=>nextUp(P,k).m==g))give(P,c,P.inv[g])}}}
function escolhe(){if(ev&&REGIONS[ev.r].lv[0]<=forte()&&ev.end-now>4*60e3&&(perfil!='comerciante'))return{t:'tinta',e:ev};const q=questOf(P.q),nv=q.R.lv[0]<=forte();const r=Math.random();
 if(!P.on||questDone()||!P.pe||askDone())return{t:'guia'};const pg=PAGES.findIndex((p,i)=>!P.pages.includes(i)&&regAt(p.x,p.y).lv[0]<=forte()-(i>9?0:1));if(pg>=0&&r<({historia:.6,explorador:.5,criativo:.4}[perfil]||.12))return{t:'pagina',p:PAGES[pg],i:pg};
 const gd=PAGES.findIndex((p,i)=>!P.bosses.includes(i)&&regAt(p.x,p.y).lv[1]+2<=P.lv-(P.party.length?1:4));if(gd>=0&&r>.75)return{t:'guardiao',p:PAGES[gd],i:gd};if(questDone())return{t:'guia'};
 if(P.tea<2&&P.g>60&&perfil!='dificuldade'||now-volta>25*60e3)return{t:'cidade'};
 if(perfil=='explorador'||perfil=='criativo'){const c=[...CITIES,...REGIONS.filter(r=>r.lv[0]<=forte()+2)].find((c,i)=>!P.seen.includes(c.id||'c'+CITIES.indexOf(c)));if(c)return{t:'ver',o:c};if(P.lv>=24&&r<.7)return{t:'fora'}}
 if(perfil=='comerciante'&&r<.4)return{t:'cidade'};
 if(REGIONS[P.pe.r].lv[0]<=forte()&&(!nv||r<.5))return{t:'caca',r:P.pe.r,k:P.pe.k};
 if(nv&&(perfil!='competitivo'||r<.6))return q.R.out?{t:'contrato',R:q.R,k:q.k}:{t:'caca',r:REGIONS.indexOf(q.R),k:q.k};
 return{t:P.lv>=34&&perfil=='dificuldade'&&r<.5?'fora':'caca',r:melhor()}}
function age(){if(dead||P.t<1)return;
 if(target)for(const k in P.po)if(BREW[k].t&&P.po[k]>0&&!Object.keys(P.bf).some(o=>BREW[o].k==BREW[k].k))drink(k);
 const pct=P.hp/mhp(P);if(pct<.45){if(P.cls==3)use(1);if(perfil!='dificuldade'||pct<.25)use(3)}
 else if(P.cls==3&&P.party.length&&P.mp>30&&team().some(b=>b.hp<mhp(b)*.6))use(1);
 const cerca=mobs.filter(m=>!m.dead&&near(m,P)<=(plano&&(['caca','fora','contrato','tinta'].includes(plano.t))?7:3)&&!m.foe&&(!m.m.boss||P.lv>m.m.lv+(P.party.length?0:6))&&(!m.m.ch||m.ink||P.lv>=m.m.lv+(P.party.length?0:2))&&m.m.lv<=forte()+6);
 if(target&&target.dead)target=null;
 if(!target){let m=cerca.filter(m=>m.angry&&now-m.angry<6000)[0]||(plano&&plano.k&&cerca.find(m=>m.k==plano.k))||(plano&&(plano.t=='caca'||plano.t=='contrato'||plano.t=='tinta')&&cerca[0]);if(m){target=m;chase=true;path=[];goal=null;alvoT=now}}
 if(target){if(near(target,P)<=6&&P.mp>cl(P).a.c&&P.cls!=3)use(1);if(target&&near(target,P)<=cl(P).rg+1)use(2);if(target&&now-alvoT>25000){target=null;chase=false;perdidas++;tryStep(P.x+any(D4)[0],P.y)}return}
 // baú por perto
 if(Math.random()<.05){for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++)if(ob(P.x+i,P.y+j)=='chest'&&!path.length){const s=D4.map(([a,b])=>[P.x+i+a,P.y+j+b]).filter(p=>walk(...p))[0];if(s){const r=s[0]==P.x&&s[1]==P.y?[]:route(...s);if(r.length||s[0]==P.x&&s[1]==P.y){path=[...r,[P.x+i,P.y+j]];return}}}}
 if(path.length)return;
 if(ev&&plano&&plano.t!='tinta'&&plano.t!='guia'&&now-(visto.get(ev)??-1)>0&&!visto.has(ev)){visto.set(ev,now);plano=null}
 if(!plano||now>fim){plano=escolhe();fim=now+6*60e3}
 tarefa=plano.t+(plano.r??'');
 if(plano.t=='guia'||plano.t=='cidade'){const c=CITIES.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(chegou(c,3)){if(questDone())questEnd();if(!P.on)questTake();if(askDone())askEnd();if(!P.pe)askTake();cidade();volta=now;plano=null;return}if(Math.hypot(P.x,P.y)>150&&marco(c))return;return anda(c.x,c.y)}
 if(plano.t=='tinta'){if(!ev||ev!=plano.e){plano=null;return}if(near(P,ev)>7){if(marco(ev))return;return anda(ev.x,ev.y)}if(!path.length)tryStep(P.x+any(D4)[0],P.y+any(D4)[1]);return}
 if(plano.t=='ver'){if(P.seen.includes(plano.o.id||'c'+CITIES.indexOf(plano.o))){plano=null;return}if(marco(plano.o))return;return anda(plano.o.x,plano.o.y)}
 if(plano.t=='pagina'){if(P.pages.includes(plano.i)){plano=null;return}const p=plano.p;if(near(P,p)<=1&&Math.abs(P.x-p.x)+Math.abs(P.y-p.y)==1){tryStep(p.x,p.y);return}if(marco(p))return;const R=REGIONS.find(r=>Math.hypot(r.x-p.x,r.y-p.y)<34);if(R&&Math.hypot(P.x-p.x,P.y-p.y)>34)return anda(R.x,R.y);const s=D4.map(([a,b])=>[p.x+a,p.y+b]).filter(q=>walk(...q)).map(q=>route(...q)).filter(q=>q.length)[0];if(s){path=s;return}return anda(p.x,p.y+1)}
 if(plano.t=='guardiao'){if(P.bosses.includes(plano.i)){plano=null;return}const p=plano.p,m=mobs.find(m=>m.pg==plano.i&&!m.dead);if(m&&near(m,P)<=9){target=m;chase=true;alvoT=now+60e3;return}if(marco(p))return;const R=REGIONS.find(r=>Math.hypot(r.x-p.x,r.y-p.y)<34);if(R&&Math.hypot(P.x-p.x,P.y-p.y)>34)return anda(R.x,R.y);const s=route(p.x,p.y+1);if(s.length){path=s;return}return anda(p.x,p.y+1)}
 if(plano.t=='caca'){const R=REGIONS[plano.r];if(regAt(P.x,P.y)==R&&Math.hypot(P.x-R.x,P.y-R.y)<28&&!inTown(P.x,P.y)){const a=now/9000+P.x*.01,x=Math.round(R.x+Math.cos(a)*14),y=Math.round(R.y+Math.sin(a)*14);if(walk(x,y)){path=route(x,y);goal={x,y}}if(!path.length){const s=any(D4);tryStep(P.x+s[0],P.y+s[1])}return}if(marco(R))return;return anda(R.x,R.y)}
 if(plano.t=='contrato'){const R=plano.R;if(Math.hypot(P.x-R.x,P.y-R.y)<34){const a=now/9000,x=Math.round(R.x+Math.cos(a)*16),y=Math.round(R.y+Math.sin(a)*16);if(walk(x,y)){path=route(x,y);goal={x,y}}if(!path.length)tryStep(P.x+any(D4)[0],P.y+any(D4)[1]);return}if(marco(R))return;if(Math.hypot(P.x,P.y)<172){if(!sai(R))plano={t:'ver',o:CITIES[1+(P.q%4)]};return}return anda(R.x,R.y)}
 if(plano.t=='fora'){if(!alvoFora||chegou(alvoFora,4)||now>alvoFora.t){const d=Math.hypot(P.x,P.y);if(d<150){const c=any(CITIES.slice(1).filter(c=>P.ways.some(w=>w.n==c.n)));if(!c){plano={t:'ver',o:CITIES[1]};return}travel(c.x+4,c.y);const e=ROADS.find(r=>r[0]=='c'+CITIES.indexOf(c)&&Array.isArray(r[1]))[1];alvoFora={x:e[0],y:e[1],t:now+15*60e3};sai(alvoFora);return}
   else{const cx=Math.floor(P.x/CELL),cy=Math.floor(P.y/CELL);let b=null;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const r=outer(cx+i,cy+j);if(Math.hypot(r.x,r.y)>165&&!P.seen.includes(r.id)&&r.lv[0]<=forte()+3&&(!b||Math.random()<.4))b=r}if(!b){plano=null;return}alvoFora={x:b.x,y:b.y,t:now+8*60e3}}}
  if(Math.hypot(P.x,P.y)<172&&Math.hypot(alvoFora.x,alvoFora.y)>160){if(!sai(alvoFora))plano=null;return}anda(alvoFora.x,alvoFora.y)}}
let alvoT=0,seg=0,_dead=0;const total=horas*H;
try{while(now<total){age();tick(DT);medo=Math.max(0,medo-DT/6e5);if(dead&&!_dead){const r=regAt(P.x,P.y).n;quedas[r]=(quedas[r]||0)+1;medo=Math.min(8,medo+1);plano=null}_dead=dead;niveis[P.lv]??=now;if((seg+=DT)>=5000){seg=0;confere()}
 while(marcos.length&&now>=marcos[0]*H-DT){const h=marcos.shift(),av=bots.reduce((s,b)=>s+b.lv,0)/bots.length;fotos.push([h+'h','nv '+P.lv,'arma '+P.w,'peças '+[P.a,P.hd,P.bt,P.sl].join('/'),'missão '+P.q,P.seen.length+' lugares',P.pages.length+' páginas',P.pd+' pedidos',P.rl.length+' relíquias',P.ev+' manchas',workSum()+' obras',P.bosses.length+' guardiões',P.won.length+' títulos',P.deaths+' quedas',P.g+' moedas','bots nv '+av.toFixed(1)].join(', '))}}}catch(e){err('EXCEÇÃO '+e.message,e.stack.split('\\n').slice(1,4).join(' '))}
if(now-ultimo>pausa){pausa=now-ultimo;pausaT=ultimo}
log('== '+perfil+' ('+CLS[P.cls].n+', '+P.party.length+' no grupo) em '+((Date.now()-T0)/1000|0)+' s reais');for(const f of fotos)log('  '+f);
log('  tempo por nível (min):',Object.entries(niveis).filter(([l])=>[5,10,15,20,25,30,35,40,50,60].includes(+l)).map(([l,t])=>l+'='+Math.round(t/60000)).join(' '));
log('  abates',P.kills,JSON.stringify(mata),'| baús',P.open.length,'| mais longe',P.far,'| maior espera sem novidade',Math.round(pausa/60000)+' min às '+(pausaT/H).toFixed(1)+'h | alvos perdidos',perdidas);
log('  quedas em',JSON.stringify(quedas),'| moedas no mundo',money(),'| preços',W.last.join(' '));
if(erros.size){for(const[k,e]of erros)log('  ERRO',k,'x'+e.n,'| 1º às',e.t+'h:',e.x);falhou()}else log('  sem erros');
`,{perfil:quais[0],horas,log:console.log,Date,Math,console,falhou:()=>process.exitCode=1});
}
