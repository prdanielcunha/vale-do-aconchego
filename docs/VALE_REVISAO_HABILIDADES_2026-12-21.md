# Revisão da gravação — Vitral Vivo (21/12/2026)

Base: 853d017174446df532a0edead465cf14eb5b4e9b. Escopo exclusivo de vale-preview e testes da prévia. Nenhuma mudança na pasta oficial ou no formato do save.

## Diagnóstico

A gravação de 33 s mostra a galeria, não o mapa jogável. Patrulheiro, Mago, Tecelão e Guardião estavam visíveis; Assassino e Luna não aparecem. O Impacto de Escudo usava escudo atrás do tronco e espada no primeiro plano. Separadamente, classes.js disparava ValeFX.begin('blade') para o Impacto de Escudo durante o combate real. A trajetória da mão de guarda e a recuperação abrupta do gesto dificultavam ler o ataque. Os trajes animados não correspondem à ficha original de dez personagens: ainda são o rig anterior com recoloração e acessórios.

## Correção incremental

- Guardião: mão da espada baixa durante as três habilidades defensivas, escudo articulado em primeiro plano, uma mão por membro e efeito de impacto próprio, mantendo dano, alcance, talentos e bloqueio por obstáculos.
- Mago e Tecelão: gestos de magia de área/proteção/cura distintos do projétil, recuperação suave; Assassino: Véu sem golpe de adaga; Patrulheiro: soltura da corda separada da recuperação e dois encaixes de mão.
- Usa a folha PNG transparente original de equipamento (blob 535fad38d626932d5c8d662860d2916e5996b237; já existente no repositório) como fonte de espada, escudo, adaga, grimório, cajado e cetro. A geometria articulada do arco é mantida. Variantes dropadas ainda usam suas paletas existentes.
- A galeria permite examinar um quadro fixo da habilidade; a ficha original está identificada e visível. Não altera equipamento salvo.
- Teste de combate real garante efeito shield e ausência de blade para Impacto de Escudo; teste de coordenadas verifica mãos separadas e espada baixa, nos seis sprites-base.
- Comando de prova: SKILL_PROOF=/tmp/vale-skills.png SKILL_ONLY=1 node vale-preview/tests/render-matrix.native.cjs (40 poses, ambos os personagens, quatro ações por classe). Testes Node: node --test tests/preview/*.test.js vale-preview/tests/wardrobe-parts.test.cjs vale-preview/rig-lab/v7/{runtime,partial}.test.cjs.

## Bloqueio de integração oficial

A arte original dos trajes precisa de partes animáveis, costuras, vistas laterais/traseiras e roupas com anatomia equivalente para todas as classes/ambos os personagens. A ficha frontal não resolve isso sozinha. A prévia ainda não atende integralmente ao padrão visual aprovado. Não promovê-la para o jogo oficial até aprovação de anatomia, vestes e cenário de combate real.

## Resultado observado após publicação
Branch de trabalho: 6476a5b740ca72ff29ca0fc67158adf0b1bc1d06. Main (somente 6 arquivos de vale-preview): 400ba7eb95665485082dabecdebc40aec6be02bd. GitHub Pages run 50897125291 concluído com sucesso. 36/36 testes Node; 2280 renderizações nativas de matriz, 40 variantes distintas e nenhuma falha de presença; 40 poses de soltura renderizadas e inspecionadas. No Chrome remoto, a nova galeria mostrou o controle de quadros, a ficha original, o Impacto de Escudo de Kael e Luna com espada baixa e escudo à frente e a pegada de Luna Patrulheira. Criada partida de teste na prévia (slots separados do oficial) e executado Impacto de Escudo no mapa: gasto de mana e cooldown de 5s confirmados no HUD, sem alvo inimigo nesse teste. Não é aprovação completa de todas as poses, da qualidade dos trajes ou de combate contra inimigos no navegador.
