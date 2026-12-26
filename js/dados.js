'use strict';
// Todos os números de equilíbrio do jogo ficam neste arquivo.
const NBOTS=200,TAX=.05,TEA=12,PARTY=3;
// ---------- Classes ----------
// hp, atk e def multiplicam os valores do nível; rg é o alcance do ataque básico em casas.
const CLS=[
 {n:'Guerreiro',d:'Aguenta a linha de frente e atrai as criaturas',hp:1.4,atk:1,def:1.35,rg:1,c:'#d9413a',
  a:{n:'Giro',c:8,cd:3000,t:'Fere tudo ao redor'},b:{n:'Brado',c:15,cd:9000,t:'Atrai criaturas e dobra a defesa por 6 s'}},
 {n:'Mago',d:'Dano mágico à distância e em área',hp:.8,atk:1.15,def:.75,rg:5,c:'#7a5be0',
  a:{n:'Fogo',c:10,cd:2200,t:'Explode no alvo e em volta'},b:{n:'Nevasca',c:24,cd:8000,t:'Congela uma grande área'}},
 {n:'Arqueiro',d:'Dano físico constante, o maior alcance',hp:.95,atk:1.08,def:.9,rg:6,c:'#2f9a58',
  a:{n:'Mira',c:8,cd:2000,t:'Um tiro de dano dobrado'},b:{n:'Chuva',c:20,cd:7000,t:'Flechas sobre a área do alvo'}},
 {n:'Sacerdote',d:'Cura aliados e fere mortos-vivos e demônios',hp:1.1,atk:.98,def:1.05,rg:4,c:'#e0a92e',
  a:{n:'Cura',c:9,cd:1800,t:'Cura quem estiver pior, até 6 casas'},b:{n:'Luz',c:22,cd:8000,t:'Cura o grupo e queima as trevas'}}];
// ---------- Materiais do mercado ----------
const GOODS=[
 {n:'Couro cru',p:4,c:'#a8683a'},{n:'Dente de goblin',p:6,c:'#a7dc4a'},{n:'Peçonha',p:9,c:'#46c98a'},
 {n:'Presa de orc',p:12,c:'#efe3c4'},{n:'Folha-prata',p:16,c:'#b9d9e0'},{n:'Osso antigo',p:18,c:'#d8d0e6'},
 {n:'Gelo eterno',p:24,c:'#7fd4f5'},{n:'Escama de dragão',p:34,c:'#e0593f'},{n:'Brasa viva',p:40,c:'#ffb02e'}];
// ---------- Criaturas ----------
// Os multiplicadores se aplicam à força do nível. rg alcance, m material, sp ms por passo, dark sofre com Luz.
const MOB={
 lobo:{n:'Lobo cinzento',hp:.9,atk:.9,rg:1,m:0,sp:460},
 goblin:{n:'Goblin',hp:.85,atk:1,rg:1,m:1,sp:430},
 serpente:{n:'Serpente da selva',hp:.95,atk:1.1,rg:1,m:2,sp:480},
 orc:{n:'Orc',hp:1.2,atk:1.05,rg:1,m:3,sp:520},
 xama:{n:'Xamã orc',hp:.8,atk:1.05,rg:4,m:3,sp:600},
 elfo:{n:'Elfo sentinela',hp:.9,atk:1.05,rg:4,m:4,sp:480},
 esqueleto:{n:'Esqueleto',hp:1,atk:1,rg:1,m:5,sp:540,dark:1},
 espectro:{n:'Espectro',hp:.8,atk:1.1,rg:3,m:5,sp:500,dark:1},
 escorpiao:{n:'Escorpião-rei',hp:1,atk:1.15,rg:1,m:2,sp:470},
 mumia:{n:'Múmia',hp:1.25,atk:1,rg:1,m:5,sp:620,dark:1},
 alvo:{n:'Lobo branco',hp:.95,atk:1.05,rg:1,m:6,sp:420},
 gigante:{n:'Gigante de gelo',hp:1.5,atk:1.1,rg:1,m:6,sp:640},
 dragao:{n:'Dragão',hp:1.6,atk:1.15,rg:3,m:7,sp:560,xp:1.7,k:1.25},
 diabrete:{n:'Diabrete',hp:.8,atk:1.1,rg:3,m:8,sp:430,dark:1},
 demonio:{n:'Demônio',hp:1.7,atk:1.2,rg:1,m:8,sp:500,dark:1,xp:1.6,k:1.2}};
function mk(k,lv,boss){const b=MOB[k],e=boss?6:1,c=.9*lv;return{k,lv,boss,n:(boss?'Ancião: ':'')+b.n,hp:Math.round((14+13*lv)*b.hp*e),atk:(4+2.4*lv)*b.atk*(boss?1.25:1),def:lv*.4,
 xp:Math.round((8+4*lv+.35*lv*lv)*(b.xp||1)*(boss?8:1)),g:[Math.round((1+c*.5)*e),Math.round((2+c*1.4)*e)],m:b.m,drop:boss?1:.34,rg:b.rg,sp:b.sp,dark:b.dark}}
// ---------- Continente: x cresce para leste, y para sul, a capital fica em 0,0 ----------
const CITIES=[
 {n:'Pedralva',x:0,y:0,guia:'Aurélia',loja:'Tobias'},
 {n:'Geada Alta',x:-15,y:-92,guia:'Ingra',loja:'Halvo'},
 {n:'Solarque',x:92,y:30,guia:'Samira',loja:'Azir'},
 {n:'Cajumar',x:-10,y:98,guia:'Jurema',loja:'Bento'},
 {n:'Ramagem',x:-92,y:0,guia:'Silvano',loja:'Dália'}];
const REGIONS=[
 {n:'Campos de Pedralva',x:-8,y:22,b:'grass',lv:[1,3],mobs:['lobo'],c:0},
 {n:'Covas dos Goblins',x:38,y:-16,b:'grass',lv:[3,6],mobs:['goblin'],c:0},
 {n:'Selva de Cajumar',x:12,y:84,b:'jungle',lv:[6,9],mobs:['serpente'],c:3},
 {n:'Serra dos Orcs',x:42,y:-62,b:'rock',lv:[9,13],mobs:['orc','orc','xama'],c:0},
 {n:'Bosque dos Elfos',x:-78,y:-34,b:'forest',lv:[12,16],mobs:['elfo'],c:4},
 {n:'Charneca dos Mortos',x:-60,y:56,b:'swamp',lv:[15,19],mobs:['esqueleto','esqueleto','espectro'],c:4},
 {n:'Deserto de Solarque',x:74,y:52,b:'sand',lv:[18,23],mobs:['escorpiao','mumia'],c:2},
 {n:'Picos Gelados',x:-42,y:-92,b:'snow',lv:[22,27],mobs:['alvo','gigante'],c:1},
 {n:'Ninho dos Dragões',x:92,y:-40,b:'ash',lv:[28,34],mobs:['dragao'],c:2,boss:'dragao'},
 {n:'Fenda Rubra',x:52,y:98,b:'lava',lv:[34,42],mobs:['diabrete','demonio'],c:3,boss:'demonio'}];
const ROADS=[['c0','c1'],['c0','c2'],['c0','c3'],['c0','c4'],['c0','r1'],['r1','r3'],['r3','r8'],['c2','r8'],['c2','r6'],['c3','r2'],['r2','r9'],['r6','r9'],['c4','r4'],['c4','r5'],['c3','r5'],['c1','r7'],['c0','r0'],
 ['c1',[-15,-190]],['c2',[190,30]],['c3',[-10,190]],['c4',[-190,0]]];// as 4 últimas saem do continente
// Fora do continente cada bioma tem seus moradores; o nível cresce 1 a cada 9 casas de distância.
const WILD={grass:['lobo','goblin','orc'],jungle:['serpente','goblin'],rock:['orc','xama','dragao'],forest:['elfo','lobo'],swamp:['esqueleto','espectro'],sand:['escorpiao','mumia'],snow:['alvo','gigante'],ash:['dragao','diabrete'],lava:['demonio','diabrete']};
const CELL=64;
// ---------- Equipamento: nome por classe, valor, moedas, material, quantidade ----------
const WNAME=[['Espada gasta','Espada de ferro','Machado orc','Lâmina rúnica','Montante de gelo'],['Cajado torto','Cajado de cobre','Cetro de presa','Orbe ancestral','Cetro glacial'],['Arco simples','Arco curto','Arco de presa','Arco longo rúnico','Arco glacial'],['Bastão velho','Maça de cobre','Maça de presa','Relicário','Cálice glacial']];
const GEAR={w:[[8],[14,80,1,12],[22,260,3,20],[32,700,5,28],[46,1600,6,36]],
 a:[[1],[5,70,0,10],[10,240,2,18],[17,650,4,30],[26,1500,7,24]]};
const ANAME=['Túnica simples','Traje de couro','Traje de peçonha','Traje élfico','Traje de dragão'];
// ---------- Missões: depois da décima, contratos gerados sem fim ----------
const QUEST=[
 ['lobo',0,8,'Os lobos chegaram perto demais das casas. Afaste a matilha nos campos ao sul.'],
 ['goblin',1,12,'Goblins roubaram a carga da estrada. As covas deles ficam a nordeste.'],
 ['serpente',2,12,'A selva perto de Cajumar está tomada por serpentes. Os pescadores não saem mais.'],
 ['orc',3,15,'Tambores na serra ao norte. Quebre a vanguarda orc antes que ela desça.'],
 ['elfo',4,15,'As sentinelas do bosque atacam qualquer viajante. Abra passagem até Ramagem.'],
 ['esqueleto',5,18,'Os mortos da charneca voltaram a andar. Devolva o descanso a eles.'],
 ['mumia',6,18,'As tumbas do deserto se abriram. Feche-as do jeito difícil.'],
 ['gigante',7,18,'Gigantes bloqueiam a subida dos picos. Geada Alta está sem mantimentos.'],
 ['dragao',8,10,'As cinzas já caem sobre Solarque. Entre no ninho e volte inteiro.'],
 ['demonio',9,12,'A Fenda Rubra se abriu. Ninguém voltou de lá. Leve um grupo.']];
const NOMES=['Juca','Naia','Tião','Zefa','Caíque','Lia','Beto','Rosa','Davi','Mel','Iuri','Cida','Nando','Bia','Otto','Duda','Ravi','Sol','Téo','Gil'];
const APELIDOS=['da Serra','Andarilho','Corvo','da Barra','Cinza','Brisa','Trovão','Sal','Coral','Farol'];
// ---------- Fórmulas ----------
const need=l=>Math.round(50*l**1.9),cl=e=>CLS[e.cls||0];
const mhp=e=>Math.round((60+15*e.lv)*cl(e).hp),mmp=e=>30+6*e.lv;
// Depois do quinto nível, cada reforço soma +3 de ataque ou +2 de defesa, sem limite.
const gearVal=(k,t)=>t<5?GEAR[k][t][0]:GEAR[k][4][0]+(t-4)*(k=='w'?3:2);
const gearName=(e,k,t=e[k])=>{const l=k=='w'?WNAME[e.cls||0]:ANAME;return t<5?l[t]:l[4]+' +'+(t-4)};
const atkOf=e=>(gearVal('w',e.w)+2*e.lv)*cl(e).atk,defOf=e=>(gearVal('a',e.a)+e.lv*.5)*cl(e).def*(e.buff>now?2:1);
function nextUp(e,k){const t=e[k]+1,n=gearName(e,k,t),v=gearVal(k,t);if(t<5){const[,c,m,q]=GEAR[k][t];return{n,v,c,m,q}}
 const r=t-4;return{n,v,c:Math.round(900*1.25**r),m:(r*2+(k=='w'?1:0)+(e.id||0))%GOODS.length,q:30+r*6}}
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),any=l=>l[Math.random()*l.length|0];
let now=0;
