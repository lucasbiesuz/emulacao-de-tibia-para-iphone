// Roda o mundo sem tela: node test/simulacao.js
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=['dados','mapa','economia','mundo'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInNewContext(src+`
P=fresh();still(P);bots=Array.from({length:NBOTS},(_,i)=>newBot(i));W=newWorld();
const av=k=>bots.reduce((s,b)=>s+b[k],0)/bots.length,row=t=>log(t.padEnd(12),'nível',av('lv').toFixed(1),'| arma',av('w').toFixed(1),'| moedas',money(),'| negócios',W.trades,'| ofertas',book.length,'| preços',W.last.join(' '));
const ok=()=>{assert(new Set(bots.map(b=>b.n)).size==200);for(const b of[P,...bots])assert(b.g>=0&&Number.isInteger(b.g)&&b.inv.every(n=>n>=0&&Number.isInteger(n)),'conta inválida');assert(book.every(o=>o.q>0&&o.p>0))};
for(const z of[1,2,3,4])assert(reach.has(ZONES[z].y*N+ZONES[z].x)||z==4,'zona isolada');
// conservação: um negócio não cria moedas nem material, só tira a taxa
P.g=1000;P.inv=[50,0,0,0,0,0];bots[0].g=1000;const m0=money(),c0=P.inv[0]+bots[0].inv[0];
place(-1,0,'s',10,7);assert(place(0,0,'b',10,9)==10);assert.equal(P.inv[0]+bots[0].inv[0],c0);assert.equal(money(),m0-W.tax);assert.equal(W.last[0],7);
place(-1,0,'b',5,3);cancel(book.find(o=>o.w<0));assert.equal(money(),m0-W.tax);ok();P=fresh();still(P);W=newWorld();
row('início');for(let i=0;i<30;i++)awayMinute(i);ok();row('30 min fora');
spawn();placeBots();let k0=mobs.filter(m=>m.dead).length,kills=0;const f0=botGain;botGain=(b,m)=>{kills++;return f0(b,m)};
const a=Date.now();for(let i=1;i<=30;i++){for(let j=0;j<1200;j++)tick(50);if(i%10==0){ok();row(i+' min vivo')}}
log('abates por bot por minuto:',(kills/200/30).toFixed(2),'| custo por tick de 50 ms:',((Date.now()-a)/36000).toFixed(3),'ms');
log('estados',JSON.stringify(bots.reduce((o,b)=>(o[b.dead?'morto':b.st]=(o[b.dead?'morto':b.st]||0)+1,o),{})));
assert(W.trades>200,'mercado parado');
for(const lv of[5,10,15,20]){P.lv=lv;const n0=W.trades;const t=Date.now();for(let i=0;i<480;i++)awayMinute(i);ok();row('+8 h, nv '+lv);assert(W.trades-n0>1000,'mercado parou');if(lv==5)log('8 h fora em',Date.now()-t,'ms')}
`,{log:console.log,assert,Date,Math,console});
console.log('tudo certo');
