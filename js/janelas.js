'use strict';
const nf=n=>Math.round(n).toLocaleString('pt-BR'),dec=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1});
let msgT;say=(t,ms=2600)=>{$('msg').textContent=t;$('msg').style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>$('msg').style.opacity=0,ms)};
let view=null,held=false;// view: função que redesenha a janela aberta
function show(html){if(!paused)$('box').scrollTop=0;paused=true;joy=null;$('nub').style.transform='';keys={};const s=$('box').scrollTop;$('box').innerHTML=html;$('pan').hidden=false;$('box').scrollTop=s}
function hide(){paused=false;view=null;$('pan').hidden=true;onSave()}
const go=v=>{view=v;v();$('box').scrollTop=0};
const BACK='<button class="btn ghost wide" data-do="x">Voltar ao jogo</button>';
const tabs=t=>`<div class="tabs">${[['bag','Bolsa'],['mkt','Mercado'],['rank','Ranking']].map(([k,n])=>`<button data-do="${k}" class="${k==t?'on':''}">${n}</button>`).join('')}</div>`;
onTalk=id=>{if(id=='bento')return go(shop);const q=QUEST[P.q];
 if(!q)return show(`<h2>Nilce</h2><p>Dá para ver a luz daqui. A vila inteira agradece. O Polvo ainda volta de vez em quando, e o mercado não para.</p>${BACK}`);
 if(P.on&&P.qn>=q.q){P.g+=q.g;P.q++;P.on=false;P.qn=0;gain(q.xp);return show(`<h2>Missão cumprida</h2><p>Você recebeu ${nf(q.g)} moedas e ${nf(q.xp)} de experiência.</p>${QUEST[P.q]?'<button class="btn wide" data-do="talk">Próxima missão</button>':''}${BACK}`)}
 show(`<h2>Nilce</h2><p>${q.t}</p><p><b>Recompensa:</b> ${nf(q.g)} moedas e ${nf(q.xp)} de experiência</p>${P.on?`<p>Progresso: ${P.qn} de ${q.q}</p>`:'<button class="btn wide" data-do="take">Aceitar missão</button>'}${BACK}`)};
function shop(){const it=(k,u)=>{const n=nextUp(P,k);return`<div class="row"><div><b>${n.n}</b><small>${u} ${gearVal(k,P[k])} → ${n.v}. Pede ${n.q} ${GOODS[n.m].n} (você tem ${P.inv[n.m]}).</small></div><button class="btn" data-do="up-${k}" ${canUp(P,k)?'':'disabled'}>${nf(n.c)} moedas</button></div>`};
 show(`<h2>Loja do Bento</h2><p>Você tem ${nf(P.g)} moedas. Material que faltar se compra no mercado.</p><div class="row"><div><b>Chá de folha amarga</b><small>Recupera 45% da vida. Você tem ${P.tea}.</small></div><button class="btn" data-do="tea" ${P.g<TEA?'disabled':''}>${TEA} moedas</button></div>${it('w','Ataque')}${it('a','Defesa')}<button class="btn ghost wide" data-do="mkt">Abrir mercado</button>${BACK}`)}
function bag(){show(`${tabs('bag')}<div class="nums">${[['Ataque',atkOf(P)],['Defesa',defOf(P)],['Vida',mhp(P)],['Fôlego',mmp(P)],['Vitórias',P.kills],['Derrotas',P.deaths]].map(([a,b])=>`<div><b>${dec(b)}</b>${a}</div>`).join('')}</div><p>Faltam ${nf(need(P.lv)-P.xp)} de experiência para o nível ${P.lv+1}.</p><div class="row"><div><b>${gearName('w',P.w)}</b><small>Arma, ataque ${gearVal('w',P.w)}</small></div></div><div class="row"><div><b>${gearName('a',P.a)}</b><small>Roupa, defesa ${gearVal('a',P.a)}</small></div></div>
<div class="row"><div><b>Como jogar</b><small>Toque no chão para andar, numa criatura para caçar ou numa pessoa da vila para conversar. No teclado: WASD e teclas 1 a 4.</small></div></div>${BACK}<button class="btn ghost wide" data-do="new">Recomeçar do zero</button>`)}
function market(){const ord=book.filter(o=>o.w<0);show(`${tabs('mkt')}<div class="nums"><div><b>${nf(money())}</b>moedas no mundo</div><div><b>${nf(W.trades)}</b>negócios</div><div><b>${nf(W.vol)}</b>moedas giradas</div></div>
${GOODS.map((g,i)=>{const d=(W.last[i]/W.hist[i][0]-1)*100;return`<button class="row good" data-do="g-${i}"><div class="dot" style="background:${g.c}"></div><div><b>${g.n}</b><small>Você tem ${P.inv[i]}</small></div><div class="pr">${W.last[i]}<small>${d>=0?'+':''}${dec(d)}%</small></div></button>`}).join('')}
${ord.length?`<h3 style="margin-top:14px">Suas ofertas</h3>${ord.map(o=>`<div class="row"><div><b>${o.s=='s'?'Vende':'Compra'} ${o.q} ${GOODS[o.g].n}</b><small>a ${o.p} cada</small></div><button class="btn ghost" data-do="c-${o.id}">Cancelar</button></div>`).join('')}`:''}
${W.log.length?`<div class="book"><h3>Últimos negócios</h3><div>${W.log.slice(0,5).map(l=>`<div><span>${l[0]} comprou ${l[3]} ${GOODS[l[2]].n} de ${l[1]}</span><b>${l[4]}</b></div>`).join('')}</div></div>`:''}${BACK}`)}
let of={p:1,q:1};
const good=i=>()=>{const a=best(i,'s'),b=best(i,'b'),h=W.hist[i],mx=Math.max(...h,W.last[i])*1.15,mn=Math.min(...h,W.last[i])*.85,all=[...h,W.last[i]],pt=all.map((v,x)=>`${(x/(all.length-1||1)*300).toFixed(1)},${(90-(v-mn)/(mx-mn||1)*84).toFixed(1)}`).join(' ');
 const side=(t,l)=>`<div><h3>${t}</h3>${l.slice(0,4).map(o=>`<div><span>${o.q}x ${nameOf(o.w)}</span><b>${o.p}</b></div>`).join('')||'<div>Nenhuma oferta</div>'}</div>`;
 show(`${tabs('mkt')}<h2>${GOODS[i].n}</h2><p>Último preço ${W.last[i]}. Você tem ${P.inv[i]} e ${nf(P.g)} moedas.</p><svg class="ch" viewBox="0 0 300 96" preserveAspectRatio="none" role="img" aria-label="Histórico de preço"><polyline points="${pt}" fill="none" stroke="#ffd23f" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><small>Mínima ${Math.min(...all)}, máxima ${Math.max(...all)} no período</small>
<div class="book two">${side('Vendendo',a)}${side('Comprando',b)}</div>
<div class="stepper"><span>Quantidade</span><button data-do="q-">−</button><b>${of.q}</b><button data-do="q+">+</button></div><div class="stepper"><span>Preço de cada</span><button data-do="p-">−</button><b>${of.p}</b><button data-do="p+">+</button></div>
<div class="two"><button class="btn" data-do="buy-${i}" ${P.g<of.p*of.q?'disabled':''}>Comprar</button><button class="btn" data-do="sell-${i}" ${P.inv[i]<of.q?'disabled':''}>Vender</button></div>
<p><small>O que casar com uma oferta fecha na hora, no melhor preço. O resto fica anunciado. Quem vende paga ${TAX*100}% de taxa.</small></p>${BACK}`)};
function ranking(){const all=[...bots,{...P,n:'Você',me:1}].sort((a,b)=>b.lv-a.lv||b.xp-a.xp),i=all.findIndex(b=>b.me),av=bots.reduce((s,b)=>s+b.lv,0)/bots.length,l=all.map((b,n)=>[b,n]).filter(([,n])=>n<10||Math.abs(n-i)<3);
 show(`${tabs('rank')}<div class="nums"><div><b>${i+1}º</b>sua posição</div><div><b>${dec(av)}</b>nível médio</div><div><b>${bots.length}</b>bots no mundo</div></div>${l.map(([b,n])=>`<div class="row ${b.me?'me':''}"><div class="pos">${n+1}º</div><div><b>${b.n}</b><small>${gearName('w',b.w)}, ${nf(b.g)} moedas</small></div><b class="k" style="flex:none;font-size:22px">Nível ${b.lv}</b></div>`).join('')}${BACK}`)}
onSale=(b,s,g,q,p)=>{if(!paused)say(s<0?`Vendeu ${q} ${GOODS[g].n} a ${p}`:`Comprou ${q} ${GOODS[g].n} a ${p}`)};
$('pan').onpointerdown=()=>held=true;for(const e of['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>held=false,60));
setInterval(()=>{if(view&&view!=bag&&!held&&!$('pan').hidden)view()},1200);
$('pan').onclick=e=>{if(e.target==$('pan'))return hide();const b=e.target.closest('[data-do]');if(!b)return;const d=b.dataset.do,[k,v]=[d.split('-')[0],d.slice(d.indexOf('-')+1)];
 if(d=='x')return hide();if(d=='talk')return onTalk('nilce');if(d=='bag')return go(bag);if(d=='mkt')return go(market);if(d=='rank')return go(ranking);
 if(d=='take'){P.on=true;P.qn=0;hide();return say(ZONES[MOB[QUEST[P.q].k].z].n+' marcado no mapa')}
 if(d=='tea')buyTea(P,1);if(k=='up')upgrade(P,v);if(k=='g'){of={p:W.last[+v],q:Math.max(1,Math.min(10,P.inv[+v]))};return go(good(+v))}
 if(k=='c'){const o=book.find(o=>o.id==v&&o.w<0);if(o)cancel(o)}
 if(d=='q-')of.q=Math.max(1,of.q-1);if(d=='q+')of.q++;if(d=='p-')of.p=Math.max(1,of.p-1);if(d=='p+')of.p++;
 if(k=='buy')place(-1,+v,'b',of.q,of.p);if(k=='sell')place(-1,+v,'s',of.q,of.p);
 if(d=='new'){b.textContent='Apagar tudo, inclusive os bots? Toque de novo';b.dataset.do='wipe';return}
 if(d=='wipe'){boot(null);hide();return say('Fale com Nilce')}
 if(view)view()};
$('bag').onclick=()=>go(bag);$('mkt').onclick=()=>go(market);$('rank').onclick=()=>go(ranking);
