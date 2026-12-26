// 20 colaboradores jogam o jogo real, no navegador, com o relógio de verdade (1 s de jogo = 1 s).
// node test/colaboradores.js <pasta de saída> [minutos desta sessão] [nível final]
// Pode parar e continuar: o progresso de cada um fica na pasta de saída. Precisa do Playwright.
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const OUT=path.resolve(process.argv[2]||'saida'),MIN=+(process.argv[3]||110),META=+(process.argv[4]||20),RAIZ=path.join(__dirname,'..');
fs.mkdirSync(path.join(OUT,'clipes'),{recursive:true});
const PF=['competitivo','criativo','historia','personagem','dificuldade','explorador','comerciante','social'];
const NOMES=['Bravo','Lume','Sete','Nanquim','Rocha','Vento','Cobre','Maré','Trovão','Aurora','Prólogo','Fita','Ferro','Rumo','Prata','Brisa','Faísca','Cedro','Neblina','Farol'];
// 20 jogadores: 8 perfis, 4 classes (5 de cada) e 3 tamanhos de tela
const JOG=NOMES.map((n,i)=>({i,n,pf:PF[i%8],cls:(i+(i/4|0))%4,tela:['celular','pc','tablet','pc'][i%4]}));
const TELA={celular:{width:390,height:844},tablet:{width:820,height:1100},pc:{width:1280,height:720}};
// Mesmas decisões do teste acelerado: o trecho é lido de lá
const fonte=fs.readFileSync(path.join(__dirname,'jogadores.js'),'utf8'),corte=(a,b)=>fonte.slice(fonte.indexOf(a),fonte.indexOf(b));
const cerebro=corte('const erros=','let alvoT=0,seg=0').replace(/\\\\/g,'\\');
const agente=`(()=>{const perfil=window.__pf,H=3600e3;let alvoT=0;${cerebro}
let ant=performance.now(),acc=0,seg=0,quadro=0,medoT=0,morto=0;window.__draw=false;window.__real=0;window.__jogo=0;window.__cap=0;
const abre=onRead;onRead=(i,nw)=>{abre(i,nw);setTimeout(()=>{if(!$('pan').hidden)hide()},4500)};
loop=()=>{};// o laço do jogo é trocado por este, que conta o tempo real sem perder nem ganhar nada
const _press=onSale;setInterval(()=>{const t=performance.now();let d=t-ant;ant=t;window.__real+=d;last=t;real=t;
 while(d>0){const s=Math.min(50,d);d-=s;const n0=now;tick(s);window.__jogo+=now-n0;acc+=s;if(acc>=100){acc-=100;if(!paused){age();medo=Math.max(0,medo-100/6e5)}}
  if(dead&&!morto){medo=Math.min(8,medo+1);const r=regAt(P.x,P.y).n;quedas[r]=(quedas[r]||0)+1;plano=null}morto=dead;seg+=s;if(seg>=5000){seg=0;if(!paused)confere()}}
 if(!window.__draw){if(++quadro%100==0){draw();hud()}}},50);
let hudT=0;const pinta=t=>{if(window.__draw){real=t;draw();if(t-hudT>90){hudT=t;hud()}}requestAnimationFrame(pinta)};requestAnimationFrame(pinta);
window.__estado=()=>{const m=target&&!target.dead?target:null,perto=ev?near(P,ev):999,g=m&&m.pg!=null;let cena='caminho',nota=1;
 if(paused){cena='pagina';nota=6}else if(dead){cena='queda';nota=4}
 else if(ev&&perto<=10&&ev.w==2&&inks().length){cena='borrao';nota=10}else if(g){cena='guardiao';nota=9}else if(ev&&perto<=10&&inks().length){cena='mancha';nota=8}
 else if(P.xp/need(P.lv)>.995&&m){cena='nivel';nota=8}else if(m&&m.m.ch){cena='campeao';nota=7}else if(m&&P.party.length&&mobs.filter(x=>!x.dead&&x.angry&&now-x.angry<4000&&near(x,P)<7).length>=3){cena='grupo';nota=5}
 else if(m){cena='caca';nota=2}else if(inTown(P.x,P.y)){cena='cidade';nota=2}
 return{cena,nota,lugar:cityAt(P.x,P.y)>=0?CITIES[cityAt(P.x,P.y)].n:regAt(P.x,P.y).n,lv:P.lv,xp:P.xp/need(P.lv),w:P.w,a:P.a,g:P.g,k:P.kills,d:P.deaths,q:P.q,pd:P.pd,pg:P.pages.length,gd:P.bosses.length,rl:P.rl.length,ev:P.ev,won:P.won.length,seen:P.seen.length,ob:workSum(),bots:bots.reduce((s,b)=>s+b.lv,0)/bots.length,preco:[...W.last],real:window.__real,jogo:window.__jogo,quedas,mata,pausa:Math.round(pausa/60000),erros:[...erros].map(([k,e])=>[k,e.n,e.x])}}})()`;
const arq=i=>path.join(OUT,`jogador${i}.json`),le=i=>{try{return JSON.parse(fs.readFileSync(arq(i)))}catch{return{hist:{},real:0,jogo:0,sess:0,clipes:{},quedas:{},mata:{},erros:{},falhas:[],pausa:0,serie:[]}}};
const grava=(f,d)=>{fs.writeFileSync(f+'.tmp',JSON.stringify(d));fs.renameSync(f+'.tmp',f)};
const TIPOS={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(RAIZ,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(RAIZ)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TIPOS[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
const soma=(a,b)=>{const o={...a};for(const k in b)o[k]=(o[k]||0)+b[k];return o};
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${srv.address().port}/`;
 const b=await chromium.launch({args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--mute-audio']}),T0=Date.now(),vivos=[];
 for(const j of JOG){const s=j.s=le(j.i);if(s.fim)continue;const x=await b.newContext({viewport:TELA[j.tela],hasTouch:j.tela!='pc',serviceWorkers:'block'}),p=j.p=await x.newPage();
  p.on('pageerror',e=>s.falhas.push([new Date().toISOString(),e.message.slice(0,300)]));p.on('crash',()=>s.falhas.push([new Date().toISOString(),'a página caiu']));
  await p.addInitScript(d=>{window.__pf=d.pf;if(!sessionStorage.z){sessionStorage.z=1;if(d.save)localStorage['infinda-v1']=d.save}},{pf:j.pf,save:s.save});
  await p.goto(url);if(!s.save){await p.click(`[data-do=cls-${j.cls}]`);await p.evaluate(j=>{P.nm=cleanName(j.n);P.hat=j.i%6;P.sk=j.i%4;P.hard=j.pf=='dificuldade'},{n:j.n,i:j.i,pf:j.pf});s.inicio=new Date().toISOString()}
  await p.addScriptTag({content:agente});j.cdp=await x.newCDPSession(p);j.r0=s.real;j.g0=s.jogo;j.q0=s.quedas;j.m0=s.mata;s.sess++;vivos.push(j)}
 console.log(new Date().toISOString(),'jogando:',vivos.length);
 const tipo={};let gravando=0,parar=false,ultimoSave=0,ultimoLog=0;
 async function clipe(j,e,seg=9){gravando++;const id=`${String(Date.now())}_${j.i}_${e.cena}`,dir=path.join(OUT,'clipes',id);fs.mkdirSync(dir);const q=[];let n=0;const f=m=>{const nome=String(n++).padStart(4,'0')+'.jpg';q.push([nome,m.metadata.timestamp]);fs.writeFile(path.join(dir,nome),Buffer.from(m.data,'base64'),()=>{});j.cdp.send('Page.screencastFrameAck',{sessionId:m.sessionId}).catch(()=>{})};
  try{await j.p.evaluate(()=>{window.__draw=true});j.cdp.on('Page.screencastFrame',f);await j.cdp.send('Page.startScreencast',{format:'jpeg',quality:88,everyNthFrame:2});await new Promise(r=>setTimeout(r,seg*1000));await j.cdp.send('Page.stopScreencast');const d=await j.p.evaluate(()=>{window.__draw=false;return __estado()});
   grava(path.join(dir,'info.json'),{jog:j.n,i:j.i,pf:j.pf,cls:j.cls,tela:j.tela,cena:e.cena,nota:e.nota,lugar:e.lugar,lv:e.lv,lvFim:d.lv,mortes:d.d-e.d,horas:j.s.real/36e5,quadros:q});j.s.clipes[e.cena]=(j.s.clipes[e.cena]||0)+1;j.ult=Date.now();tipo[e.cena]=(tipo[e.cena]||0)+1}catch(x){j.s.falhas.push([new Date().toISOString(),'clipe: '+x.message.slice(0,200)])}finally{j.cdp.off('Page.screencastFrame',f);gravando--}}
 const fim=async()=>{for(const j of vivos)if(j.p)try{j.s.save=await j.p.evaluate(()=>{onSave();return localStorage['infinda-v1']});grava(arq(j.i),j.s)}catch(x){j.s.falhas.push([new Date().toISOString(),'gravar: '+x.message.slice(0,200)]);grava(arq(j.i),j.s)}};
 process.on('SIGTERM',()=>parar=true);process.on('SIGINT',()=>parar=true);
 while(!parar&&Date.now()-T0<MIN*60e3&&vivos.some(j=>j.p)){await new Promise(r=>setTimeout(r,3000));const est=[];
  for(const j of vivos)if(j.p){let e;try{e=await j.p.evaluate(()=>__estado())}catch(x){j.s.falhas.push([new Date().toISOString(),'estado: '+x.message.slice(0,200)]);if(++j.ruim>5){j.p=null}continue}j.ruim=0;const s=j.s;j.e=e;s.real=j.r0+e.real;s.jogo=j.g0+e.jogo;s.e=e;s.quedas=soma(j.q0,e.quedas);s.mata=soma(j.m0,e.mata);s.pausa=Math.max(s.pausa,e.pausa);for(const[k,n,x]of e.erros)s.erros[s.sess+' '+k]=[n,x];for(let l=1;l<=e.lv;l++)s.hist[l]??=Math.round(s.real/1000);
   if(e.lv>=META&&!s.fim){s.fim=new Date().toISOString();await clipe(j,{...e,cena:'chegada',nota:10},7);s.save=await j.p.evaluate(()=>{onSave();return localStorage['infinda-v1']}).catch(()=>s.save);grava(arq(j.i),s);console.log(s.fim,j.n,'chegou ao nível',e.lv,'em',(s.real/36e5).toFixed(2),'h');await j.p.context().close().catch(()=>{});j.p=null;continue}
   est.push([j,e])}
  // Um clipe por vez, preferindo cenas raras e quem apareceu menos
  if(!gravando){const c=est.map(([j,e])=>{const v=j.s.clipes[e.cena]||0,tot=Object.values(j.s.clipes).reduce((a,b)=>a+b,0);return[e.nota-v*2.5-tot*.35-(tipo[e.cena]||0)*.12-(Date.now()-(j.ult||0)<6e5?5:0),j,e]}).sort((a,b)=>b[0]-a[0])[0];if(c&&c[0]>.8)clipe(c[1],c[2])}
  if(Date.now()-ultimoSave>60e3){ultimoSave=Date.now();for(const j of vivos)if(j.e)j.s.serie.push([Math.round(j.s.real/1000),j.e.lv,+j.e.xp.toFixed(3),j.e.g,j.e.d]);await fim()}
  if(Date.now()-ultimoLog>6e5){ultimoLog=Date.now();console.log(new Date().toISOString(),JOG.map(j=>j.n+' '+(j.s.e?.lv??1)+(j.s.fim?'✓':'')).join(' | '))}}
 while(gravando)await new Promise(r=>setTimeout(r,500));await fim();await b.close();srv.close();console.log(new Date().toISOString(),'sessão encerrada; faltam',JOG.filter(j=>!j.s.fim).length)})().catch(e=>{console.error(e);process.exit(1)});
