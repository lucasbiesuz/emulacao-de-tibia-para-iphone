# Como contribuir

1. Faça um fork e crie um branch com um nome curto.
2. Rode `node test/simulacao.js`. As 3 partes precisam terminar em "tudo certo".
3. Teste em celular (390 × 844), tablet (820 × 1180) e computador (1440 × 900) e abra o pull request com uma captura.

Regras do projeto:

- Só arte, nomes e textos originais. Nada copiado de outros jogos.
- Sem dependências e sem etapa de build.
- Mudou equilíbrio? Edite `js/dados.js` e cole no pull request a saída do teste antes e depois.
- Mudou qualquer arquivo do jogo? Aumente a versão `V` em `sw.js`; sem isso, quem já instalou não recebe a mudança.
- Mudou o formato salvo? Quem já joga precisa continuar conseguindo carregar.

Boas primeiras tarefas: uma criatura nova, uma região nova, sons, novas habilidades, troca direta com um bot.
