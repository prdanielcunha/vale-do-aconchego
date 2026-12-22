# Vitral Vivo — palco articulado (21/12/2026)

## Continuidade
Segue o palco autoral publicado em dd4ff464892f1675482f0de79082e0dd89b6c0e8. A versão anterior inclinava o desenho inteiro e mantinha armas/cajados estáticos em parte das habilidades. Esta revisão corrige esse mecanismo na demonstração de classes de `vale-preview/`, sem alterar as artes de referência nem `vale-do-aconchego/`.

## Implementação
- Dez rigs de pose frontal, masculinos e femininos, sobre o atlas existente `art-v2/candidates/lote-01/04-kael-luna-cinco-classes.png`. O quadro de repouso usa diretamente a arte original.
- Ombro, cotovelo e punho são articulados separadamente. A manga é uma malha de textura de duas articulações com transição no cotovelo; a mão e a arma pintadas conservam uma transformação rígida única. A geometria conserva os comprimentos dos membros. O ângulo do corpo inteiro permanece zero.
- Guardião: espada na direita; escudo na esquerda. Ataque básico, provocação, impacto, bastião. A investida desloca o centro e movimenta o braço de escudo, sem girar o personagem.
- Assassino: adagas em mãos distintas, golpe, sombra, investida e véu com poses próprias.
- Patrulheiro: mão esquerda fixa no arco, mão direita aproxima a flecha/corda e libera; passo do bosque com gesto próprio.
- Mago: cajado longo e grimório da referência original com movimentos independentes; projéteis arcanos saem da gema.
- Tecelão: cetro-lanterna e mão livre pesados separadamente; magia verde, círculo, fio e laço vital; laço origina-se da mão livre.
- Campo de treino com posição de repouso estável, sem reposicionar o desenho quando troca a habilidade. Caches dos scripts atualizados.
- Reconstrução das regiões ocultas por mangas/armas usando a textura pintada do mesmo traje. Remoção de pequenos fragmentos desconectados nas máscaras.

## Testes
`node --test tests/preview/*.test.js` — 25 testes/grupos. Inclui os 40 pares ação/personagem ao longo de 101 amostras por ação, deslocamento de punho relativo ao tronco, conservação do comprimento dos membros e da pegada, ausência de giro do corpo, regresso ao repouso e independência entre arma/escudo.
`for id in guard rogue ranger mage weaver; do CLASS=$id PROOFS=/tmp/vale-articulated node vale-preview/tests/authored-stage.native.cjs || exit; done` — 240 frames reais Canvas, seis fases por ação e personagem. Requer @napi-rs/canvas disponível no ambiente.
As folhas de contato foram inspecionadas visualmente; também foram ampliadas as poses das dez variantes para localizar recortes, fragmentos, capas e pegadas.

## Limites e próximo passo
A revisão é um palco 2D frontal articulado para aprovação visual, não uma certificação artística final. A arte original é plana e não revela o que existe debaixo do escudo, cajado, mãos ou cabelo; áreas cobertas são recuperadas com recortes do próprio traje e podem ter pequenas costuras visuais. A investida tem deslocamento, ainda não uma passada completa com animação independente de perna. A integração no personagem multivista do mundo, roupas de loot, caminhada, profissões e exploração não faz parte desta publicação. Não migrar para o jogo oficial até aprovação.
