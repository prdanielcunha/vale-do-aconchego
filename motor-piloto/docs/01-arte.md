# Arte necessária

## Formato de TODA peça
- PNG transparente, 1024×1024, **uma peça por arquivo**, na posição exata que ocupa no corpo (não centralizar, não recortar).
- Vista lateral 3/4 olhando para a DIREITA. Pés na linha y=940, corpo centrado em x=512.
- Pose de repouso: braços e pernas retos para baixo; espada apontando para a frente, na horizontal.
- Cada peça desenhada INTEIRA, inclusive o que fica escondido, com pontas arredondadas sobrando uns 25 px além da articulação.
- Mesma luz (de cima, à direita), mesmo contorno escuro e mesma escala.
- Sem sombra no chão, sem efeitos, sem texto.

## Articulações (x,y)
quadril 512,700 · pescoço 512,500
ombro frente 500,540 · cotovelo 500,630 · punho 500,710
ombro trás 530,540 · cotovelo 530,630 · punho 530,710
coxa frente 495,710 · joelho 495,810 · tornozelo 495,900
coxa trás 530,710 · joelho 530,810 · tornozelo 530,900

## Peças do piloto: 36 PNGs
**art/corpo/ (2):** cabeca, cabelo
**art/armas/ (2):** espada, escudo
**art/set1/ e art/set2/ (16 cada):** elmo, tronco, quadril, capa,
braco_f, antebraco_f, mao_f, braco_t, antebraco_t, mao_t,
coxa_f, canela_f, pe_f, coxa_t, canela_t, pe_t
(f = lado da frente/direito; t = lado de trás/esquerdo)

Além delas, 1 imagem de referência por set (personagem montado em repouso), que não vai para o jogo.

## Depois do piloto
- Set novo: 16 PNGs por vista. Arma nova: 1 PNG.
- Luna: só cabeca e cabelo novos, com o mesmo esqueleto, para os sets servirem aos dois.
- Outras vistas (esquerda, frente, costas): 36 peças cada, desenhadas de verdade.
- Outras classes: mesmas peças de corpo, sets e armas próprios.

## Atualização: arte recebida
O piloto usa art/<peça>.png recortadas de folhas com fundo magenta; a posição de cada peça está no index.html (não é preciso alinhar em canvas 1024). Recebidos: cabelo sem tiara, elmo separado, peitoral, saia e capa em 3/4. Pendente: braços e pernas do lado de trás com desenho próprio; um segundo set de verdade.
