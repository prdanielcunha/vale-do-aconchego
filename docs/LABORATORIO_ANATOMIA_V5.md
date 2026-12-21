# Ateliê de Equipamentos V5 — corpo canônico preservado (21/12/2026)

A solicitação de Daniel reprova a aparência mecânica da V4 e fornece três pranchas de referência. A V5 interrompe a deformação geométrica do corpo e utiliza diretamente as ilustrações originais com transparência, arquivadas em Vale_do_Aconchego_Arquivo_Visual.zip. Nenhuma parte do rosto/corpo foi redesenhada por código ou por geração de imagens. Foram extraídos recortes RGBA; os seis corpos em WebP lossless têm zero diferença de alpha e zero diferença de RGB nos pixels com alpha não nulo quando comparados à prancha original. Os recortes de roupas são dimensionados para a base e não alteram o corpo. A esquerda do corpo é espelhada; o peitoral/ombreira esquerda do Guardião tem arte própria.

## Entrega
- URL: https://games.millionsnest.com/vale-preview/rig-lab/v5/
- 6 bases originais inteiras (Kael/Luna × frente, direita, costas).
- 21 assets de roupa/acessório extraídos das pranchas: peitorais e ombreiras do Guardião em 4 vistas, peitorais e ombreiras frontais do Patrulheiro/Mago, calças de couro e do Mago frontais, botas frontais de 5 famílias, anel e colar.
- 16 slots configuráveis. Peça importada por personagem/vista/slot; ajuste de posição e dimensões com proporção preservável. Sem arte de uma vista, não há substituição por arte frontal.
- Mistura independente de peitoral, ombros, calças e botas; comparação de quatro vistas. PNG transparente composto e por slot; JSON com encaixes e procedência. As importações ficam na sessão do navegador, não são persistidas no repositório nem incluídas no JSON como pixels.
- Verificação estática: 32 casos de composição, pele/rosto não redesenhados, pixels de região superior do rosto preservados, base sem equipamento idêntica ao modo base, ausência de vista bloqueada. A prova visual é gerada pelo mesmo compositor, não um mockup.
- Provas visuais: [quatro vistas](../vale-preview/rig-lab/v5/prova-quatro-vistas.jpg) e [mistura frontal](../vale-preview/rig-lab/v5/prova-mistura.jpg).

## Limites e critério de aprovação
V5 é prova estática. O corpo não tem articulações animáveis neste estágio. Não se afirma que todo tipo de roupa já exista em quatro vistas ou encaixe automaticamente: uma peça nova precisa de arte transparente, vista e ajuste de âncora adequados. As imagens de referência de classes são conceitos, não sprites intercambiáveis completos. Não há ainda mãos em pegadas independentes, animações ou assets finais de todas as classes; é necessário desenhar os frames e as partes ocluídas sobre a mesma referência canônica. Não retomar a deformação geométrica da V4. Preferir validar silhuetas, máscaras de cabelo/pele, todos os ângulos e poses na escala real do jogo antes de produzir a matriz de animações. Preservar toda a versão V4 como experimento reprovado e não alterar jogo, estágios, saves ou domínio do jogo principal.

## Reprodução
`node verify.cjs` na pasta V5 em ambiente com @napi-rs/canvas. O manifesto assets.json registra os recortes originais; o código extract.cjs e preflight.cjs documenta extração e geração das provas, referenciando as fontes do backup histórico, não imagens recriadas.
