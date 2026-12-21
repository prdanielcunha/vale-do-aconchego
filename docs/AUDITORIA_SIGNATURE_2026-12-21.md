# Vale do Aconchego — auditoria Signature e retomada de classes

**Base auditada:** [30a6fca0](https://github.com/prdanielcunha/vale-do-aconchego/commit/30a6fca0fc58e1d9714e10a81a08ff61be630dca), no domínio oficial em 21/12/2026. A promoção do jogo foi feita no commit [67b5c297](https://github.com/prdanielcunha/vale-do-aconchego/commit/67b5c29744ee3c42cbcad1c9691ffb7cbc31007d); o commit seguinte registrou o inventário, e o [Pages](https://github.com/prdanielcunha/vale-do-aconchego/actions/runs/50715711774) concluiu com sucesso.

## Confirmado no domínio
- HTML idêntico ao main e mais 59 respostas de scripts, estilos e arte-chave comparadas byte a byte. O HTML ainda rotula a versão como 29.0.0, mas o conteúdo é o Signature posterior.
- Grade 64 × 54, gramado texturizado, árvores canônicas, Kael/Luna originais. Galeria de cinco classes, passivas, talentos e runas permanecem. A galeria não equivale a equipamento modular pronto.
- Seleção revisada por proximidade, visibilidade e alcance; mochila em grade por categoria e três atalhos fixos alimentados pelo estoque. O código de save oficial mantém o próprio namespace; a prévia continua separada.
- 25 arquivos de testes passaram. Em Chromium com toque e dimensões simuladas, a cópia exata do código servido abriu a galeria, apresentou os 4 golpes de Mago e Patrulheiro, iniciou a partida e abriu a mochila. Validação em aparelhos físicos, combate prolongado e FPS sustentado seguem abertos.

## Correção preparada nesta branch
No modo paisagem, a altura mínima do palco empurrava o conjunto de golpes para baixo do rodapé. Com o layout compacto, os quatro golpes ficam visíveis antes do rodapé a 844 × 390 e 667 × 375; a apresentação a 390 × 844 não mudou. O teste de geometria usou Chromium com a marcação da galeria e classes reais. Os 25 arquivos de testes também passaram com o patch. O ajuste só muda estilos e a chave de cache, não toca controles, combate, saves ou renderização de sprites.

## Arquivo visual
O repositório tem 71 imagens na pasta oficial. As sete pranchas dos dois lotes coincidiram **byte a byte** com seus originais no arquivo histórico. O ZIP histórico contém 49 entradas, está íntegro, e não foi encontrado em releases, tags ou no main. O [inventário](INVENTARIO_ARTE_E_BACKUP.md) não substitui o arquivo. Pranchas rejeitadas são histórico, não fontes do runtime.

## Retomada: a mesma identidade, equipamento novo
![Estudo frontal do Kael original, Mago e Patrulheiro](design/kael-canonico-estudo.webp)

Esta prova usa pixels do rosto, cabelo e diadema do Kael publicado e combina peças do lote 01 com um cajado de raiz novo. Não usa as pranchas rejeitadas. É um estudo frontal, não uma integração. O capuz não é obrigatório; se aprovado, deverá deixar o rosto legível e ter encaixe próprio em cada vista. A cabeça não deve ser redesenhada para acomodá-lo.

- **Mago:** grimório aberto em uma mão e cajado na outra; veste longa, não uma troca de cor da roupa base. Provar Páginas Vivas (faceta colocada por um estilhaço do livro), Prisma Suspenso (detonação das facetas com quadros de vitral) e Catedral de Estrelas (círculo no chão, feixes verticais e impacto). Dano em área, sem imitar a cura do Tecelão.
- **Patrulheiro:** cajado longo orgânico sem arco nem aljava no visual final; roupa de trilha e silhueta assimétrica. Provar Trilho de Espinhos (sementes e aviso no chão), Salto do Galho (mudança de posição e semente de retorno) e Bosque Sentinela (raízes surgindo em sequência). Controle e mobilidade; não é só uma troca de skin. O arco e seus itens/runas não devem ser removidos de partidas salvas por uma alteração visual. Definir migração ou especialização antes de trocar o conjunto selecionável.
- **Gates de integração:** primeiro vistas independentes frente/costas/esquerda/direita, Kael e Luna. Ancorar as duas mãos, separar roupa/arma/efeitos, preservar contorno e volumes canônicos. Quando os quadros estiverem aprovados, provar postura, caminhada, preparo, soltura e impacto no zoom de jogo. Não sobrepor braço genérico nem duplicar mão/cotovelo. Manter efeitos de perigo legíveis e prever movimento reduzido.
- **Depois:** validar combate e saves em iPhone e Android; aprofundar chefes/ressonâncias de equipamentos em uma luta piloto; completar atalhos configuráveis; produzir vegetação/biomas e cidade modular. Multiplayer fica depois de estabilizar o solo.

Documentação de referência: [publicação Signature](PUBLICACAO_SIGNATURE_2026-12-20.md), [direção canônica](DIRECAO_ARTISTICA_CANONICA_VITRAL.md), [plano diretor](PLANO_DIRETOR_VALE_IA.md), [arquitetura](ARQUITETURA_MODULAR_VITRAL_VIVO.md) e [expansão](EXPANSAO_MUNDO_COMBATE_MOCHILA.md).
