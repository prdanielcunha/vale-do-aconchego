# V7 — entrega parcial Guardião: Kael e Luna
Continua a branch vitral-v7-continuacao-runtime. O pedido de entrega parcial não transforma candidatos em produção aprovada. Não foram modificados arquivos do jogo oficial.
 
## Arte
Nova prancha transparente 1254 × 1254: Luna inteira em quatro poses 627 × 627, corpo de aproximadamente 588 px (base canônica feminina, identidade visual inspirada no sprite original, armadura e escudo da família Guardião). A imagem original gerada foi copiada sem redimensionamento. Âncoras por pose calibradas na linha das botas. Kael mantém a prancha original de 1774 × 887 e o respectivo limite de 400 px por corpo. As duas pranchas são vistas em três quartos à direita; não são perfil puro.
 
## Entrega funcional no laboratório
- Botões Kael/Luna e ações rápidas para estocada, defesa e pose pronta. Arma guardada desativada para Luna, pois não há imagem correspondente.
- 10 entradas candidatas: 5 por personagem (estocada, bloqueio com espada/escudo, bloqueio catalogado como escudo e reuso corporal para Provocação e Bastião). São duas famílias visuais por personagem, não cinco animações originais independentes. Provocação e Bastião têm relógios/eventos próprios e não incluem os efeitos gráficos finais do jogo.
- A troca de personagem não usa a imagem do outro; o player continua bloqueando ações ausentes e não permite candidatos no modo de produção.
- Não estão completos Corte de Espada (corte, não estocada), Impacto de Escudo, ângulos restantes, marcha, saque/guarda, trajes intercambiáveis animados ou outras classes. Os personagens completos em produção ainda não foram aprovados.
 
## Reprodução
`node --test vale-preview/rig-lab/v7/runtime.test.cjs vale-preview/rig-lab/v7/partial.test.cjs`
7 testes passaram: incluindo dimensões reais dos PNGs, recortes, eventos individuais e rejeição de sequências ausentes. O teste usa cabeçalhos reais dos PNGs para dimensões e simula o contexto de desenho, não valida anatomia artística. A nova prancha foi inspecionada visualmente. A validação no navegador é registrada separadamente.

## Navegador remoto
A página foi executada a partir do commit 48ac8fb842a39dc663649df1d36fce0879f6995e via HTML Preview, com os PNGs reais. Confirmados visualmente Luna inteira em repouso e no quadro de impacto da estocada, pausa/retomada, seleção de bloqueio, Bastião concluído, seleção de Provocação, retorno a Kael e disponibilidade da pose guardada somente nele. Não houve validação de marcha nem de efeitos de habilidade, que não existem nesta entrega.
