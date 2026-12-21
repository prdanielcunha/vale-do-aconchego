# Continuação do guarda-roupa e verificação do renderizador real

Base: a24dbb3b7a5d93f23a0ee22c1f14456e60d7e2b4. Nenhuma alteração aos arquivos do jogo oficial ou à arte V7.

- O visual de arma escolhido no guarda-roupa deixa de ser sobrescrito pela classe, desde que seja da família de arma da classe e possuído pelo jogador. Espada de Cristal, Adaga de Quartzo, Arco da Floresta e Cajado Aurora usam os mesmos encaixes e movimentos com materiais visuais específicos. Dano, habilidades e arma efetiva seguem o sistema existente. Opções incompatíveis são ocultadas no transmog e ignoradas na aplicação de conjunto.
- Costas em repouso: mantém os braços pintados originais em vez de recortá-los e rearticulá-los sem necessidade. Armas apoiam nos pontos das mãos originais. Guardião agora desenha também a mão distante em habilidade de escudo.
- Matriz de regressão: 2 personagens × 5 classes × 4 direções × 9 armaduras × 6 amostras (repouso, marcha e quatro ações) = 2160, mais 120 verificações de visual de arma/repouso. 2280 renderizações Canvas com pixels reais, 40/40 pares de arma visual distintos. A matriz verifica presença de pixels, não perfeição anatômica ou todos os quadros. A prancha de repouso foi inspecionada e a correção nas costas verificada. 27 testes de gameplay/guarda-roupa e 7 testes V7 aprovados localmente.
- O Chromium local está sem o executável real; a matriz foi executada pela alternativa Canvas nativa. Não alegar aprovação visual de todos os movimentos ou aprovação V7. O V7 ainda tem candidatos e faltam artes independentes de alta resolução, ações de profissão/exploração, trajes com geometria inédita, assimetrias e drops de peças independentes.

## Repetição
`node --test vale-preview/tests/wardrobe-parts.test.cjs`
`node --test vale-preview/rig-lab/v7/runtime.test.cjs vale-preview/rig-lab/v7/partial.test.cjs`
`PROOF=/tmp/vale-matrix.png node vale-preview/tests/render-matrix.native.cjs` (requer @napi-rs/canvas)
`PROOF=/tmp/vale-browser.png node vale-preview/tests/render-matrix.browser.cjs` (requer Playwright e Chromium; CHROMIUM opcional).

## Firebase Hosting
A branch não possui configuração de Firebase e não há CLI autenticado neste ambiente. O script `scripts/deploy-vale-preview.cjs` exige checkout da branch, projeto e site explícitos e publica apenas o canal temporário vitral-v7 (7 dias), isolado do jogo oficial. Nenhum deploy efetuado. Não usar o comando de produção `firebase deploy` para a prévia.

## Verificação adicional no navegador
Commit 56c873334224448eab38c9fa14c7955ddd8d72f2 aberto via HTMLPreview no Chrome cloud. Seletor de classes carregou a arte original de Kael Guardião; Kael Patrulheiro executou Tiro Preciso no campo de treino; Luna Tecelã executou Círculo de Cura no campo de treino. Não houve erro Canvas na inspeção de console após o Patrulheiro. Teste pontual do campo de treino, não teste integral da jogabilidade. O acesso ao HTMLPreview no dispositivo do usuário continua não garantido; não é Firebase Hosting.
