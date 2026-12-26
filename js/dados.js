'use strict';
// Todos os números de equilíbrio do jogo ficam neste arquivo.
const N=96,HOME=[19,77],NBOTS=200,TAX=.05,TEA=12;
const ZONES=[
 {n:'Vila das Palafitas',x:19,y:77,r:11,g:'wood'},
 {n:'Mangue Raso',x:50,y:74,r:16,g:'mud'},
 {n:'Salina Rosa',x:75,y:42,r:16,g:'salt'},
 {n:'Recife Partido',x:27,y:38,r:16,g:'reef'},
 {n:'Ilha do Farol',x:50,y:13,r:9,g:'reef'}];
const PATHS=[[0,1],[1,2],[1,3],[3,4]];
// Materiais: preço de referência (os bots partem dele e depois o mercado decide)
const GOODS=[
 {n:'Casca de lodo',p:4,c:'#d37a34'},{n:'Visgo-lume',p:6,c:'#a7dc4a'},{n:'Sal rosa',p:11,c:'#ff9fb0'},
 {n:'Pena oca',p:14,c:'#d8d0e6'},{n:'Escama de pedra',p:24,c:'#7f9db0'},{n:'Lanterna viva',p:28,c:'#ffd23f'}];
// hp, ataque, defesa, xp, moedas [mín, máx], zona, quantidade, ms por passo, alcance, material (chance em drop)
const MOB={
 lodo:{n:'Caranguejo-de-lodo',hp:28,atk:9,def:1,xp:12,g:[1,4],z:1,q:80,sp:620,rg:1,m:0,drop:.36},
 lume:{n:'Sanguessuga-lume',hp:42,atk:13,def:2,xp:20,g:[2,6],z:1,q:60,sp:520,rg:1,m:1,drop:.34},
 siri:{n:'Siri-de-sal',hp:85,atk:23,def:5,xp:45,g:[5,11],z:2,q:46,sp:480,rg:1,m:2,drop:.34},
 garca:{n:'Garça-oca',hp:75,atk:26,def:4,xp:55,g:[6,13],z:2,q:28,sp:560,rg:3,m:3,drop:.32},
 moreia:{n:'Moreia-de-pedra',hp:165,atk:39,def:9,xp:110,g:[11,22],z:3,q:42,sp:430,rg:1,m:4,drop:.32},
 boia:{n:'Boia-viva',hp:135,atk:42,def:6,xp:130,g:[13,25],z:3,q:28,sp:640,rg:3,m:5,drop:.32},
 polvo:{n:'Polvo do Farol',hp:2600,atk:66,def:12,xp:1500,g:[400,500],z:4,q:1,sp:560,rg:2,m:5,drop:1}};
// nome, valor, moedas, material, quantidade
const GEAR={
 w:[['Remo lascado',8],['Fisga de bambu',14,80,0,12],['Arpão de ferro',22,260,2,20],['Lâmina de coral',32,700,4,28],['Âncora leve',46,1600,5,36]],
 a:[['Camisa de algodão',1],['Colete de couro',5,70,1,10],['Gibão de escamas',10,240,3,18],['Casco de siri',17,650,2,30],['Manto de nácar',26,1500,4,34]]};
const QUEST=[
 {k:'lodo',q:8,g:60,xp:60,t:'Os caranguejos-de-lodo estão roendo as estacas da vila. Derrube 8 no Mangue Raso, a leste.'},
 {k:'siri',q:15,g:220,xp:400,t:'A Salina Rosa parou de dar sal. Limpe 15 siris-de-sal, a nordeste do mangue.'},
 {k:'moreia',q:20,g:600,xp:1500,t:'Tem moreia-de-pedra no Recife Partido, a noroeste do mangue. Quebre 20 e abra caminho para o farol.'},
 {k:'polvo',q:1,g:1500,xp:4000,t:'O farol apagou porque o Polvo se enrolou nele. Vá com chá de sobra e traga a luz de volta.'}];
const NPC=[{id:'nilce',n:'Nilce',x:19,y:74,c:'#ffd23f'},{id:'bento',n:'Bento',x:15,y:77,c:'#4fd0d8'}];
const NOMES=['Juca','Naia','Tião','Zefa','Caíque','Lia','Beto','Rosa','Davi','Mel','Iuri','Cida','Nando','Bia','Otto','Duda','Ravi','Sol','Téo','Gil'];
const APELIDOS=['do Mangue','Maré','Siri','da Barra','Rede','Brisa','Canoa','Sal','Coral','Farol'];
const need=l=>Math.round(50*l**1.9);
const mhp=e=>60+15*e.lv,mmp=e=>30+6*e.lv;
// Depois do nível máximo, cada reforço soma +3 de ataque ou +2 de defesa, sem limite.
const gearVal=(k,t)=>t<5?GEAR[k][t][1]:GEAR[k][4][1]+(t-4)*(k=='w'?3:2);
const gearName=(k,t)=>t<5?GEAR[k][t][0]:GEAR[k][4][0]+' +'+(t-4);
const atkOf=e=>gearVal('w',e.w)+2*e.lv,defOf=e=>gearVal('a',e.a)+e.lv*.5;
function nextUp(e,k){const t=e[k]+1;if(t<5){const[n,v,c,m,q]=GEAR[k][t];return{n,v,c,m,q}}
 const r=t-4;return{n:gearName(k,t),v:gearVal(k,t),c:Math.round(900*1.25**r),m:(r*2+(k=='w'?1:0)+(e.id||0))%6,q:30+r*6}}
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
