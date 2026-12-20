# Mapa: circulação e fundações

## Única fonte para locação
`vale-do-aconchego/map-plan.js` descreve vias, pátios, edifícios, pontos de parada, vegetação e mobiliário exterior. `water-model.js` define água e travessias e `cover.js` define montanhas/rochedos; o plano usa essas geometrias, em vez de supor que a arte equivale a um piso seco.

- O trajeto do Rui faz a volta pela frente da cabana e segue livre até a praça; a padaria, a loja de móveis e a casa vizinha têm lotes distintos. Vendinha e posto do Asinha têm acesso a pé, mas as peças ficam fora da passagem principal.
- Ramais, pátios e piso da Ponte do Moinho compartilham as mesmas fiadas de blocos; nas junções, as formas são unidas antes de pintar. Postes e bandeiras ficam nas laterais ou são descartados quando não cabem. Bancos de pedra têm toda a base em terra firme, afastada do tabuleiro.
- Minimapa e mapa maior desenham os mesmos caminhos. Parcelas editáveis não incluem essas faixas fixas; plantações ou peças antigas que entrarem em conflito são realocadas, ou preservadas no save para nova tentativa quando não houver lugar.

## Construção futura
`ValeMap.placement` valida as duas dimensões e a borda de segurança da fundação. Permite terra, grama e piso de pedra, mas recusa casas/objetos existentes, árvores, canteiros, cercas, lampiões, rocha maciça, água, pontes e via pública. A área ocupada proveniente do save é coletada em `checkWorldFoundation`, que já é chamado no lampião. Isso não ativa construção de casas nem muda a regra de atravessar visualmente as casas existentes.

## Conferências
`node tests/vale/map-plan.test.js`: amostra ambos os lados de dez caminhos, três pátios, travessias, folgas das construções, posições de moradores, objetos e hipóteses de fundação. `view-fit.test.js` passa pela renderização da superfície com um desenho simulado, sem medir FPS nem substituir validação visual no iPhone.
