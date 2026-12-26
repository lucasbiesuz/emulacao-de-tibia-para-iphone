'use strict';
// Toda a arte é desenhada aqui, em casas de 48 unidades.
const $=i=>document.getElementById(i),cv=$('game'),c=cv.getContext('2d');
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};// navegadores antigos
let VW=0,VH=0,T=48,dpr=1,real=0;const cache=new Map();
function size(){dpr=Math.min(3,devicePixelRatio||1);VW=cv.clientWidth;VH=cv.clientHeight;cv.width=VW*dpr;cv.height=VH*dpr;T=Math.round(Math.max(clamp(Math.min(VW/9.5,VH/9),36,60),VW/40));cache.clear()}
const el=(g,x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const rr=(g,x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const ln=(g,p,w,s)=>{g.strokeStyle=s;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>q.length==4?g.quadraticCurveTo(...q):i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
const poly=(g,p,f)=>{g.fillStyle=f;g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath();g.fill()};
function spr(k,w,h,fn){let o=cache.get(k);if(!o){if(cache.size>420)cache.clear();o=document.createElement('canvas');const s=T*dpr/48;o.width=Math.ceil(w*s);o.height=Math.ceil(h*s);const g=o.getContext('2d');g.scale(s,s);fn(g);cache.set(k,o)}return o}
// base, claro, escuro
const GR={grass:['#7fae45','#91c052','#5b8433'],forest:['#4f8445','#5f9650','#365f34'],jungle:['#4b9a57','#5fb163','#2f6b42'],rock:['#8d8478','#a0978a','#655d55'],sand:['#e5bd72','#f0cd88','#b88d49'],snow:['#e3eef4','#f6fbfd','#a9c3d2'],swamp:['#66704a','#778157','#454d35'],ash:['#6b5a5c','#7d6a6b','#4a3c40'],lava:['#54303a','#673c45','#371d27'],road:['#c39a68','#d2ab79','#94703f'],stone:['#b9a994','#c9baa6','#8a7a67'],wood:['#c98545','#dc9b57','#8a5429'],ice:['#a9d8ec','#c3e8f6','#7fb4cf'],magma:['#ff7a2b','#ffc04a','#d9431f']};
const ground=(k,v)=>spr('g'+k+v,48,48,g=>{const[a,b,d]=GR[k];g.fillStyle=a;g.fillRect(0,0,49,49);const r=(i,s)=>h2(i,v,s);
 if(k=='wood')for(let i=0;i<4;i++){g.fillStyle=(i+v)%2?a:b;g.fillRect(0,i*12,49,11);g.fillStyle=d;g.fillRect(0,i*12+11,49,1.5)}
 else if(k=='stone')for(let j=0;j<3;j++)for(let i=0;i<3;i++)rr(g,i*16+1-(j%2)*4,j*16+1,14,14,4,r(i+j*3,5)<.4?b:'#b2a18b');
 else for(let i=0;i<5;i++){const x=r(i,1)*38+5,y=r(i,2)*38+6;
  if('grass forest jungle swamp'.includes(k)){if(i%2)for(const s of[-3,0,3])ln(g,[[x+s*.5,y],[x+s,y-5]],1.6,i==1?b:d+'99');else el(g,x,y,7,3,b+'88')}
  else if(k=='sand'||k=='road')i%2?ln(g,[[x-7,y],[x,y-3,x+7,y]],1.6,d+'66'):el(g,x,y,2.2,1.6,b);
  else if(k=='snow'||k=='ice')i%2?el(g,x,y,8,3,b):ln(g,[[x-5,y],[x+5,y-(k=='ice'?6:1)]],1.6,d+'66');
  else if(k=='magma')el(g,x,y,6+i,3,i%2?b:d);
  else{i%2?el(g,x,y,5,3,b):ln(g,[[x-6,y],[x,y+3],[x+5,y-1]],1.6,k=='lava'&&i==2?'#ff7a2b':d)}}});
const sh=(g,w=26)=>el(g,34,84,w,7,'#0003'),leaf=(g,a,b,d)=>{el(g,34,34,27,23,a);el(g,25,26,18,15,b);el(g,45,24,15,12,b);el(g,28,18,12,7,d)};
const cone=(g,s)=>{ln(g,[[34,84],[34,70]],8,'#5b3a2a');for(let i=0;i<3;i++){const y=74-i*18,w=25-i*6;poly(g,[[34-w,y],[34,y-28],[34+w,y]],'#2d6b5a');poly(g,[[34,y-28],[34+w,y],[34+w*.2,y]],'#1f5147');if(s)poly(g,[[34-w*.55,y-13],[34,y-28],[34+w*.55,y-13],[34+w*.2,y-9],[34-w*.2,y-15]],'#fff')}};
const OBJ={
 tree:g=>{sh(g);ln(g,[[34,82],[34,50]],9,'#6b4428');ln(g,[[34,62],[46,48]],5,'#6b4428');leaf(g,'#2f6b35','#438a41','#6fb552')},
 pine:g=>{sh(g,22);cone(g,1)},
 palm:g=>{sh(g,18);ln(g,[[32,84],[30,58,40,34]],7,'#a87445');for(const[a,b]of[[8,40],[14,18],[40,8],[62,20],[66,42]])ln(g,[[40,32],[(a+40)/2,Math.min(b,30)-8,a,b]],8,'#2f8f4d');for(const[a,b]of[[14,18],[62,20]])ln(g,[[40,32],[(a+40)/2,b-8,a,b]],3,'#79c65a');el(g,37,37,4,4,'#7c4a26');el(g,44,38,4,4,'#7c4a26')},
 dead:g=>{sh(g,16);ln(g,[[34,84],[33,60],[36,26]],8,'#4d4238');ln(g,[[34,58],[16,40],[12,24]],5,'#4d4238');ln(g,[[35,48],[52,34],[56,20]],5,'#4d4238');ln(g,[[16,40],[6,38]],3,'#4d4238');ln(g,[[31,80],[31,60],[33,30]],2,'#7a6b5b')},
 rock:g=>{sh(g);poly(g,[[9,82],[14,58],[30,48],[50,54],[60,82]],'#7d746b');poly(g,[[30,48],[50,54],[60,82],[38,82]],'#5d554e');poly(g,[[14,58],[30,48],[26,64]],'#a89e92')},
 mont:g=>{el(g,34,84,34,7,'#0004');poly(g,[[-2,86],[12,42],[30,4],[48,34],[70,86]],'#81776d');poly(g,[[30,4],[48,34],[70,86],[36,86],[32,44]],'#5b534d');poly(g,[[12,42],[30,4],[25,40],[14,60]],'#a39a8e');poly(g,[[21,22],[30,4],[41,22],[34,19],[30,28],[26,19]],'#fff')},
 cactus:g=>{sh(g,16);ln(g,[[34,82],[34,34]],14,'#3f8a55');ln(g,[[34,62],[16,60],[16,46]],9,'#3f8a55');ln(g,[[34,54],[52,52],[52,38]],9,'#3f8a55');ln(g,[[31,80],[31,36]],3,'#6fb86f');el(g,34,27,5,4,'#ff7f9a')},
 spike:g=>{sh(g,20);poly(g,[[14,84],[24,36],[34,84]],'#2f1a24');poly(g,[[26,84],[42,18],[54,84]],'#422532');poly(g,[[42,18],[54,84],[42,84]],'#2a141e');ln(g,[[38,80],[41,60],[38,48],[42,34]],2.5,'#ff7a2b')},
 house:g=>{el(g,34,85,34,7,'#0004');rr(g,7,44,54,40,3,'#ead9b8');g.fillStyle='#c9b48e';g.fillRect(43,44,18,40);for(const x of[7,30,57])ln(g,[[x+2,46],[x+2,82]],4,'#6b4428');rr(g,17,58,12,26,2,'#5a3520');rr(g,42,54,11,12,2,'#ffd97a');ln(g,[[47,54],[47,66]],1.5,'#6b4428');poly(g,[[0,48],[14,14],[54,14],[68,48]],'#b5452f');poly(g,[[54,14],[68,48],[46,48],[41,14]],'#8d3223');ln(g,[[7,36],[61,36]],2,'#7c2b1e');ln(g,[[10,26],[58,26]],2,'#7c2b1e')},
 way:g=>{el(g,34,82,24,8,'#0004');rr(g,14,72,40,12,4,'#6d6a78');poly(g,[[22,74],[26,20],[34,10],[42,20],[46,74]],'#8f8ca0');poly(g,[[34,10],[42,20],[46,74],[36,74]],'#6d6a78');ln(g,[[34,28],[28,40],[40,48],[34,62]],3.5,'#7ff0e0');el(g,34,28,3.5,3.5,'#d9fffa')},
 ruin:g=>{el(g,34,83,32,8,'#0004');rr(g,2,74,64,11,3,'#77728a');for(const[x,h]of[[8,44],[50,30]]){rr(g,x,76-h,11,h,2,'#a9a4ba');rr(g,x+7,76-h,4,h,1,'#77728a');rr(g,x-2,73-h,15,6,2,'#c4c0d2')}rr(g,24,50,20,26,2,'#8f8aa2');poly(g,[[20,50],[34,42],[48,50],[46,55],[22,55]],'#c4c0d2');poly(g,[[25,49],[34,44],[43,49],[34,53]],'#fff3da');ln(g,[[30,48],[38,48]],1.4,'#3a1526');ln(g,[[36,44],[46,28]],2.5,'#ffd23f')},
 cart:g=>{el(g,34,83,26,6,'#0003');rr(g,10,56,46,14,2,'#a87445');ln(g,[[10,56],[8,48]],3,'#7c4a26');el(g,24,50,9,8,'#e5bd72');el(g,40,49,11,9,'#efd08e');for(const x of[20,46]){el(g,x,74,9,9,'#5a3520');el(g,x,74,5.5,5.5,'#a87445');el(g,x,74,2,2,'#5a3520')}},
 lamp:g=>{el(g,34,83,16,5,'#0003');ln(g,[[30,83],[30,44,34,26],[44,18,46,30]],5,'#d9d3bd');el(g,46,40,8,10,'#7ff0c8');el(g,46,38,4,5,'#e6fff4');ln(g,[[30,70],[22,62]],3,'#6fb552')},
 idol:g=>{sh(g,20);rr(g,16,34,36,48,8,'#7f8f78');rr(g,40,34,12,48,6,'#5f6f5c');for(const x of[26,41])rr(g,x-5,46,10,6,2,'#26352c');rr(g,24,64,20,6,2,'#26352c');ln(g,[[14,34],[34,26],[54,34]],7,'#9fae90');el(g,20,74,6,4,'#5fb163')},
 totem:g=>{sh(g,14);rr(g,26,22,16,60,4,'#7c4a26');for(const[y,f]of[[28,'#d9413a'],[46,'#e5bd72'],[64,'#4fd0d8']]){rr(g,22,y,24,14,4,f);el(g,29,y+6,2.4,2.4,'#1d0913');el(g,39,y+6,2.4,2.4,'#1d0913')}poly(g,[[22,30],[8,20],[22,38]],'#efe3c4');poly(g,[[46,30],[60,20],[46,38]],'#efe3c4')},
 tomb:g=>{el(g,34,83,20,6,'#0004');g.fillStyle='#8d92a0';g.beginPath();g.moveTo(18,82);g.lineTo(18,54);g.quadraticCurveTo(34,34,50,54);g.lineTo(50,82);g.fill();rr(g,42,54,8,28,2,'#6a6f7d');ln(g,[[32,52],[32,70]],3,'#4d515d');ln(g,[[26,58],[38,58]],3,'#4d515d')},
 obel:g=>{el(g,34,83,18,6,'#0003');poly(g,[[22,82],[27,18],[34,8],[41,18],[46,82]],'#e0b566');poly(g,[[34,8],[41,18],[46,82],[36,82]],'#b98a42');for(const y of[30,44,58])ln(g,[[30,y],[35,y+4]],2.4,'#8a6230')},
 igloo:g=>{el(g,34,83,32,7,'#5b87a044');g.fillStyle='#f4fbff';g.beginPath();g.arc(34,82,29,Math.PI,0);g.fill();for(const r of[12,21])ln(g,[[34-Math.sqrt(841-r*r),82-r],[34+Math.sqrt(841-r*r),82-r]],1.6,'#a9c8da');g.fillStyle='#37586e';g.beginPath();g.arc(34,82,11,Math.PI,0);g.fill()},
 bones:g=>{el(g,34,82,30,6,'#0003');for(let i=0;i<4;i++)ln(g,[[14+i*10,82],[8+i*10,58,20+i*10,50]],4.5,'#e9e0cf');ln(g,[[10,80],[58,78]],4,'#cfc4b0');el(g,56,70,10,8,'#f6f0e2');el(g,58,69,2.6,3,'#3a2a2a')},
 altar:g=>{el(g,34,83,26,6,'#0004');rr(g,12,62,44,20,3,'#2a141e');rr(g,8,54,52,10,3,'#4a2836');poly(g,[[24,54],[28,32],[33,44],[37,26],[44,54]],'#ff7a2b');poly(g,[[29,54],[34,40],[40,54]],'#ffd23f')},
 chest:g=>{el(g,34,83,20,6,'#0004');rr(g,16,60,36,23,3,'#8a5429');rr(g,16,48,36,16,7,'#a96a35');g.fillStyle='#ffd23f';g.fillRect(22,49,4,34);g.fillRect(42,49,4,34);rr(g,30,60,8,10,2,'#ffd23f');el(g,34,65,1.8,2.4,'#5a3520')}};
const oSpr=k=>spr('o'+k,68,92,OBJ[k]);
const eye=(g,x,y,r=3,f='#fff')=>{el(g,x,y,r,r,f);el(g,x+r*.3,y,r*.5,r*.55,'#1d0913')};
// ---------- Pessoas e bots ----------
const SKIN=['#a9683f','#7c4a32','#d59a6c','#efc19a'],HATS=['#4fd0d8','#ff8d92','#fff0dc','#b79af0','#ffd23f','#7ddc6a'],MET=['#b08a5a','#c5d0d8','#efe3c4','#8fe3d0','#8fd4f5'],ARM=['#d8c7a8','#a8683a','#4a9a74','#b9d9e0','#c2452f'];
function legs(g,w,f='#3a2a2a'){rr(g,-9,-10+Math.max(0,w),7,10,3,f);rr(g,2,-10+Math.max(0,-w),7,10,3,f)}
function hero(g,w,b,sw){const k=b.cls||0,wt=Math.min(4,b.w),ar=ARM[Math.min(4,b.a)],sk=SKIN[b.sk||0],col=CLS[k].c,tr=HATS[b.hat||0],x=sw?6:0,m=MET[wt];
 if(k==0){legs(g,w);rr(g,-13,-31,26,23,7,ar);rr(g,3,-31,10,23,6,'#0002');g.fillStyle=col;g.fillRect(-13,-17,26,4);el(g,0,-37,10,10,sk);eye(g,2,-36,2.3);eye(g,8,-36,2.1);g.fillStyle='#8f9aa6';g.beginPath();g.arc(0,-39,11.5,Math.PI,0);g.fill();rr(g,-12,-41,24,4,2,'#c5d0d8');poly(g,[[-4,-50],[2,-62],[8,-50]],tr);ln(g,[[13+x,-18],[19+x,-48]],5,m);ln(g,[[9+x,-22],[18+x,-18]],3.5,'#5a3520');g.fillStyle=col;g.beginPath();g.moveTo(-22,-30);g.lineTo(-5,-30);g.quadraticCurveTo(-5,-10,-13.5,-5);g.quadraticCurveTo(-22,-10,-22,-30);g.fill();ln(g,[[-13.5,-28],[-13.5,-10]],3,'#ffe9c4')}
 if(k==1){poly(g,[[-10,-31],[10,-31],[15,0],[-15,0]],col);poly(g,[[4,-31],[10,-31],[15,0],[5,0]],'#0002');ln(g,[[-12,-3],[12,-3]],3.5,ar);g.fillStyle=ar;g.fillRect(-11,-20,22,4);el(g,0,-36,10,10,sk);eye(g,2,-35,2.3);eye(g,8,-35,2.1);el(g,0,-42,17,5,'#4c3699');poly(g,[[-11,-43],[-8,-66],[2,-58],[11,-43]],col);ln(g,[[-10,-45],[10,-45]],3.5,tr);ln(g,[[14+x,0],[17+x,-46]],3.5,'#6b4428');el(g,17+x,-51,6.5,6.5,m);el(g,15+x,-53,2,2,'#fff')}
 if(k==2){legs(g,w,'#5a3a26');rr(g,-11,-31,22,23,8,ar);rr(g,3,-31,8,23,6,'#0002');ln(g,[[-9,-29],[9,-12]],3.5,'#5a3520');rr(g,-17,-34,7,20,3,'#7c4a26');for(const i of[0,3])ln(g,[[-15+i,-34],[-16+i,-41]],2,tr);el(g,0,-37,10,10,sk);eye(g,2,-36,2.3);eye(g,8,-36,2.1);g.fillStyle=col;g.beginPath();g.moveTo(-13,-30);g.quadraticCurveTo(-14,-52,2,-51);g.quadraticCurveTo(11,-49,11,-41);g.quadraticCurveTo(-2,-44,-6,-29);g.fill();ln(g,[[13+x,-44],[27+x,-25,13+x,-6]],3.5,m);ln(g,[[13+x,-44],[13+x-(sw?6:0),-25],[13+x,-6]],1.2,'#fff')}
 if(k==3){poly(g,[[-10,-31],[10,-31],[14,0],[-14,0]],'#fff3da');poly(g,[[4,-31],[10,-31],[14,0],[5,0]],'#d9c49a');rr(g,-4,-31,8,31,1,col);ln(g,[[-12,-2],[12,-2]],3,ar);el(g,0,-37,10,10,sk);eye(g,2,-36,2.3);eye(g,8,-36,2.1);g.fillStyle='#fff3da';g.beginPath();g.moveTo(-12,-28);g.quadraticCurveTo(-14,-52,1,-52);g.quadraticCurveTo(10,-50,11,-42);g.quadraticCurveTo(-3,-45,-6,-28);g.fill();el(g,1,-47,3,3,tr);ln(g,[[15+x,0],[15+x,-44]],3.5,'#a8683a');g.strokeStyle=m;g.lineWidth=3.5;g.beginPath();g.arc(15+x,-51,6.5,0,7);g.stroke();el(g,15+x,-51,2.5,2.5,'#ffe680')}}
const heroSpr=(b,fr)=>spr('h'+[b.cls,Math.min(4,b.w),Math.min(4,b.a),b.hat||0,b.sk||0,fr],66,74,g=>{g.translate(27,70);hero(g,fr?(fr==1?4:-4):0,b,false)});
function person(g,n){const v=CITIES[n.city],h=n.id=='guia'?'#e9e4ef':'#4a2f22',s=SKIN[n.city%4];rr(g,-11,-28,22,28,8,n.c);rr(g,3,-28,8,28,6,'#0002');el(g,0,-36,10,10,s);el(g,0,-43,11,6,h);eye(g,-3,-36,2.2);eye(g,4,-36,2.2);if(n.id=='loja')rr(g,-7,-20,14,18,3,'#fff0dc')}
// ---------- Criaturas: origem no centro da base, w = balanço ----------
function beast(g,w,a,b,e){for(const[x,s]of[[-14,1],[-7,-1],[7,1],[13,-1]])ln(g,[[x,-12],[x+w*s*1.4,0]],5,b);ln(g,[[-17,-18],[-27,-24+w,-29,-15]],6,b);el(g,-2,-18,18,10,a);poly(g,[[-14,-25],[-6,-31],[0,-26],[6,-32],[12,-25]],b);el(g,17,-25,10,9,a);poly(g,[[10,-31],[11,-42],[18,-32]],b);poly(g,[[17,-32],[22,-41],[24,-30]],b);poly(g,[[22,-28],[34,-22],[22,-18]],a);el(g,33,-23,2.4,2,'#1d0913');eye(g,19,-27,2.6,e);poly(g,[[25,-20],[28,-20],[26.5,-15]],'#fff')}
function hum(g,w,o){const s=o.s||1;g.save();g.scale(s,s);if(o.robe)poly(g,[[-10,-30],[10,-30],[14+w*.4,0],[-14,0]],o.robe);else{legs(g,w,o.leg||o.skin);rr(g,-12,-30,24,22,7,o.cloth);rr(g,3,-30,9,22,6,'#0002')}
 ln(g,[[-11,-26],[-17,-14-w]],5,o.skin);ln(g,[[11,-26],[17,-16+w]],5,o.skin);el(g,1,-37,o.hd||10,o.hd||10,o.skin);
 if(o.ear)for(const d of[-1,1])poly(g,[[1+d*8,-40],[1+d*o.ear,-46],[1+d*9,-33]],o.skin);if(o.hair)o.hair(g);eye(g,-1,-37,2.6,o.eye);eye(g,7,-37,2.6,o.eye);
 if(o.tusk)for(const x of[-1,7])poly(g,[[x-1.5,-30],[x+2,-30],[x,-36]],'#fff');
 if(o.arm)o.arm(g);g.restore()}
const club=(m,h=46)=>g=>{ln(g,[[17,-6],[20,-h]],4,'#6b4428');poly(g,[[14,-h+8],[20,-h-8],[30,-h+2],[24,-h+14]],m)},staff=m=>g=>{ln(g,[[18,0],[18,-46]],3.5,'#6b4428');el(g,18,-50,6,6,m);el(g,16,-52,2,2,'#fff')};
const horns=(col,h=14)=>g=>{for(const d of[-1,1])ln(g,[[1+d*6,-44],[1+d*13,-48,1+d*12,-46-h]],4.5,col)};
const ART={
 lobo:(g,w)=>beast(g,w,'#8a8f9a','#5f6470','#ffd23f'),alvo:(g,w)=>beast(g,w,'#f4f8fb','#b9cfdc','#5fc8ff'),
 goblin:(g,w)=>hum(g,w,{s:.86,skin:'#8fbf3f',cloth:'#8a5a34',ear:21,hd:11,eye:'#ffe14f',arm:club('#b9b2a4',34)}),
 orc:(g,w)=>hum(g,w,{s:1.1,skin:'#5f8f4a',cloth:'#6b4a3a',leg:'#4a3328',tusk:1,eye:'#ffb0a0',hair:g=>ln(g,[[-5,-46],[1,-54],[6,-46]],5,'#2a1d1a'),arm:club('#c5d0d8',46)}),
 xama:(g,w)=>hum(g,w,{skin:'#5f8f4a',robe:'#7a3550',tusk:1,eye:'#ffe14f',hair:g=>{for(const[x,k]of[[-8,'#ff8d3b'],[0,'#ffd23f'],[8,'#4fd0d8']])ln(g,[[x*.7,-45],[x*1.3,-59]],5,k)},arm:staff('#b8ff6b')}),
 elfo:(g,w)=>hum(g,w,{skin:'#efd0a8',cloth:'#3f7f6b',leg:'#5a4a34',ear:19,eye:'#a8ffd8',hair:g=>{ln(g,[[-8,-40],[-11,-24]],6,'#e8e2c8');el(g,0,-45,10,5,'#e8e2c8')},arm:g=>{ln(g,[[16,-42],[30,-24,16,-6]],3.5,'#d9c08a');ln(g,[[16,-42],[16,-6]],1.2,'#fff')}}),
 serpente:(g,w)=>{ln(g,[[-24,-4],[-14,-14-w,-4,-5],[6,2,8,-12],[9,-26,16,-30]],11,'#2f9a62');ln(g,[[-24,-5],[-14,-16-w,-4,-7],[6,-1,7,-14]],4,'#b5e34f');el(g,18,-32,10,7.5,'#2f9a62');eye(g,20,-35,3,'#ffe14f');ln(g,[[27,-30],[34,-29],[37,-32]],2,'#ff4f5f')},
 escorpiao:(g,w)=>{for(const s of[-1,1])for(let i=0;i<3;i++)ln(g,[[i*7-8,-9],[i*7-8+s*3,-15],[i*7-10+s*(9+w*.5),0]],3,'#7c3a1d');ln(g,[[-14,-12],[-32,-16,-28,-36],[-24,-48,-10,-42]],7,'#b5562a');poly(g,[[-12,-46],[0,-38],[-11,-37]],'#ffe680');el(g,-1,-12,17,9,'#b5562a');el(g,-4,-15,11,5,'#d97b3f');for(const y of[-20,-6]){ln(g,[[13,-12],[22,y]],5,'#b5562a');el(g,27,y-w*.5,7,5.5,'#d97b3f');poly(g,[[27,y-w*.5],[36,y-4],[36,y+4]],'#e5bd72')}eye(g,11,-16,2.6,'#ffe14f')},
 esqueleto:(g,w)=>{for(const s of[-1,1])ln(g,[[s*4,-14],[s*6+w*s*.6,0]],4,'#e8e0cf');ln(g,[[0,-12],[0,-32]],4,'#e8e0cf');for(const y of[-29,-24,-19])ln(g,[[-9,y],[0,y+2,9,y]],3,'#e8e0cf');ln(g,[[-9,-29],[-15,-16-w]],3.5,'#e8e0cf');ln(g,[[9,-29],[16,-18+w]],3.5,'#e8e0cf');el(g,1,-41,10,9.5,'#f6f0e2');rr(g,-4,-35,11,5,2,'#e8e0cf');for(const x of[-2,6]){el(g,x,-41,3.2,3.6,'#2a1d2e');el(g,x,-41,1.2,1.2,'#7ff0e0')}ln(g,[[16,-10],[20,-44]],4,'#a08f7a')},
 espectro:(g,w)=>{g.globalAlpha=.88;g.fillStyle='#7d8fd6';g.beginPath();g.moveTo(-15,-4+w);for(let i=0;i<5;i++)g.lineTo(-15+i*7.5,(i%2?-10:-1)+w);g.lineTo(15,-34);g.quadraticCurveTo(12,-54,0,-54);g.quadraticCurveTo(-13,-54,-15,-34);g.fill();g.globalAlpha=1;el(g,2,-39,10,10,'#2c2f5e');for(const x of[-2,6])el(g,x,-40,2.4,3,'#aef7ff');for(const s of[-1,1])ln(g,[[s*13,-32],[s*23,-26-w]],5,'#a9b6ee')},
 mumia:(g,w)=>{hum(g,w,{s:1.05,skin:'#e3d3a8',cloth:'#d8c592',leg:'#cdb885',eye:'#6bffb0'});for(let y=-44;y<-8;y+=7)ln(g,[[-10,y],[11,y+3]],1.6,'#a48c58');ln(g,[[-18,-16],[-23,-4+w]],3,'#e3d3a8')},
 gigante:(g,w)=>hum(g,w,{s:1.32,skin:'#8fc4e0',cloth:'#f4f8fb',leg:'#6f9fbd',eye:'#fff',hair:g=>{poly(g,[[-9,-44],[-6,-58],[-1,-47],[3,-61],[6,-47],[12,-55],[11,-42]],'#d9f4ff');poly(g,[[-6,-32],[10,-32],[3,-20]],'#fff')},arm:club('#bfeaff',44)}),
 diabrete:(g,w)=>{for(const s of[-1,1])poly(g,[[s*6,-24],[s*24,-38-w*2],[s*20,-24-w],[s*27,-16-w]],'#8d2a3f');hum(g,w,{s:.78,skin:'#e0523f',cloth:'#a82f35',ear:16,eye:'#ffe14f',hair:horns('#ffe9c4',8)});ln(g,[[-8,-9],[-20,-6,-20,-18]],2.5,'#e0523f')},
 demonio:(g,w)=>{for(const s of[-1,1])poly(g,[[s*8,-36],[s*36,-62-w*2],[s*31,-42-w],[s*40,-34-w],[s*27,-24-w],[s*28,-12]],'#521426');hum(g,w,{s:1.22,skin:'#b3262d',cloth:'#3a1526',leg:'#8a1b26',tusk:1,eye:'#ffd23f',hair:horns('#2a141e',16),arm:g=>{ln(g,[[17,0],[20,-44]],4,'#2a141e');for(const x of[-7,0,7])ln(g,[[20+x*.8,-42],[20+x,-56]],3.5,'#ff8b3d')}})},
 dragao:(g,w)=>{poly(g,[[-6,-32],[-34,-66-w*2],[-30,-46-w],[-42,-42-w],[-30,-34],[-34,-26]],'#8d2f1f');ln(g,[[-18,-14],[-38,-10,-42,-22]],9,'#c2452f');poly(g,[[-46,-20],[-42,-33],[-36,-22]],'#ffb02e');for(const x of[-12,8])ln(g,[[x,-14],[x+w,-1]],9,'#a3361f');el(g,-3,-20,21,14,'#c2452f');el(g,0,-14,14,8,'#f0b05a');ln(g,[[12,-26],[26,-34,22,-48]],11,'#c2452f');el(g,26,-52,11,8.5,'#c2452f');poly(g,[[31,-59],[46,-51],[44,-46],[28,-45]],'#c2452f');for(const x of[17,24])ln(g,[[x,-58],[x-7,-70]],4,'#ffe9c4');for(let i=0;i<4;i++)poly(g,[[-20+i*9,-31-Math.sin(i)*3],[-16+i*9,-43],[-11+i*9,-31]],'#ffb02e');eye(g,28,-54,3.2,'#ffe14f');for(const x of[36,41])poly(g,[[x,-46],[x+3,-46],[x+1.5,-41]],'#fff');poly(g,[[4,-32],[-14,-72-w*3],[-4,-50-w],[10,-58-w*2],[8,-42],[20,-44]],'#e0593f')}};
const ex=e=>e.ox+(e.x-e.ox)*e.t,ey=e=>e.oy+(e.y-e.oy)*e.t;
function tag(t,x,y,col,z=16){c.font=`${z>20?900:400} ${z}px "Londrina Solid",Impact,sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#1d0913';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
const SEA='#1d6f86';
function draw(){const s=T/48,cx=Math.round((ex(P)*T+T/2-VW/2)*dpr)/dpr,cy=Math.round((ey(P)*T+T/2-VH*.46)*dpr)/dpr;
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=SEA;c.fillRect(0,0,VW,VH);
 const x0=Math.floor(cx/T)-1,x1=Math.ceil((cx+VW)/T)+1,y0=Math.floor(cy/T)-1,y1=Math.ceil((cy+VH)/T)+2,sx=x=>x*T-cx,sy=y=>y*T-cy,L=[],bub=[];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<x1;x++){const k=at(x,y),X=sx(x),Y=sy(y);
  if(k)c.drawImage(ground(k,h2(x,y)*4|0),X,Y,T+.5,T+.5);
  else{const u=at(x,y-1);if(u&&u!='magma'){c.fillStyle=GR[u][2];c.fillRect(X,Y,T+.5,T*.26);c.fillStyle='#a5e3e0';c.fillRect(X,Y+T*.26,T+.5,2)}
   if(h2(x,y,5)<.3){const o=Math.sin(real/900+x*2+y)*T*.12;rr(c,X+T*.2+o,Y+T*.6,T*.5,3,2,'#3a92a6')}}
  const o=ob(x,y);if(o)L.push([y,()=>c.drawImage(oSpr(o),X-T*10/48,Y-T*40/48,T*68/48,T*92/48)])}
 if(goal&&path.length){c.strokeStyle='#ffd23f';c.lineWidth=3;c.beginPath();c.roundRect(sx(goal.x)+5,sy(goal.y)+5,T-10,T-10,8);c.stroke()}
 if(target){c.strokeStyle='#ff5a4d';c.lineWidth=4;c.beginPath();c.ellipse(sx(ex(target))+T/2,sy(ey(target))+T*.82,T*.5,T*.24,0,0,7);c.stroke()}
 const out=e=>e.x<x0-1||e.x>x1||e.y<y0-1||e.y>y1+1,bar=(X,Y,f,col)=>{rr(c,X-20,Y,40,6,3,'#1d0913');rr(c,X-19,Y+1,Math.max(2,38*clamp(f,0,1)),4,2,col)};
 const ent=(x,y,f,k,fn)=>{c.save();c.translate(sx(x)+T/2,sy(y)+T*.86);c.scale(s*k,s*k);el(c,0,0,17,5,'#0004');c.scale(f,1);fn(c);c.restore()};
 const q=questOf(P.q);
 for(const n of NPC)if(!out(n))L.push([n.y,()=>{ent(n.x,n.y,1,1,g=>person(g,n));tag(n.n,sx(n.x)+T/2,sy(n.y)-T*.22,'#fff0dc');if(n.id=='guia'&&(!P.on||P.qn>=q.q))tag('!',sx(n.x)+T/2,sy(n.y)-T*.62+Math.sin(real/250)*3,'#ffd23f',30)}]);
 for(const m of mobs)if(!m.dead&&!out(m))L.push([ey(m),()=>{const ch=m.m.ch;if(m.ink)for(let i=0;i<4;i++)el(c,sx(ex(m))+T/2+Math.sin(m.hx+i*1.9)*T*.34,sy(ey(m))+T*(.84+Math.cos(m.hy+i*2.3)*.1),T*(.2+.03*Math.sin(real/300+i)),T*.11,'#17122e');if(ch){c.strokeStyle=ch.c;c.lineWidth=3;c.beginPath();c.ellipse(sx(ex(m))+T/2,sy(ey(m))+T*.84,T*(.52+.05*Math.sin(real/180)),T*.23,0,0,7);c.stroke()}const j=now-(m.hit??-999)<120?3:0,k=(MOB[m.k].k||1)*(m.m.boss||m.ink&&ch?1.5:ch?1.22:1),X=sx(ex(m))+T/2,Y=sy(ey(m))-T*(k*1.05-.72);ent(ex(m),ey(m),m.f,k,g=>{g.translate(j,0);ART[m.k](g,Math.sin(real/(m.t<1?70:260)+m.hx)*2)});
  if(m.cold>now)el(c,X,sy(ey(m))+T*.86,T*.4,T*.16,'#9fe4ffaa');if(m.hp<m.m.hp||target==m)bar(X,Y,m.hp/m.m.hp,'#ff5a4d');if(target==m||m.m.boss||ch)tag(m.m.n+' '+m.m.lv,X,Y-5,ch?ch.c:'#fff0dc')}]);
 for(const b of bots)if(!b.dead&&!out(b))L.push([ey(b),()=>{const X=sx(ex(b))+T/2,Y=sy(ey(b))+T*.86,p=inParty(b);el(c,X,Y,17*s,5*s,'#0004');if(p){c.strokeStyle='#5ff0a8';c.lineWidth=2.5;c.beginPath();c.ellipse(X,Y,T*.42,T*.17,0,0,7);c.stroke()}
  c.save();c.translate(X,Y);c.scale(b.f,1);c.drawImage(heroSpr(b,b.t<1?1+(real/110&1):0),-27*s,-70*s,66*s,74*s);c.restore();if(p||b.hp<mhp(b)*.6)bar(X,Y-70*s,b.hp/mhp(b),'#5fd884');
  if(p||near(b,P)<=2||b.say&&b.sayT>now)tag(b.n+' '+b.lv,X,Y-74*s,p?'#8ff0b8':'#d6f7ef',14);if(b.say&&b.sayT>now)bub.push([b.say,X,Y-92*s])}]);
 if(!dead){const X=sx(ex(P))+T/2,Y=sy(ey(P))+T*.86;c.strokeStyle=P.buff>now?'#ff5a4d':'#ffd23f';c.lineWidth=3;c.beginPath();c.ellipse(X,Y,T*.44,T*.18,0,0,7);c.stroke();
  L.push([ey(P)+.01,()=>ent(ex(P),ey(P),P.f,1,g=>{if(now-(P.hit??-999)<120)g.translate(-3,0);hero(g,P.t<1?Math.sin(real/50)*4:0,P,now-(P.ac||0)+1000<200)})]);L.push([1e9,()=>{tag(P.nm||'Você',X,Y-72*s,'#ffd23f',17);if(TITLES[P.ti])tag(TITLES[P.ti][0],X,Y-72*s-16,'#ffe9b0',13)}])}
 L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(const[t,x,y]of bub){c.font='800 13px "Nunito Sans",sans-serif';const w=c.measureText(t).width+16;rr(c,x-w/2,y-18,w,22,9,'#fff0dc');c.fillStyle='#3a1526';c.textAlign='center';c.fillText(t,x,y-2)}
 for(const f of fx){const p=(now-f.b)/f.d,X=sx(f.x)+T/2,Y=sy(f.y)+T/2;
  if(f.ring){c.strokeStyle=f.col;c.lineWidth=10*(1-p)+1;c.beginPath();c.arc(X,Y,T*f.r*p+6,0,7);c.stroke()}
  else if(f.shot){const a=X+(f.x2-f.x)*T*p,b=Y+(f.y2-f.y)*T*p;el(c,a,b,7,7,f.col);el(c,a-(f.x2-f.x)*4,b-(f.y2-f.y)*4,4,4,f.col)}
  else if(f.slash){c.strokeStyle='#fff';c.lineWidth=5*(1-p)+1;c.beginPath();c.arc(X,Y,T*.45,-2+p*3,-.6+p*3);c.stroke()}
  else tag(f.s,X,Y-T*.5-p*T*.7,f.col,22)}}
// ---------- Mapas e painel ----------
const mini=document.createElement('canvas');mini.width=mini.height=60;const mg=mini.getContext('2d');let mk0='';
const dot=(x,y)=>{const g=at(x,y),o=ob(x,y);return!g?SEA:o=='way'?'#7ff0e0':o=='ruin'?'#ffffff':o=='mont'?'#4a433e':o=='house'?'#b5452f':o?GR[g][2]:GR[g][0]};
const mc=$('mini').getContext('2d');
function drawMini(){const k=P.x+','+P.y;if(k!=mk0){mk0=k;for(let j=0;j<60;j++)for(let i=0;i<60;i++){mg.fillStyle=dot(P.x+i-30,P.y+j-30);mg.fillRect(i,j,1,1)}}
 mc.imageSmoothingEnabled=false;mc.drawImage(mini,0,0,180,180);for(const b of bots)if(!b.dead&&near(b,P)<30){mc.fillStyle=inParty(b)?'#5ff0a8':'#fff0dc';mc.fillRect((b.x-P.x+30)*3,(b.y-P.y+30)*3,4,4)}
 if(ev){const a=Math.atan2(ev.y-P.y,ev.x-P.x),d=Math.min(26,Math.hypot(ev.x-P.x,ev.y-P.y)),X=90+Math.cos(a)*d*3,Y=90+Math.sin(a)*d*3;el(mc,X,Y,9,9,'#fff');el(mc,X,Y,7,7,'#2c2f5e')}
 const t=questSpot();if(t){const a=Math.atan2(t.y-P.y,t.x-P.x),d=Math.min(26,Math.hypot(t.x-P.x,t.y-P.y));el(mc,90+Math.cos(a)*d*3,90+Math.sin(a)*d*3,9,9,'#1d0913');el(mc,90+Math.cos(a)*d*3,90+Math.sin(a)*d*3,6,6,'#ffd23f')}
 el(mc,91,91,8,8,'#fff');el(mc,91,91,5,5,'#d9413a')}
function questSpot(){const q=track();if(q&&!q.done)return q.R;return CITIES.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0]}
let cont=null;
function worldMap(o){const g=o.getContext('2d'),far=Math.hypot(P.x,P.y)>155,X=far?P.x:0,Y=far?P.y:0,paint=(g,X,Y)=>{for(let j=0;j<320;j+=2)for(let i=0;i<320;i+=2){g.fillStyle=dot(X+i-160,Y+j-160);g.fillRect(i*2,j*2,4,4)}};
 if(far)paint(g,X,Y);else{if(!cont){cont=document.createElement('canvas');cont.width=cont.height=640;paint(cont.getContext('2d'),0,0)}g.drawImage(cont,0,0)}
 const m=(p,f,r)=>el(g,(p.x-X+160)*2,(p.y-Y+160)*2,r,r,f),lab=(t,p,z,col)=>{g.font=`400 ${z}px "Londrina Solid",Impact,sans-serif`;g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#1d0913';const x=clamp((p.x-X+160)*2,70,570),y=(p.y-Y+160)*2-12;g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)};
 for(const w of P.ways)m(w,'#7ff0e0',7);if(!far){REGIONS.forEach(r=>lab(P.seen.includes(r.id)?r.n+' '+r.lv.join('-'):'?',r,22,'#fff0dc'));CITIES.forEach(k=>{m(k,'#1d0913',11);m(k,'#ffd23f',7);lab(k.n,k,28,'#ffd23f')})}
 if(ev){m(ev,'#fff',13);m(ev,'#2c2f5e',10)}
 m(P,'#fff',11);m(P,'#d9413a',7)}
function hud(){const set=(i,v)=>{if($(i).textContent!=v)$(i).textContent=v},b=(i,v)=>$(i).style.transform=`scaleX(${clamp(v,0,1)})`,K=cl(P);
 set('lv',K.n+' '+P.lv);set('gold',P.g.toLocaleString('pt-BR')+' moedas');b('hpb',P.hp/mhp(P));set('hpt',Math.ceil(P.hp)+' / '+mhp(P)+' vida');b('mpb',P.mp/mmp(P));set('mpt',Math.floor(P.mp)+' / '+mmp(P)+' mana');b('xpb',P.xp/need(P.lv));
 set('n1',K.a.n);set('s1',K.a.c+' mana');set('n2',K.b.n);set('s2',P.lv<3?'nível 3':K.b.c+' mana');set('tea',P.tea+' na bolsa');
 $('a1').classList.toggle('off',P.mp<K.a.c);$('a2').classList.toggle('off',P.lv<3||P.mp<K.b.c);$('a3').classList.toggle('off',!P.tea);
 [0,K.a.cd,K.b.cd,1500].forEach((d,i)=>d&&($('a'+i).querySelector('u').style.transform=`scaleY(${clamp((cd[i]-now)/d,0,1)})`));
 const q=track(),t=questSpot(),near0=Math.hypot(t.x-P.x,t.y-P.y)<14;set('quest',(!q?'Fale com um guia':q.done?(q.pe?'Pedido atendido':'Missão pronta')+', fale com um guia':MOB[q.k].n+': '+q.n+' de '+q.q)+(near0?'':', '+toward(P,t)).replace('fale com um guia, ','guia a '));set('ev',ev?near(P,ev)<=14?ev.w==2?'O Borrão':`Tinta, onda ${ev.w+1} de 3: faltam ${ev.left}`:`Mancha de tinta, ${toward(P,ev)}, ${Math.ceil((ev.end-now)/60000)} min`:'');
 const tm=team(),h=tm.map(b=>`<div><span>${b.n}</span><i><b style="width:${clamp(b.hp/mhp(b)*100,0,100)|0}%"></b></i></div>`).join('');if($('team').innerHTML!=h)$('team').innerHTML=h;drawMini()}
