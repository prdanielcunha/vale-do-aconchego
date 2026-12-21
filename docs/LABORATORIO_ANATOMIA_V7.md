# Vitral Vivo V7 — personagem inteiro, piloto de arte
21/12/2026. O pedido final é um personagem completo pronto para integração: V7 não declara concluída a arte de nenhuma ação. Preserva V5 e V6 e não modifica o jogo oficial nem seus saves.

## Entregue
- Prancha experimental inédita de Kael/Guardião com oito poses inteiras, PNG RGBA original de 1774 × 887. Fonte de referência: a primeira coluna de `art-v2/candidates/lote-01/04-kael-luna-cinco-classes.png`. Não há transformação do corpo ou alteração das artes canônicas.
- Player Canvas independente de quadros inteiros, âncora por quadro, escala uniforme, relógio de 60 ticks/s, alinhamento de impacto com catálogo V6, carregamento de texturas com validação de recorte e bloqueio de sequências ausentes ou não aprovadas. Modo candidato explicitamente opt-in.
- Demonstração em `vale-preview/rig-lab/v7/`: duas sequências candidatas em três quartos, estocada e bloqueio; pose de espada guardada. Não apresentar a pose de espada guardada como transição. A marcha desenhada não alterna os pés corretamente; não habilitada.
- 22 testes existentes do jogo passaram, além dos testes específicos do player. Inspeção visual em Canvas das quatro poses de ataque; pés na linha de chão, sem deformação programática, porém poses discretas e variação de traços.

## Contrato de integração
`new VitralCharacterPlayer.Player(manifest)` (sem opção candidate); `await player.preload()`; `player.play(character,direction,action,{loop})`; `player.advance(dtSeconds)` retorna eventos; `player.draw(ctx,x,y,bodyHeight)` rende uma única imagem integral em escala uniforme com o ponto de apoio em x/y. Use somente sequências aprovadas com imagens reais. O motor oficial continua inalterado.
- O contrato rejeita quadros abaixo de 512 px de corpo ou de área, revisões incompletas, imagens ausentes, recortes fora da textura e sequências sem início, fim ou evento. A validação numérica não comprova anatomia: revisão visual humana continua necessária.
- O manifest.js contém 2 candidatas, 0 aprovadas, de 3.648 combinações técnicas V6. O catálogo V6 é a lista de trabalho, não inventário de sprites.
- A roupa é pintada dentro do quadro piloto. A demonstração não permite trocar livremente as peças, nem representa Luna ou outras classes. Para troca modular combinável, produzir camadas sincronizadas por quadro, de cada ângulo, incluindo pele ocluída, mãos abertas/fechadas e pegadas específicas, máscaras de cabelo/capa e conexão dos equipamentos. Validar combinações antes de liberar. Uma montagem pré-composta de equipamento diferente não é substituto de intercâmbio real.
- Depois da produção visual: manter posição do pé de apoio conforme movimento no mundo, transições sacar/guardar, ação de cada classe, ferramentas de cada profissão, exploração, os quatro ângulos e os dois personagens; verificar em movimento e escala real. Não espelhar equipamento assimétrico automaticamente. Não promover V7 ao jogo enquanto houver lacunas.

## Execução
`node vale-preview/rig-lab/v7/verify.cjs`
`node --test tests/vale/*.test.js`
