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
function mk(k,lv,boss){// boss: verdadeiro ou o nome do guardião
 const b=MOB[k],e=boss?6:1,c=.9*lv;return{k,lv,boss,n:typeof boss=='string'?boss:(boss?'Ancião: ':'')+b.n,hp:Math.round((14+13*lv)*b.hp*e),atk:(4+2.4*lv)*b.atk*(boss?1.25:1),def:lv*.4,
 xp:Math.round((8+4*lv+.35*lv*lv)*(b.xp||1)*(boss?5:1)),g:[Math.round((1+c*.5)*e),Math.round((2+c*1.4)*e)],m:b.m,drop:boss?1:.34,rg:b.rg,sp:b.sp,dark:b.dark}}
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
 {n:'Ninho dos Dragões',x:92,y:-40,b:'ash',lv:[28,34],mobs:['dragao'],c:2},
 {n:'Fenda Rubra',x:52,y:98,b:'lava',lv:[34,42],mobs:['diabrete','demonio'],c:3}];
const ROADS=[['c0','c1'],['c0','c2'],['c0','c3'],['c0','c4'],['c0','r1'],['r1','r3'],['r3','r8'],['c2','r8'],['c2','r6'],['c3','r2'],['r2','r9'],['r6','r9'],['c4','r4'],['c4','r5'],['c3','r5'],['c1','r7'],['c0','r0'],
 ['c1',[-15,-190]],['c2',[190,30]],['c3',[-10,190]],['c4',[-190,0]]];// as 4 últimas saem do continente
// Fora do continente cada bioma tem seus moradores; o nível cresce 1 a cada 9 casas de distância.
const WILD={grass:['lobo','goblin','orc'],jungle:['serpente','goblin'],rock:['orc','xama','dragao'],forest:['elfo','lobo'],swamp:['esqueleto','espectro'],sand:['escorpiao','mumia'],snow:['alvo','gigante'],ash:['dragao','diabrete'],lava:['demonio','diabrete']};
const CELL=64;
// ---------- Equipamento: nome por classe, valor, moedas, material, quantidade ----------
const WNAME=[['Espada gasta','Espada de ferro','Machado orc','Lâmina rúnica','Montante de gelo'],['Cajado torto','Cajado de cobre','Cetro de presa','Orbe ancestral','Cetro glacial'],['Arco simples','Arco curto','Arco de presa','Arco longo rúnico','Arco glacial'],['Bastão velho','Maça de cobre','Maça de presa','Relicário','Cálice glacial']];
const GEAR={w:[[8],[14,100,1,14],[22,600,3,34],[32,3000,5,60],[46,10000,6,90]],
 a:[[1],[5,80,0,12],[10,500,2,30],[17,2500,4,55],[26,9000,7,70]]};
const ANAME=['Túnica simples','Traje de couro','Traje de peçonha','Traje élfico','Traje de dragão'];
// ---------- História ----------
// Missões principais: criatura, região, quantidade, começo, desfecho. Depois da décima, contratos gerados sem fim.
const QUEST=[
 ['lobo',0,8,'Os lobos chegaram perto demais das casas. Afaste a matilha nos campos ao sul.','Os lobos não vinham caçar. Fugiam. Um deles trazia no pelo uma mancha de tinta preta que não sai com água.'],
 ['goblin',1,12,'Goblins roubaram a carga da estrada. As covas deles ficam a nordeste.','Entre a carga havia um mapa de Pedralva com ruas que ainda não existem. A tinta estava fresca.'],
 ['serpente',2,12,'Em Cajumar os pescadores juram que a praia cresceu numa noite. Agora a selva está tomada por serpentes.','As serpentes nasceram já adultas, todas iguais, como cópias do mesmo desenho. Alguém está desenhando a selva.'],
 ['orc',3,15,'Tambores na serra ao norte. Quebre a vanguarda orc antes que ela desça.','Os orcs batem tambor para manter a montanha acordada. Dizem que, quando ela dorme, muda de lugar.'],
 ['elfo',4,15,'As sentinelas do bosque atacam qualquer viajante. Descubra o que elas guardam perto de Ramagem.','Elas guardavam uma régua do tamanho de um homem. Os elfos a chamam de Primeira Medida e têm medo de quem a perdeu.'],
 ['esqueleto',5,18,'Os mortos da charneca voltaram a andar, todos na mesma direção: para fora do mapa.','Os mortos foram agrimensores. Ainda tentam medir o mundo para o seu antigo mestre, o Cartógrafo.'],
 ['mumia',6,18,'As tumbas do deserto se abriram. Samira acredita que o nome do Cartógrafo está em uma delas.','O nome foi raspado de todas as paredes. Sobrou uma frase: enquanto ele desenhar, não haverá fim.'],
 ['gigante',7,18,'Os gigantes descem dos picos com medo de algo branco e sem forma. Geada Alta está sem mantimentos.','Acima do último pico não há céu, só papel em branco. Os gigantes viram o mundo antes de ser desenhado.'],
 ['dragao',8,10,'Os dragões queimam a borda do mundo toda noite. Descubra o motivo e volte inteiro.','Os dragões não são inimigos do mundo. Queimam a borda para que ela pare de crescer. Estão perdendo.'],
 ['demonio',9,12,'A Fenda Rubra é o tinteiro do Cartógrafo. Os demônios são o que transborda. Leve um grupo.','No fundo da fenda há uma mesa, uma pena e uma cadeira vazia, ainda quente. Ele saiu para ver o que desenhou. Procure além do mar.']];
// Pedidos das cidades: [começo, desfecho] por criatura. Não têm fim e cabem entre um capítulo e outro.
const ASKS={
 lobo:['Uma pastora perdeu o rebanho para os lobos e quer a trilha livre.','O rebanho voltou sozinho. Uma das ovelhas tem a lã riscada como papel pautado.'],
 goblin:['O ferreiro jura que os goblins levaram a bigorna dele.','A bigorna estava lá, com um bilhete torto: era pesada, desculpa.'],
 serpente:['Os pescadores não conseguem chegar às redes por causa das serpentes.','Na rede havia um peixe sem um dos lados, como um desenho que ninguém terminou.'],
 orc:['Uma caravana espera na estrada até a serra ficar mais calma.','O chefe da caravana mandou um tambor de presente. À noite ele bate sozinho.'],
 xama:['A chuva não cai há semanas e dizem que os xamãs a prenderam.','Choveu antes de você voltar. A água deixou manchas azuis nas janelas.'],
 elfo:['Um entalhador precisa de madeira do bosque e as sentinelas não deixam.','Ele fez uma régua com a madeira. Ela mede um pouco diferente a cada dia.'],
 esqueleto:['O coveiro contou as covas duas vezes. Faltam moradores.','Todos de volta ao lugar. Um deles pediu, com gestos, que alinhassem a lápide.'],
 espectro:['Ninguém dorme na estalagem. Os espectros sussurram números.','Eram distâncias. O estalajadeiro anotou, e nenhuma delas existe no mapa.'],
 escorpiao:['A água do poço passa por um ninho de escorpiões.','No fundo do poço havia uma pena de escrever, seca há muito tempo.'],
 mumia:['Um estudioso quer copiar uma parede, mas as múmias não param quietas.','Ele copiou tudo. No dia seguinte a parede tinha uma linha a mais.'],
 alvo:['Os trenós não passam enquanto os lobos brancos rondam a encosta.','Os trenós chegaram, com uma marca de pata no selo de cada caixa.'],
 gigante:['Os passos dos gigantes derrubam os telhados da aldeia.','Os telhados aguentam agora. Um gigante deixou uma pedra lisa na porta, como desculpa.'],
 dragao:['A fumaça dos dragões cobre as plantações.','O céu abriu. Dá para ver que falta uma estrela que ontem estava lá.'],
 diabrete:['Os diabretes trocam as placas de todas as estradas.','As placas voltaram. Uma aponta para uma cidade que ainda não foi desenhada.'],
 demonio:['O calor da fenda está rachando os muros. Leve companhia.','Os muros esfriaram. Por dentro das rachaduras havia tinta fresca.']};
// Páginas do Cartógrafo: uma ruína por região, com um guardião ao lado, e quatro além do mar.
const PAGES=[
 {x:-15,y:41,b:'Presa Velha',t:'Comecei com um campo e uma cidade, para ter onde descansar os olhos. Não assinei. Achei que terminaria antes do jantar.'},
 {x:20,y:-8,b:'Rei Sem Trono',t:'Um borrão ganhou pernas e roubou meu lápis. Deixei. Os goblins são o único erro que me fez rir.'},
 {x:0,y:68,b:'Mãe das Voltas',t:'Desenhei uma serpente e gostei tanto que a repeti. É assim que se estraga uma selva.'},
 {x:50,y:-80,b:'Tambor-de-Ferro',t:'Mudei a serra de lugar três vezes. Na quarta, alguém lá de baixo começou a bater tambor. Eles perceberam.'},
 {x:-58,y:-35,b:'Guarda da Régua',t:'Perdi minha régua no bosque. Desde então nenhuma distância é exata, e as viagens demoram o que querem.'},
 {x:-80,y:55,b:'Último Agrimensor',t:'Meus ajudantes pediram para parar. Eu disse: só mais uma légua. Continuam medindo, mesmo sem carne nos dedos.'},
 {x:90,y:64,b:'Escriba Selado',t:'Raspei meu nome das paredes. Quem tem nome pode ser chamado de volta, e eu ainda não terminei.'},
 {x:-42,y:-112,b:'Pai do Inverno',t:'Aqui acabou a tinta azul. Deixei branco e chamei de neve. Ninguém reclamou.'},
 {x:107,y:-53,b:'Apaga-Bordas',t:'Os dragões queimam as margens toda noite. De manhã eu as refaço, um pouco mais longe. É quase uma amizade.'},
 {x:72,y:97,b:'O Transbordo',t:'O tinteiro virou. O que saiu dele tem chifres e me chama de pai. Fechei a porta e fui ver o mar.'},
 {x:-15,y:-216,b:'Vigia do Norte',t:'Além do mar pensei em escrever FIM. A pena não obedeceu. Escreveu outra colina.'},
 {x:215,y:31,b:'Vigia do Leste',t:'Se você lê isto, alguém entrou no desenho. Não era o plano. É a melhor parte dele.'},
 {x:-10,y:215,b:'Vigia do Sul',t:'Entendi tarde: o mundo não cresce porque eu desenho. Cresce porque alguém continua andando.'},
 {x:-215,y:0,b:'Vigia do Oeste',t:'Deixo a pena na próxima colina. Se não a encontrar, ande mais um pouco. Ela sempre está um pouco adiante.'}];
// ---------- Títulos ----------
const TITLES=[
 ['Andarilho','Descubra 8 lugares',p=>[p.seen.length,8]],['Viajante do Fim','Chegue a 400 casas do centro',p=>[p.far,400]],['Sem Fronteiras','Descubra 40 lugares',p=>[p.seen.length,40]],
 ['Leitor','Encontre 5 páginas',p=>[p.pages.length,5]],['Herdeiro da Pena','Encontre as 14 páginas',p=>[p.pages.length,14]],['Voz das Cidades','Termine as 10 missões principais',p=>[Math.min(p.q,10),10]],['Contratado','Termine 30 missões',p=>[p.q,30]],
 ['Caça-Guardiões','Vença 5 guardiões diferentes',p=>[p.bosses.length,5]],['Quebra-Vigias','Vença os 14 guardiões',p=>[p.bosses.length,14]],['Implacável','Vença 1.000 criaturas',p=>[p.kills,1000]],['Provado','Chegue ao nível 15 na Provação',p=>[p.hard?p.lv:0,15]],['Mestre de Ofício','Reforce arma e roupa além do quinto nível',p=>[Math.min(p.w,p.a),5]],['Amigo das Cidades','Atenda 20 pedidos das cidades',p=>[p.pd,20]],['Colecionador','Encontre 5 relíquias',p=>[p.rl.length,5]],['Apagador','Feche 10 manchas de tinta',p=>[p.ev,10]],['Naturalista','Complete o bestiário de 5 criaturas',()=>[Object.keys(MOB).filter(k=>bst(k)==3).length,5]]];
// ---------- Perfis de jogador: 25 bots de cada ----------
// caca: como escolhe a região; fica: duração da caçada; vila: tempo na cidade
const PERF=[
 {n:'Competitivo',caca:'topo',fica:1.4,vila:.6,f:['Quem me alcança no ranking?','Só paro no próximo nível']},
 {n:'Criativo',caca:'livre',fica:.7,vila:1.6,f:['Troquei a cor da roupa hoje','Essa vista merecia um quadro']},
 {n:'Fã de história',caca:'livre',fica:.9,vila:1.2,f:['Quem será o Cartógrafo?','Falta uma página para eu entender']},
 {n:'Colecionador de equipamento',caca:'material',fica:1.1,vila:1,f:['Esse conjunto ainda vai ficar completo','Cada reforço conta']},
 {n:'Amante de desafio',caca:'acima',fica:1,vila:.8,f:['Fácil demais por aqui','Caí duas vezes e vou voltar']},
 {n:'Explorador',caca:'livre',fica:.5,vila:.6,f:['Já foi além do mar?','Sempre tem mais uma colina']},
 {n:'Comerciante',caca:'lucro',fica:.6,vila:4,f:['Compro barato, vendo justo','O preço conta a história do dia']},
 {n:'Social',caca:'lucro',fica:.9,vila:2,f:['Alguém quer companhia?','Em grupo é mais divertido']}];
const NOMES=['Juca','Naia','Tião','Zefa','Caíque','Lia','Beto','Rosa','Davi','Mel','Iuri','Cida','Nando','Bia','Otto','Duda','Ravi','Sol','Téo','Gil'];
const APELIDOS=['da Serra','Andarilho','Corvo','da Barra','Cinza','Brisa','Trovão','Sal','Coral','Farol'];
// ---------- Fórmulas ----------
// Evolução lenta: cada nível pede bem mais que o anterior (nível 10 em horas, nível 30 em dias).
const need=l=>Math.round(55*l**2.9),cl=e=>CLS[e.cls||0];
// ---------- Relíquias: uma por criatura, raras; duas em uso por vez ----------
const RELIC={
 lobo:['Presa do Primeiro Lobo','6% de chance de golpe dobrado'],goblin:['Bolso sem Fundo','15% mais moedas das criaturas'],serpente:['Anel de Escamas','Devolve 25% do dano recebido'],
 orc:['Tambor Rachado','6% mais ataque'],xama:['Fita de Chuva','Mana volta 50% mais rápido'],elfo:['Primeira Medida','Habilidades ferem 10% mais'],
 esqueleto:['Corrente do Agrimensor','8% mais defesa'],espectro:['Véu Sussurrante','7% de chance de escapar de um golpe'],escorpiao:['Ferrão do Rei','20% mais dano em criaturas quase vencidas'],
 mumia:['Faixa sem Fim','Vida volta duas vezes mais rápido fora de combate'],alvo:['Coração de Neve','15% de chance de congelar quem te fere'],gigante:['Pedra de Desculpas','8% mais vida'],
 dragao:['Estrela que Faltava','10% de chance de golpe dobrado'],diabrete:['Placa Trocada','Anda 12% mais rápido'],demonio:['Tinta Fresca','Recupera 3% do dano causado']};
const rel=k=>P.eq.includes(k);
// ---------- Bestiário: marcos de vitórias por criatura, cada um dá 4% de dano contra ela ----------
const BEST=[100,500,2000],bst=k=>BEST.filter(n=>(P.bk[k]||0)>=n).length;
// ---------- Campeões: 4% das criaturas nascem com um traço especial ----------
const CHAMP=[{n:'veloz',c:'#4fd0d8',sp:.55,hp:2},{n:'de pedra',c:'#b9b2a4',def:2.5,hp:3},{n:'sedento',c:'#ff5a4d',hp:2.4,vamp:.5}];
function champ(m){const t=CHAMP[Math.random()*3|0];return{...m,n:m.n+' '+t.n,ch:t,hp:Math.round(m.hp*t.hp),atk:m.atk*1.15,def:m.def*(t.def||1),sp:m.sp*(t.sp||1),xp:m.xp*4,g:m.g.map(v=>v*4),drop:1}}
const mhp=e=>Math.round((60+15*e.lv)*cl(e).hp*(e===P&&rel('gigante')?1.08:1)),mmp=e=>30+6*e.lv;
// Depois do quinto nível, cada reforço soma +3 de ataque ou +2 de defesa, sem limite.
const gearVal=(k,t)=>t<5?GEAR[k][t][0]:GEAR[k][4][0]+(t-4)*(k=='w'?3:2);
const gearName=(e,k,t=e[k])=>{const l=k=='w'?WNAME[e.cls||0]:ANAME;return t<5?l[t]:l[4]+' +'+(t-4)};
const atkOf=e=>(gearVal('w',e.w)+2*e.lv)*cl(e).atk*(e===P&&rel('orc')?1.06:1),defOf=e=>(gearVal('a',e.a)+e.lv*.5)*cl(e).def*(e.buff>now?2:1)*(e===P&&rel('esqueleto')?1.08:1);
function nextUp(e,k){const t=e[k]+1,n=gearName(e,k,t),v=gearVal(k,t);if(t<5){const[,c,m,q]=GEAR[k][t];return{n,v,c,m,q}}
 const r=t-4;return{n,v,c:Math.round(6000*1.2**r),m:(r*2+(k=='w'?1:0)+(e.id||0))%GOODS.length,q:70+r*12}}
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),any=l=>l[Math.random()*l.length|0];
let now=0;
