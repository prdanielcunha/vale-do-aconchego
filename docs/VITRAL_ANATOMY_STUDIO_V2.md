# Vitral Anatomy Studio V2 — laboratório de desenvolvimento
21/12/2026. Implementação experimental do [plano mestre](VITRAL_ANATOMY_MASTERPLAN.md), isolada do jogo oficial.
**Preview:** https://games.millionsnest.com/vale-preview/rig-lab/v2/
**Não aprovado para produção:** esta versão prova a mecânica de rig e a ferramenta de inspeção; não é uma nova arte final de Kael/Luna.

## Implementação
- Core independente, JavaScript puro em 2D. 8 combinações personagem/direção: frente, costas, lateral nativa e lateral espelhada. 54 juntas por rig, incluindo os 30 segmentos dos dedos das mãos, polegares, pés e pontas dos pés.
- Referência pintada existente em WebP, carregada sem alteração; comparação com rig, zoom e recortes reais de mão/pé. A figura pintada no painel técnico é estática e translúcida, não um skin deformado.
- FK hierárquico, IK analítico de dois segmentos e limites de flexão, preservação de comprimento, correção de altura de quadril, apoio por terreno quadriculado de teste, alvos de duas mãos por projeção alternada, dez perfis de pegada. A geometria de equipamento é proxy (eixo e alvos), não asset final.
- 37 tipos de equipamento/objetos, 47 clipes catalogados, incluindo combate, locomoção, fazenda, mineração, pesca, interações sociais. Muitos clipes compartilham modos procedurais; não são 47 animações pintadas distintas. Quatro contratos iniciais de famílias de habilidade (metadata; não aplicam dano/passivas).
- Timeline a 60 ticks/s, avanço/recuo, loop, eventos em tick fixo, seleção de itens e ações compatíveis, quatro terrenos, ajuste manual da mão e coluna, quadros-chave com interpolação smoothstep, importação/exportação JSON validada. Sem escrita em saves/localStorage.
- Sistema de unidades: pixels da imagem de referência, X à direita, Y para baixo, ângulos em radianos no core (graus na UI). Juntas locais com parent, rest, limits, mirrorId. Direção esquerda espelha a direita; assimetria de equipamento requer arte/oclusão própria.

## Regressão reproduzível
Execute `node vale-preview/rig-lab/v2/test.cjs` em ambiente JS local. Matriz cobre personagem × direção × item × ação compatível × terreno × 4 instantes. Resultado executado no runtime JS durante a implementação:
- 46.464 amostras; 371.712 invariantes de comprimento ósseo; todas finitas.
- 0 amostras com erro de pegada de duas mãos superior a 2 px, máximo 0,249 px.
- 39 amostras com erro de solo/apoio superior a 2 px (máxima penetração 2,149 px); **bloqueio de integração**, não esconder ou interpretar como sucesso visual.
- Teste de não duplicação do evento entre intervalos adjacentes. Não comprova hitboxes, dano, VFX, sincronismo sonoro, deslizamento entre ciclos, oclusão, deformação ou performance de produção.
- Os pontos de braço usam referência anterior; demais juntas são estimativas. Não aprovar a anatomia real a partir de medidas de proxy.

## Próximas entregas obrigatórias
1. Calibrar visualmente cada junta e orientar polegar, dedos, cotovelos, joelhos e pés nas imagens fonte; mapear lados/oclusões. Guardar ajustes por personagem, vista e versão, construir pose neutra aprovada.
2. Recortar as peças pintadas originais por camada (mãos, antebraços, braços, tronco, pernas, botas etc.), criar malhas e pesos, máscaras de roupa e profundidade por vista; testar silhueta, sem mãos duplicadas ou partes flutuando. Não gerar substitutos cartunescos diferentes. Arte de equipamento precisa de pivôs padronizados e contato real em todos os ângulos usados pelo jogo.
3. Mão completa com silhuetas de pegada e oposição real; arco com mão do arco e mão da corda independentes, flecha, livro apoiado, adagas separadas, botas e luvas alinhadas. Proxy não certifica colisão, punho ou dedos.
4. Corrigir 39 exceções, testar foot-lock contínuo, transições, giros, parada, aterrissagem, transferência de peso e limites de todos os membros. Criar clipes exclusivos de combate/profissões em vez de reutilizar modos; adicionar contato com objetos do cenário.
5. Separar camadas de expressão, acessórios e física, compor clips e skills, janelas de cancelamento, eventos de dano/som/VFX, passivas que modificam parâmetros/eventos. Ferramentas de autoria de curvas por junta, rig e equipamentos completos.
6. Validar no navegador real mobile e desktop, capturar comparação canônica, obter aprovação visual e só então integrar no renderizador do jogo. Testar partida antiga, rollback, performance, inventário e terreno. Manter V1 como referência e jogo oficial intacto.

O código do laboratório está em `vale-preview/rig-lab/v2/`. Não altera arquivos do jogo oficial ou seus assets.
