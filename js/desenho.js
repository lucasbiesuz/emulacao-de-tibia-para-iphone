'use strict';
const $=i=>document.getElementById(i),cv=$('game'),c=cv.getContext('2d');
// ---------- Desenho (casas de 48 unidades) ----------
let VW=0,VH=0,T=48,dpr=1;const cache={};
function size(){dpr=Math.min(3,devicePixelRatio||1);VW=cv.clientWidth;VH=cv.clientHeight;cv.width=VW*dpr;cv.height=VH*dpr;T=Math.round(Math.max(36,Math.min(60,Math.min(VW/9.5,VH/9))));for(const k in cache)delete cache[k]}
const el=(g,x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const rr=(g,x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const ln=(g,p,w,s)=>{g.strokeStyle=s;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>q.length==4?g.quadraticCurveTo(...q):i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
const poly=(g,p,f)=>{g.fillStyle=f;g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath();g.fill()};
function spr(k,w,h,fn){if(!cache[k]){const o=document.createElement('canvas'),s=T*dpr/48;o.width=Math.ceil(w*s);o.height=Math.ceil(h*s);const g=o.getContext('2d');g.scale(s,s);fn(g);cache[k]=o}return cache[k]}
const GR={mud:['#8a4f40','#9c5d49','#6f3b33'],salt:['#f0c9bd','#f8ddd0','#cf9c94'],reef:['#5b6f86','#6b8198','#43536a'],wood:['#c98545','#dc9b57','#8a5429']};
function ground(k,v){return spr('g'+k+v,48,48,g=>{const[a,b,d]=GR[k];g.fillStyle=a;g.fillRect(0,0,49,49);
 if(k=='wood')for(let i=0;i<4;i++){g.fillStyle=i%2^v%2?a:b;g.fillRect(0,i*12,49,11);g.fillStyle=d;g.fillRect(0,i*12+11,49,1.5);el(g,6+(v*13+i*17)%36,i*12+5,1.4,1.4,d)}
 else for(let i=0;i<5;i++){const x=h2(i,v,1)*40+4,y=h2(i,v,2)*40+4;if(k=='mud')el(g,x,y,5+i,2.5,i%2?b:d+'88');if(k=='salt')poly(g,[[x-5,y],[x,y-4],[x+5,y],[x,y+3]],i%2?b:d+'77');if(k=='reef')i%2?el(g,x,y,6,3.5,b):ln(g,[[x-6,y],[x,y+3],[x+5,y-1]],1.5,d)}})}
const OBJ={
 tree:g=>{el(g,34,82,26,7,'#0004');for(const s of[-1,1]){ln(g,[[34,50],[34+s*10,62,34+s*18,82]],5,'#4a1f26');ln(g,[[34,56],[34+s*4,68,34+s*8,84]],4,'#652c30')}ln(g,[[34,58],[34,28]],9,'#652c30');el(g,34,28,30,20,'#125a45');el(g,24,22,19,14,'#1d7d58');el(g,45,19,17,12,'#1d7d58');el(g,27,15,14,8,'#38a56b');el(g,46,14,8,4.5,'#38a56b')},
 pile:g=>{el(g,34,82,25,7,'#7a3a4444');poly(g,[[8,82],[22,50],[34,38],[48,54],[60,82]],'#fff6ee');poly(g,[[34,38],[48,54],[60,82],[36,82]],'#e3b3ac');poly(g,[[22,50],[34,38],[30,60]],'#fff')},
 rock:g=>{el(g,34,82,26,7,'#0004');rr(g,10,48,48,34,14,'#35445c');rr(g,12,44,36,30,14,'#7088a2');for(const[x,y,h]of[[22,46,26],[32,44,36],[43,48,22]]){ln(g,[[x,y],[x-2,y-h]],7,'#c93f5c');ln(g,[[x,y-h*.5],[x+8,y-h*.8]],5,'#c93f5c');el(g,x-3,y-h,3,3,'#ff8d92')}},
 house:g=>{el(g,34,84,34,7,'#0005');rr(g,8,42,52,40,3,'#1f8a84');g.fillStyle='#146660';g.fillRect(42,42,18,40);rr(g,27,56,14,26,2,'#3a1526');rr(g,12,52,10,11,2,'#ffd23f');rr(g,47,52,9,11,2,'#ffd23f');poly(g,[[2,46],[16,16],[52,16],[66,46]],'#e0593f');poly(g,[[52,16],[66,46],[44,46],[40,16]],'#b23b31');ln(g,[[8,34],[60,34]],2,'#8f2a29')},
 light:g=>{el(g,34,84,26,8,'#0005');poly(g,[[18,84],[25,0],[43,0],[50,84]],'#fff0dc');poly(g,[[38,0],[43,0],[50,84],[38,84]],'#d9b99a');for(const y of[14,44,70])poly(g,[[24-y*.07,y],[44+y*.07,y],[45+y*.08,y+12],[23-y*.08,y+12]],'#d9413a')}};
const oSpr=k=>spr('o'+k,68,92,OBJ[k]);
const eye=(g,x,y,r=3)=>{el(g,x,y,r,r,'#fff');el(g,x+r*.3,y,r*.5,r*.55,'#1d0913')};
// cada criatura: origem no centro da base; w = balanço
const HATS=[['#ffd23f','#e0a23f'],['#4fd0d8','#2a98a4'],['#ff8d92','#d25a68'],['#fff0dc','#d9b99a'],['#9b7ad8','#6f50ab']],SKIN=['#a9683f','#7c4a32','#d59a6c','#efc19a'];
const ART={
 lodo:(g,w)=>{for(const s of[-1,1]){for(let i=0;i<3;i++)ln(g,[[s*9,-8],[s*(17+i*2),-12+i*4+w*s],[s*(19+i),-1+i]],3,'#4b2a1c');ln(g,[[s*12,-14],[s*19,-22-w]],5,'#a35a2c');el(g,s*20,-26-w,7,6,'#d37a34');poly(g,[[s*18,-27-w],[s*26,-34-w],[s*24,-25-w]],'#8a4f40')}el(g,0,-13,16,11,'#a35a2c');el(g,-3,-16,11,6,'#d37a34');for(const s of[-1,1]){ln(g,[[s*5,-20],[s*6,-28]],2.5,'#a35a2c');eye(g,s*6,-29)}},
 lume:(g,w)=>{for(let i=4;i>=0;i--)el(g,-14+i*7,-8-Math.sin(i*1.2+w)*4,8-i*.2,8,i%2?'#5a2b7a':'#7440a0');for(let i=0;i<4;i++)el(g,-13+i*7,-11-Math.sin(i*1.2+w)*4,2.4,2.4,'#c8ff5e');eye(g,17,-14,3.5);ln(g,[[21,-7],[24,-4]],2,'#fff')},
 siri:(g,w)=>{for(const s of[-1,1]){for(let i=0;i<3;i++)ln(g,[[s*10,-10],[s*(20+i*2),-14+i*5-w*s],[s*(22+i),1+i]],3.5,'#9b4a63');ln(g,[[s*14,-16],[s*22,-24+w]],6,'#e07a92');poly(g,[[s*17,-24+w],[s*22,-40+w],[s*24,-30+w],[s*31,-36+w],[s*28,-22+w]],'#ff9fb0')}poly(g,[[-22,-14],[-10,-25],[10,-25],[22,-14],[12,-3],[-12,-3]],'#e07a92');poly(g,[[-14,-23],[-9,-34],[-3,-24],[2,-38],[7,-24],[13,-31],[14,-21]],'#fff6ee');eye(g,-6,-14);eye(g,6,-14)},
 garca:(g,w)=>{ln(g,[[-4,-18],[-5+w,0]],2.5,'#d9413a');ln(g,[[4,-18],[5-w,0]],2.5,'#d9413a');el(g,-3,-25,15,10,'#e9e4ef');poly(g,[[-24,-20],[-6,-33],[4,-22]],'#a89bb8');ln(g,[[8,-28],[18,-36,10,-46]],6,'#e9e4ef');el(g,11,-49,6.5,5.5,'#e9e4ef');poly(g,[[15,-51],[31,-46],[15,-46]],'#ffb43d');el(g,12,-50,2.6,3,'#1d0913');el(g,-3,-25,5,5,'#1d0913');el(g,-3,-25,2.4,2.4,'#4fd0d8')},
 moreia:(g,w)=>{ln(g,[[-22,-4],[-10,-18-w*2,0,-6],[8,0,10,-20]],15,'#3f5568');ln(g,[[-22,-6],[-10,-20-w*2,0,-9],[7,-4,9,-22]],6,'#7f9db0');poly(g,[[2,-32],[24,-30],[27,-23],[12,-23],[25,-17],[20,-12],[3,-16]],'#4f6a80');for(let i=0;i<3;i++)poly(g,[[13+i*5,-24],[16+i*5,-24],[14.5+i*5,-19]],'#fff');eye(g,10,-28,3.2);ln(g,[[-14,-15],[-10,-21]],3,'#ff8d92')},
 boia:(g,w)=>{for(let i=-2;i<3;i++)ln(g,[[i*6,-16],[i*7+w*2,-8,i*6-w,2]],3,'#8ff0e6');el(g,0,-26+w,17,16,'#d9413a');g.save();g.beginPath();g.ellipse(0,-26+w,17,16,0,0,7);g.clip();g.fillStyle='#fff0dc';g.fillRect(-20,-30+w,40,9);el(g,14,-20+w,9,20,'#0002');g.restore();rr(g,-3,-50+w,6,10,2,'#3a1526');el(g,0,-52+w,4.5,4.5,'#ffd23f');eye(g,-5,-26+w,4);eye(g,6,-26+w,4)},
 polvo:(g,w)=>{for(let i=-3;i<=3;i++)if(i)ln(g,[[i*7,-16],[i*15,-6-w*2,i*15+w*3,4],[i*17,8,i*19,-4-w*2]],9,i%2?'#a82d5c':'#c93f74');el(g,0,-40,30,32,'#c93f74');el(g,-9,-50,17,17,'#ee6a93');el(g,-18,-34,3,3,'#ffb3c4');el(g,14,-58,4,4,'#ffb3c4');el(g,20,-46,3,3,'#a82d5c');for(const s of[-1,1]){el(g,s*11,-28,8,8,'#ffd23f');rr(g,s*11-6,-30,12,4,2,'#1d0913')}ln(g,[[-18,-41],[-5,-36]],3,'#7c1c43');ln(g,[[18,-41],[5,-36]],3,'#7c1c43')},
 hero:(g,w,b=P,sw=now-(P.ac||0)+1000<200)=>{const wt=Math.min(4,b.w),hat=HATS[b.hat||0],sk=SKIN[b.sk||0];rr(g,-9,-10+Math.max(0,w),7,10,3,'#3a1526');rr(g,2,-10+Math.max(0,-w),7,10,3,'#3a1526');const cl=['#fff0dc','#a8683a','#4fb39a','#ff9fb0','#e6dcff'][Math.min(4,b.a)];rr(g,-12,-30,24,22,8,cl);rr(g,3,-30,9,22,6,'#0002');g.fillStyle='#d9413a';g.fillRect(-12,-17,24,4);el(g,0,-37,10,10,sk);eye(g,2,-37,2.4);eye(g,8,-37,2.2);el(g,0,-43,17,5,hat[1]);poly(g,[[-10,-44],[-3,-56],[4,-56],[10,-44]],hat[0]);const sl=sw?6:0,wc=['#a8683a','#d8c06a','#c5d0d8','#ff6f86','#8fb0c0'][wt];ln(g,[[12+sl,-4],[17+sl,-46]],3.5,'#6b3a20');wt==4?ln(g,[[9+sl,-40],[17+sl,-50],[25+sl,-40]],4,wc):poly(g,[[12+sl,-42],[18+sl,-60],[22+sl,-42]],wc);el(g,13+sl,-20,4,4,sk)}};
function person(g,n){rr(g,-11,-28,22,28,8,n.c);rr(g,2,-28,9,28,6,'#0002');el(g,0,-36,10,10,n.id=='nilce'?'#7c4a32':'#d59a6c');el(g,0,-43,11,6,n.id=='nilce'?'#e9e4ef':'#3a1526');eye(g,-3,-36,2.2);eye(g,4,-36,2.2)}
function botSpr(b,fr){if(Object.keys(cache).length>220)for(const k in cache)if(k[0]=='b')delete cache[k];return spr('b'+[Math.min(4,b.w),Math.min(4,b.a),b.hat,b.sk,fr],62,66,g=>{g.translate(24,62);ART.hero(g,fr?(fr==1?4:-4):0,b,false)})}
const ex=e=>e.ox+(e.x-e.ox)*e.t,ey=e=>e.oy+(e.y-e.oy)*e.t;let real=0;
function draw(){const s=T/48,cx=Math.round((ex(P)*T+T/2-VW/2)*dpr)/dpr,cy=Math.round((ey(P)*T+T/2-VH*.46)*dpr)/dpr;
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#126064';c.fillRect(0,0,VW,VH);
 const x0=Math.floor(cx/T)-1,x1=Math.ceil((cx+VW)/T)+1,y0=Math.floor(cy/T)-1,y1=Math.ceil((cy+VH)/T)+2,sx=x=>x*T-cx,sy=y=>y*T-cy;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const k=at(x,y),X=sx(x),Y=sy(y);
  if(k)c.drawImage(ground(k,h2(x,y)*4|0),X,Y,T+.5,T+.5);
  else{const u=at(x,y-1);if(u){c.fillStyle=GR[u][2];c.fillRect(X,Y,T+.5,T*.28);c.fillStyle='#8fe0d2';c.fillRect(X,Y+T*.28,T+.5,2)}
   if(h2(x,y,5)<.3){const o=Math.sin(real/900+x*2+y)*T*.12;c.fillStyle='#2b8583';c.beginPath();c.roundRect(X+T*.2+o,Y+T*.6,T*.5,3,2);c.fill()}}}
 if(goal&&path.length){c.strokeStyle='#ffd23f';c.lineWidth=3;c.beginPath();c.roundRect(sx(goal.x)+5,sy(goal.y)+5,T-10,T-10,8);c.stroke()}
 if(target){c.strokeStyle='#ff5a4d';c.lineWidth=4;c.beginPath();c.ellipse(sx(ex(target))+T/2,sy(ey(target))+T*.82,T*.5,T*.24,0,0,7);c.stroke()}
 const bubbles=[],L=[];for(let y=y0;y<y1+1;y++)for(let x=x0;x<x1;x++){const o=at(x,y)&&obj[y*N+x];if(o)L.push([y,()=>c.drawImage(oSpr(o),sx(x)-T*10/48,sy(y)-T*40/48,T*68/48,T*92/48)])}
 const ent=(x,y,f,k,fn)=>{c.save();c.translate(sx(x)+T/2,sy(y)+T*.86);c.scale(s*k,s*k);el(c,0,0,17,5,'#0004');c.scale(f,1);fn(c);c.restore()};
 for(const n of NPC)L.push([n.y,()=>{ent(n.x,n.y,1,1,g=>person(g,n));tag(n.n,sx(n.x)+T/2,sy(n.y)-T*.22,'#fff0dc');const q=QUEST[P.q];if(n.id=='nilce'&&q&&(!P.on||P.qn>=q.q))tag('!',sx(n.x)+T/2,sy(n.y)-T*.62+Math.sin(real/250)*3,'#ffd23f',30)}]);
 for(const m of mobs){if(m.dead||m.x<x0-1||m.x>x1||m.y<y0-1||m.y>y1+1)continue;L.push([ey(m),()=>{const j=now-(m.hit??-999)<120?3:0;ent(ex(m),ey(m),m.f,m.k=='polvo'?1.35:1,g=>{g.translate(j,0);ART[m.k](g,Math.sin(real/(m.t<1?70:260)+m.hx)*2)});
  const X=sx(ex(m))+T/2,Y=sy(ey(m))-T*(m.k=='polvo'?1.2:.32);if(m.hp<m.m.hp||target==m){rr(c,X-20,Y,40,6,3,'#1d0913');rr(c,X-19,Y+1,Math.max(2,38*m.hp/m.m.hp),4,2,'#ff5a4d')}if(target==m)tag(m.m.n,X,Y-5,'#fff0dc')}])}
 for(const b of bots){if(b.dead||b.x<x0-1||b.x>x1||b.y<y0-1||b.y>y1+1)continue;L.push([ey(b),()=>{const X=sx(ex(b))+T/2,Y=sy(ey(b))+T*.86;el(c,X,Y,17*s,5*s,'#0004');c.save();c.translate(X,Y);c.scale(b.f,1);c.drawImage(botSpr(b,b.t<1?1+(real/110&1):0),-24*s,-62*s,62*s,66*s);c.restore();
  if(near(b,P)<=2||b.say&&b.sayT>now)tag(b.n+' '+b.lv,X,Y-64*s,'#d6f7ef',14);if(b.say&&b.sayT>now)bubbles.push([b.say,X,Y-82*s])}])}
 if(!dead)L.push([ey(P)+.01,()=>ent(ex(P),ey(P),P.f,1,g=>{if(now-(P.hit??-999)<120)g.translate(-3,0);ART.hero(g,P.t<1?Math.sin(real/50)*4:0)})]);
 if(!dead){c.strokeStyle='#ffd23f';c.lineWidth=3;c.beginPath();c.ellipse(sx(ex(P))+T/2,sy(ey(P))+T*.86,T*.42,T*.17,0,0,7);c.stroke();L.push([999,()=>tag('Você',sx(ex(P))+T/2,sy(ey(P))-T*.46,'#ffd23f',17)])}
 L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(const[t,x,y]of bubbles){c.font='800 13px "Nunito Sans",sans-serif';const w=c.measureText(t).width+16;rr(c,x-w/2,y-18,w,22,9,'#fff0dc');c.fillStyle='#3a1526';c.textAlign='center';c.fillText(t,x,y-2)}
 for(const f of fx){const p=(now-f.b)/f.d,X=sx(f.x)+T/2,Y=sy(f.y)+T/2;
  if(f.ring){c.strokeStyle=f.col;c.lineWidth=10*(1-p)+1;c.beginPath();c.arc(X,Y,T*2.6*p+6,0,7);c.stroke()}
  else if(f.shot){const a=X+(f.x2-f.x)*T*p,b=Y+(f.y2-f.y)*T*p;el(c,a,b,7,7,f.col);el(c,a-(f.x2-f.x)*5,b-(f.y2-f.y)*5,4,4,f.col)}
  else if(f.slash){c.strokeStyle='#fff';c.lineWidth=5*(1-p)+1;c.beginPath();c.arc(X,Y,T*.45,-2+p*3,-.6+p*3);c.stroke()}
  else tag(f.s,X,Y-T*.5-p*T*.7,f.col,23)}}
function tag(t,x,y,col,z=16){c.font=`${z>20?900:400} ${z}px "Londrina Solid",Impact,sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#1d0913';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
const MS=180/N,mc=$('mini').getContext('2d'),base=document.createElement('canvas');base.width=base.height=N;{const g=base.getContext('2d');map.forEach((k,i)=>{if(k){g.fillStyle=obj[i]?GR[k][2]:GR[k][1];g.fillRect(i%N,i/N|0,1,1)}})}
function hud(){const set=(i,v)=>{if($(i).textContent!=v)$(i).textContent=v},b=(i,v)=>$(i).style.transform=`scaleX(${Math.max(0,Math.min(1,v))})`;
 set('lv','Nível '+P.lv);set('gold',P.g.toLocaleString('pt-BR')+' moedas');b('hpb',P.hp/mhp(P));set('hpt',Math.ceil(P.hp)+' / '+mhp(P)+' vida');b('mpb',P.mp/mmp(P));set('mpt',Math.floor(P.mp)+' / '+mmp(P)+' fôlego');b('xpb',P.xp/need(P.lv));
 set('tea',P.tea+' na bolsa');$('a2').querySelector('small').textContent=P.lv<3?'nível 3':'18 fôlego';$('a1').classList.toggle('off',P.mp<8);$('a2').classList.toggle('off',P.lv<3||P.mp<18);$('a3').classList.toggle('off',!P.tea);
 [0,2000,6000,1500].forEach((d,i)=>d&&($('a'+i).querySelector('u').style.transform=`scaleY(${Math.max(0,(cd[i]-now)/d)})`));
 const q=QUEST[P.q];set('quest',!q?'O farol voltou a brilhar':!P.on?'Fale com Nilce na vila':P.qn>=q.q?'Volte até Nilce':MOB[q.k].n+': '+P.qn+' de '+q.q);
 mc.imageSmoothingEnabled=false;mc.fillStyle='#0c3b3e';mc.fillRect(0,0,180,180);mc.drawImage(base,0,0,180,180);if(q&&P.on){const z=P.qn>=q.q?ZONES[0]:ZONES[MOB[q.k].z];mc.strokeStyle='#ffd23f';mc.lineWidth=5;mc.beginPath();mc.arc(z.x*MS,z.y*MS,18,0,7);mc.stroke()}mc.fillStyle='#fff0dc';for(const b of bots)if(!b.dead)mc.fillRect(b.x*MS-1,b.y*MS-1,3,3);el(mc,P.x*MS+1,P.y*MS+1,8,8,'#fff');el(mc,P.x*MS+1,P.y*MS+1,5,5,'#d9413a')}
