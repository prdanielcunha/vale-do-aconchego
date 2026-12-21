# Estúdio de movimento Vitral Vivo V6 — candidato técnico
Base: 3a4c55110deb54041c7372a7eb3ab3ad3cb51ae0 (V5). Caminho isolado: `vale-preview/rig-lab/v6/`. Nenhum código do jogo, save, sprite canônico ou laboratório V5 foi alterado.

## O que existe
- Referência V5 intacta, com os 27 assets já existentes, 3 vistas reais por herói e esquerda espelhada. A composição de roupas permanece **estática** e bloqueia vistas sem arte.
- Estudo de movimento separado, baseado no solver V4, sem aplicar a pele V4 reprovada. Contém 20 ações de classe (básico + 3 habilidades), 47 famílias de clips e todas as combinações permitidas pelos 37 itens do catálogo anterior, incluindo ferramentas, profissões, exploração, mãos/pés e combate. Inclui sacar/guardar como estudo de transferência de socket. As 20 habilidades têm identidade, duração e evento próprios, mas algumas compartilham o mesmo clip-base; os timings são candidatos, não valores de balanceamento do jogo.
- Timeline em ticks de 60 Hz; controles de passo, evento, terreno, escolha de personagem/vista e playback. O rig é um diagrama técnico, não um sprite. A anatomia estimada da V4 não representa nova aprovação visual.
- Importação de quadros PNG/WebP em ordem de nome, com resolução mínima 512x540 (ou múltiplos inteiros), igualdade de dimensão, ticks únicos e cobertura do evento. A interface mantém os pixels originais importados no pacote JSON; a prévia é reduzida a 512x540.
- Pacote exportável e restaurável, com revisão manual por personagem/vista/ação. O arquivo guarda pixels e metadados; não envia os frames para o jogo. A sessão é volátil até exportar. O usuário precisa revisar identidade, mãos, pés, pegada, oclusões, silhueta, continuidade e equipamento.
- Não se considera uma sequência aprovada por haver uma prévia geométrica. A marcação de revisão é um registro local humano, não um certificado automático de qualidade.

## Reprodução
Na raiz, execute:
```sh
node vale-preview/rig-lab/v6/verify.cjs
node vale-preview/rig-lab/v5/verify.cjs
```
O segundo teste usa @napi-rs/canvas (dependência local opcional) e confirma 32 casos do compositor anterior. O primeiro testa catálogo, combinações e eventos. Resultado: 456 ações parametrizadas, 3.648 combinações personagem/vista, 49.504 amostras em quatro terrenos, 2.168 sequências com eventos e zero ocorrências acima dos limites técnicos de contato de 2 px. Isso não mede qualidade artística, nem garante ausência de defeitos em todos os ticks intermediários. A transferência de socket é estudo de trajetória; não implica o encaixe visual de bainhas, cintos ou suportes específicos.

## Bloqueios para produção
A V5 não contém sprites de poses animadas, mãos em pegada, membros ocultos ou todas as peças em todos os ângulos. Não reutilizar a pele deformada V4, não reconstruir rosto e não preencher slots com arte frontal em lateral. Produzir primeiro as poses-chave ilustradas de Kael/Luna a partir da referência, com mão fechada no cabo, dedos de apoio, sola/pé, cotovelo e joelho. Depois gerar os intermediários, camadas de roupa por pose e vistas nativas. Repetir a matriz para cada classe e profissão. O V6 aceita quadros completos (um conjunto por seleção), ainda não compõe roupas em quadros animados. Zero sequências ilustradas novas aprovadas neste commit. O sistema de equipar qualquer roupa durante qualquer animação e a integração com gameplay ainda estão pendentes. Não fundir com o runtime oficial antes de aprovação visual do proprietário.

## Ordem recomendada de arte
1. Kael e Luna: idle, walk, run, salto, giro; quatro vistas.
2. Espada/escudo, arco (tração e disparo), adagas, cajado/orbe/livro e cura: 20 skills.
3. Guardar/sacar e todas as transições; ferramentas, profissões e exploração.
4. Camadas de equipamento específicas por vista e pose; testes de troca, oclusão e reprodução em escala real.

## Verificação no navegador publicado
URL: https://games.millionsnest.com/vale-preview/rig-lab/v6/. Publicação GitHub Pages concluída. Verificados visualmente o carregamento da referência Kael frontal e Luna lateral, a troca das categorias Guardião, Assassino, Patrulheiro, Mago e Tecelão, evento de mineração e sacar espada, timeline, reprodução e estado do equipamento. Importação de três PNGs sintéticos (sem arte de personagens) passou na validação estrutural; a sequência foi removida sem marcar revisão. O teste prova o fluxo de importação, não a qualidade de uma animação. Não foi feita revisão visual de cada combinação nem teste de restauração de pacote no navegador nesta sessão. Nenhuma alteração ao jogo oficial.
