# Infinda

RPG de fantasia original em português, em um mundo que continua depois do mapa. Feito para **computador**, com aplicativo para **Mac** que roda inteiro **offline**. A versão para Windows vem depois. 200 bots caçam, evoluem, negociam e entram no seu grupo.

Nome, arte, mapa, criaturas e textos são próprios. É um jogo independente, sem ligação com o Tibia nem com a CipSoft. Não há servidor, conta, anúncio nem compra: tudo roda e fica salvo no seu computador.

## Classes

| Classe | Papel | Alcance | Habilidade 1 | Habilidade 2 (nível 3) |
|---|---|---|---|---|
| Guerreiro | Tanque e dano | 1 | Giro: fere tudo ao redor | Brado: atrai criaturas e dobra a defesa por 6 s |
| Mago | Dano mágico | 5 | Fogo: explode no alvo | Nevasca: fere e desacelera uma área |
| Arqueiro | Dano físico | 6 | Mira: dano dobrado | Chuva: área no alvo |
| Sacerdote | Cura | 4 | Cura: quem estiver pior | Luz: cura o grupo, fere trevas em dobro |

## Mundo

5 cidades: Pedralva (capital), Geada Alta (norte), Solarque (leste), Cajumar (sul) e Ramagem (oeste).

| Região | Nível | Criaturas |
|---|---|---|
| Campos de Pedralva | 1 a 3 | Lobos, javalis e vespas-gigantes |
| Covas dos Goblins | 3 a 6 | Goblins, fundeiros e ratazanas |
| Selva de Cajumar | 6 a 9 | Serpentes, aranhas e bocas-verdes |
| Serra dos Orcs | 9 a 13 | Orcs, xamãs e ursos |
| Bosque dos Elfos | 12 a 16 | Elfos, entes e fogos-fátuos |
| Charneca dos Mortos | 15 a 19 | Esqueletos, carniçais e espectros |
| Deserto de Solarque | 18 a 23 | Escorpiões, gênios de areia e múmias |
| Picos Gelados | 22 a 27 | Lobos brancos, harpias e gigantes |
| Ninho dos Dragões | 28 a 34 | Dragões, salamandras, guarda-ovos e um ancião |
| Fenda Rubra | 34 a 42 | Diabretes, cães de brasa, demônios e um ancião |

Quatro estradas cruzam o mar. Depois delas o terreno é gerado conforme você anda, com 9 biomas, nomes próprios, baús, anciões e marcos de viagem; o nível sobe 1 a cada 9 casas. O limite técnico é de 32.000 casas para cada lado (cerca de 4 bilhões de casas). Depois das 10 missões principais, os contratos são gerados sem fim.

## História e exploração

Alguém desenha o mundo toda noite, e ele não para de crescer. São 10 capítulos, contados pelos guias das cidades, e 14 **páginas do Cartógrafo** escondidas em ruínas: uma por região e quatro além do mar, cada uma com um guardião próprio. O diário guarda tudo. Depois disso, contratos sem fim levam cada vez mais longe.

Entre um capítulo e outro, os guias fazem **pedidos das cidades**: caçadas sem fim, com um desfecho para cada criatura, pagas em moedas e material. As melhorias mais recentes:

- **Manchas de tinta:** a cada 14 a 22 minutos uma mancha se abre numa região do seu nível. São três ondas, a última com O Borrão, e os bots correm para ajudar.
- **Campeões:** 4% das criaturas nascem velozes, de pedra ou sedentas, com recompensa maior.
- **Bestiário e relíquias:** três marcos de vitórias por criatura e 30 relíquias raras, duas em uso por vez.
- **Obras das cidades:** bots e pessoa doam o material que sobra no mercado; cada obra pronta dá 1% mais moedas, até 15%.
- **Descanso:** o tempo com o jogo fechado rende experiência extra nas vitórias seguintes.
- **Jogar só:** 35% menos dano sem grupo, e estradas onde nenhuma criatura ataca primeiro.
- **Ataques próprios:** 12 das 30 criaturas envenenam, queimam, prendem, correm, empurram, tiram mana, curam as outras ou estouram.
- **Equipamento em 5 partes:** arma com 3 estilos por classe, peito, cabeça, botas e escudo ou amuleto, sem nível máximo.
- **Poções e comidas:** 12 no total, com um elixir e uma comida ativos por vez.
- **Perícias:** Arma, Habilidade e Guarda sobem pelo uso, sem limite.
- **Mente dos bots:** no ranking ou no grupo, *Ver* mostra o que cada bot faz, quer comprar e quanto acha que cada material vale.
- **Escudo de mana:** 45% do dano no Mago sai da mana.
- **Som** gerado na hora, que se desliga na bolsa.

Há 16 títulos para conquistar, aparência e nome editáveis e a **Provação**, um modo mais difícil: criaturas batem 40% mais forte, experiência e moedas rendem 30% a mais, e cair custa 20% das moedas e, no máximo uma vez a cada 10 minutos, 5% do nível.

## Perfis dos bots

São 25 de cada, com escolhas, tempo de cidade e falas diferentes: competitivo, criativo, fã de história, colecionador de equipamento, amante de desafio, explorador, comerciante (compra barato e revende) e social. O fã de história indica ruínas reais e o explorador indica baús reais perto de você.

## Controles

| Ação | Teclado | Mouse |
|---|---|---|
| Andar | WASD ou setas | Clique no chão (segure para seguir) |
| Atacar, trocar alvo | 1 ou espaço | Clique na criatura |
| Habilidades e poção | 2, 3 e 4 | Botões |
| Bolsa, Mundo, Mercado, Grupo | B, M, T e G | Botões |
| Fechar janela | Esc | Botão da janela |

## Aplicativo para Mac

Precisa do macOS 13 ou mais novo. Para montar, com o [Node.js](https://nodejs.org) 22.12 ou mais novo:

```
cd mac
npm install
npm run montar            # ou: node montar.js arm64 (Apple Silicon) / node montar.js x64 (Intel)
open saida
```

O aplicativo não tem assinatura paga da Apple. Um arquivo baixado da internet é bloqueado na primeira abertura: vá em *Ajustes do Sistema → Privacidade e Segurança → Abrir Mesmo Assim*. O programa bloqueia qualquer conexão de rede. O progresso fica em `~/Library/Application Support/Infinda`; para trocar de computador, use *Bolsa → Levar para outro computador*.

## Rodar no navegador do computador

Não há etapa de build nem dependências.

```
python3 -m http.server 8000    # abra http://localhost:8000
node test/simulacao.js         # testa mapa, classes e economia em paralelo
node test/jogadores.js 24      # 8 perfis jogam 24 h simuladas cada (cerca de 20 min em 4 núcleos)
node test/colaboradores.js saida 110   # 20 jogadores no navegador, em tempo real, gravando clipes (precisa do Playwright)
```

## Como a economia funciona

- **Entrada de moedas:** abates e missões. **Saída:** equipamento, chá, taxa de 5% e 10% das moedas ao ser derrotado.
- **Livro de ofertas:** quem anuncia deixa moedas ou material retidos. Uma ordem casa com a melhor oferta, no preço de quem anunciou primeiro.
- **Preço dos bots:** cada bot tem um preço próprio por material. Não vendeu, baixa 7%; não conseguiu comprar, sobe 7%.
- **Escolha de caça:** o bot vai aonde rende mais, somando moedas, experiência e material a preço de mercado.
- **Ritmo:** a experiência dos bots se ajusta ao seu nível (de 0,1× a 20×), para o mundo evoluir junto com você.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `js/dados.js` | Todos os números de equilíbrio, criaturas, itens e missões |
| `js/mapa.js` | Continente, terras geradas e caminhos |
| `js/economia.js` | Mercado e decisões de compra e venda |
| `js/mundo.js` | Combate, classes, grupo, bots e exploração |
| `js/desenho.js` | Toda a arte, desenhada em canvas |
| `js/janelas.js` | Bolsa, mundo, mercado, grupo, ranking, loja e missões |
| `js/principal.js` | Mouse, teclado, salvar e trocar de computador |
| `sw.js` | Funcionamento offline no navegador |
| `mac/` | Aplicativo para Mac: janela, menus, ícone e montagem |

Quer ajudar? Veja [CONTRIBUTING.md](CONTRIBUTING.md). Licença [MIT](LICENSE); as fontes em `fonts/` usam a SIL Open Font License.
