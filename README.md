# Maré Funda

RPG original em português, visto de cima e jogado em grade, feito para iPhone. Funciona **offline** e divide o mundo com **200 bots** que caçam, sobem de nível e negociam entre si e com você.

Nome, arte, mapa, criaturas e textos são próprios. É um jogo independente, sem ligação com o Tibia nem com a CipSoft. O jogo não tem servidor, conta, anúncio nem compra: tudo roda e fica salvo no aparelho.

## Números

| Item | Valor |
|---|---|
| Mapa | 96 × 96 casas, 5 zonas |
| Bots | 200, todos presentes no mapa |
| Criaturas | 285 vivas, 7 espécies |
| Materiais negociados | 6 |
| Equipamentos | 5 armas e 5 roupas, depois reforço sem limite |
| Missões | 4 |
| Taxa do mercado | 5% de quem vende |
| Mundo com o jogo fechado | até 480 min simulados ao voltar |

## Jogar no iPhone, offline

1. Abra o endereço do jogo (GitHub Pages) no Safari.
2. Toque em Compartilhar e em "Adicionar à Tela de Início".
3. Abra uma vez pelo ícone com internet. Depois disso funciona em modo avião.

Para publicar a sua cópia: *Settings → Pages → Deploy from a branch → main, / (root)*.

## Rodar no computador

Não há etapa de build nem dependências.

```
python3 -m http.server 8000    # abra http://localhost:8000
node test/simulacao.js         # testa mapa, mercado e bots sem tela
```

## Como a economia funciona

- **Entrada de moedas:** abates e missões. **Saída:** equipamento, chá, taxa de 5% e 10% das moedas ao ser derrotado.
- **Livro de ofertas:** quem anuncia deixa moedas ou material retidos. Uma ordem casa com a melhor oferta, no preço de quem anunciou primeiro.
- **Preço dos bots:** cada bot tem um preço próprio por material. Não vendeu, baixa 7%; não conseguiu comprar, sobe 7%.
- **Escolha de caça:** o bot vai aonde rende mais, somando moedas, experiência e material a preço de mercado.
- **Ritmo:** a experiência dos bots se ajusta ao seu nível (de 0,1× a 2,5×), para o mundo evoluir junto com você.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `js/dados.js` | Todos os números de equilíbrio, criaturas, itens e missões |
| `js/mapa.js` | Geração do mapa e caminhos |
| `js/economia.js` | Mercado e decisões de compra e venda |
| `js/mundo.js` | Combate, bots e criaturas em tempo real |
| `js/desenho.js` | Toda a arte, desenhada em canvas |
| `js/janelas.js` | Bolsa, mercado, ranking, loja e missões |
| `js/principal.js` | Toque, teclado, salvar e carregar |
| `sw.js` | Funcionamento offline |

Quer ajudar? Veja [CONTRIBUTING.md](CONTRIBUTING.md). Licença [MIT](LICENSE); as fontes em `fonts/` usam a SIL Open Font License.
