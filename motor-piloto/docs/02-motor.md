# Motor

## Esqueleto (cinemática direta)
quadril → tronco → cabeça, capa, braços (ombro → cotovelo → punho)
quadril → pernas (coxa → joelho → tornozelo)
Matriz do osso = matriz do pai × T(pivô) × R(ângulo) × T(−pivô).
Como as peças já estão na posição de repouso, não há ajuste por set.
Ângulo positivo = horário. Braço para a frente = negativo; joelho dobra = positivo.

## Animações (dados, não desenho)
- Quadros-chave: tempo em ms + ângulos por osso + x/y da raiz; interpolação suave.
- Transição de 90 ms entre estados, sem estalos.
- Ataque: preparação → golpe rápido → impacto (evento) → continuação → volta.
- Impacto: pausa de 70 ms (hit stop), rastro da lâmina; no jogo, também dano, som e tremor.
- Toque durante o golpe fica guardado e encadeia o próximo.
- Tempo real (delta), com velocidade 1×. Nada de prévia em 34%.

## Ordem de desenho (fundo → frente)
capa, perna trás, braço trás, mão trás, escudo, perna frente, quadril, tronco,
cabeça, cabelo, elmo, braço, antebraço, espada, mão da frente.
Na defesa, escudo vem para a frente de tudo. Cada animação pode mudar a ordem.

## Sets
Peça carregada de art/<pasta>/<nome>.png. Se faltar, desenha a forma provisória.
Trocar de set só muda a pasta; o estado da animação continua.

## Falta no motor
Skills por classe, combos, outras vistas, integração com inventário e combate,
movimento pelo mapa, atlas de texturas (juntar e aparar os PNGs para economizar memória).

## Cores
Seletor por matiz no index.html: tecido (azul), metal (dourado) e capa (vermelho). Cabeça e cabelo ficam de fora. Sets novos com outras cores de base precisam de máscaras.
