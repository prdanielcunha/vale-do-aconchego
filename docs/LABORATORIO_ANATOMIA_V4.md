# Oficina de anatomia Vitral V4 — 21/12/2026

**Preview isolado:** https://games.millionsnest.com/vale-preview/rig-lab/v4/
**Escopo:** fechar a arquitetura experimental de personagem, equipamento e ações sem tocar no jogo nem nos saves. Não é aprovação artística nem lançamento de personagens em produção.

## Decisão de arquitetura
V3 deforma recortes de arte vestida, sem pixels de superfícies ocultas. V4 usa novos volumes independentes, pele e roupa básica de linho, conserva cabeça/cabelo nos recortes das fontes originais da V3, e redesenha o corpo e as articulações no Canvas. A vista esquerda continua espelhada da lateral direita: não é uma ilustração artesanal assimétrica inédita. O corpo não é uma imagem única. O palco possui grade e terreno; exportações não possuem fundo. Sem dependências externas, storage ou conexão com saves.

## Recursos
- Kael e Luna, 4 direções, 37 objetos, 47 ações disponíveis, 4 terrenos de ensaio, 60 ticks/s.
- 6 famílias visuais de equipamento (linho básico e 5 conjuntos de estudo, não uma alteração das classes do jogo); 13 slots removíveis/misturáveis. Peitoral, ombros, luvas, calças, botas, cinto, capa, colar e anéis são peças independentes. Silhuetas iniciais de peitoral e ombros variam por família.
- Rig com IK de braços/pernas e comprimentos constantes, alcance de duas mãos, pé de apoio, alvos dependentes da ação, limites e perfis de pegada; mão desenhada em camada traseira e frontal do objeto.
- Objetos visíveis para todo o catálogo: espadas, escudo, arco, besta, cajado, grimório, adagas, cetro, varinha, orbe, garras/manoplas, machados, ferramentas de fazenda/mineração/pesca e itens de interação. Geometrias procedurais são candidatos; não são sprites canônicos aprovados.
- Controle de tempo, velocidade, quadro, direção, esqueleto, grade, referência sobreposta, ajuste do alvo da mão, eventos e comparação de quatro vistas. Exporta PNG transparente do quadro, JSON e ZIP com camadas em coordenadas comuns e ordem de composição, além do atlas da ação em 4 vistas a 15 fps com eventos de 60 ticks/s.
- A roupa possui sombreamento e detalhe procedural; não equivale à pintura original entregue pela IA em pranchas anteriores. Cabeça usa pixels originais (recorte). Não se afirma que todos os encaixes sejam visualmente perfeitos. 

## Verificação reproduzível
`node vale-preview/rig-lab/v4/verify.cjs`
Resultado local: 104.832 amostras (2 personagens × 4 direções × pares objeto/ação × 4 terrenos × 9 posições temporais); 0 desvios acima de 2 px para apoio/solo; erro máximo de alcance da segunda mão 0,4861 px; penetração/contato máximo 0 px; diferença máxima de comprimentos 6,4e-14 px. 1.776 combinações personagem/vista/objeto/conjunto exercitaram os caminhos de desenho completo e por camada com contexto substituto. Eventos testados em intervalos subdivididos. A simulação não é inspeção de cada pixel, nem prova de realismo de todos os frames. O teste também não cobre ajustes manuais arbitrários.
 
## Critérios para aceitar material no jogo
1. Aprovar identidade e proporções de Kael/Luna comparando capturas lado a lado com a arte original.
2. Aprovar a pintura das peças e todas as vistas, incluindo vistas assimétricas e movimentos largos. A autoria procedural é utilizável como rig de referência, não substituição automática do Vitral Vivo.
3. Validar poses de arco, espada, livro, luvas, botas, manoplas, ferramentas e ações futuras; revisar sobreposição dedos/cabo, palmas, solas e capas. Confirmar pegadas em escala de jogo, não apenas erro numérico.
4. Produzir atlas/PNG final das partes e animações aprovadas; conferir transparência real, sangria, ordem de camadas, âncoras e escala.
5. Sincronizar metadados de item, atributos, passivas, efeitos, janelas de cancelamento e combos no motor do jogo somente depois de validação. V4 não implementa lógica de gameplay ou balanceamento.
6. Preservar saves, personagem original, terreno quadriculado e arte de vegetação/biomas/estruturas. Nenhum asset experimental deve ser integrado sem validação.

## Pendências explicitamente não ocultadas
- Texturas pintadas e superfícies ocultas definitivas; o laboratório desenha candidatos de forma reproduzível em Canvas, mas não produz automaticamente ilustrações canônicas acabadas.
- As 47 ações compartilham um solucionador e curvas paramétricas; são diferenciadas por alvos, mas não são 47 animações artesanais únicas. Falta revisão quadro a quadro, rig de montaria e interação com entidades reais, física de capa/cabelo, anti-interseção de todos os itens e oclusão refinada.
- O export inclui quadro selecionado e atlas da ação selecionada nas quatro vistas a 15 fps; não atlas completo de todas as animações, nem pacote de assets finais prontos para produção.
- A interface de laboratório não altera HUD, inventário, habilidades, biomas ou target do jogo. Essas mudanças pertencem à integração posterior.

## Inspeção inicial em navegador
O preview V4 foi aberto no domínio oficial. Kael frontal, armadura Guardião e espada longa, Luna lateral com arco foram inspecionados. Na primeira publicação, a cabeça frontal apresentava uma lacuna no pescoço; revisamos gola, volume do pescoço, junção dos ombros, postura neutra e solas das botas. A matriz de 104.832 amostras foi repetida após a revisão: 0 desvios acima da tolerância. A revisão artística de todos os frames permanece obrigatória.

Exportações ZIP de camadas e atlas de quatro vistas dispararam downloads reais no navegador. A revisão 4.1 usa versão nas URLs de scripts para evitar cache de arquivos antigos após a implantação. A integridade interna dos downloads não foi reaberta no navegador.

## Revisão 4.2: apontamento visual de Daniel
Reprovada a reutilização de decoração frontal no perfil e nas costas, e a linha de recorte da junção cabeça/tronco. Foi criada uma topologia sagital assimétrica para direita/esquerda; traseira com costura dorsal, sem joia frontal, com capa sobre o dorso; fivela frontal apenas na frente e perfil estreito no lado; colar com projeção lateral; máscaras por vista removendo pedaços de escudo/roupa de cabeça e mantendo cabelo; gola e pescoço com continuidade. A matriz numérica foi repetida e passou, mas aprovação artística requer comparação visual da revisão publicada.

**Revisão 4.3:** revisão 4.2 verificada no navegador, Luna lateral com arco/frame 26; brasão frontal eliminado, porém permaneceu uma faixa de fundo entre cabeça e gola. Corrigida âncora cervical por personagem e direção, com deslocamento da gola e volume de pele até a cabeça. Matriz executada novamente sem desvios acima da tolerância. Não tratar a correção numérica como aceite da pintura.
