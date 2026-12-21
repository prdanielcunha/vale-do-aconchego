# Oficina de equipamentos — piloto de encaixe 01

Segue o passo 2 do [plano de cidade e equipamentos](PLANO_CIDADE_E_EQUIPAMENTOS_MODULARES.md), depois do contrato de rig. O próximo marco de conteúdo é a rua com casa modular, após validar a montagem em movimento. Este piloto substitui a composição frontal do estudo anterior como referência de implementação.

## Abrir e testar

Abra `vale-preview/oficina-equipamentos.html` em um servidor estático apontado para a raiz do repositório. Em **Misto**, o peitoral e a ombreira de placa combinam com luvas, calça e botas de couro. Troque só o peitoral: o rosto, a base, as demais peças e os itens nas mãos permanecem. Alterne Kael/Luna e examine frente, direita, costas e esquerda. **Mago** começa com grimório aberto e cajado; **Patrulheiro**, com cajado longo de raiz. A enxada pode ser escolhida no lugar da arma. O sistema não deixa equipar escudo ou livro em conjunto com um item de duas mãos.

A oficina vive em `vale-preview/` e é isolada. Não grava saves, não troca equipamentos de partidas e não faz parte do domínio oficial nesta revisão.

## O que é real e o que é provisório

- As bases vêm de `lote-01/01-kael-luna-base.png`, sem diadema fixo. As peças isoladas vêm de `lote-02/02-slots-armadura.png`. Peitoral e ombreiras de placa recorrem a arte individual nas quatro direções de `03-quatro-direcoes-mistura.png`. São regiões independentes no atlas, com dimensões separadas.
- O perfil esquerdo reaproveita a **base neutra** direita refletida; a roupa composta e os props não são um espelho do personagem inteiro. Cada perfil tem pontos de encaixe e ordem próprios. O verso do escudo mostra correias. Escolhas de aparência, mãos e regras de compatibilidade são dados separados, sem efeitos sobre atributos.
- Corte de braços, calças e botas ainda é calibrado na pose neutra. Couro e tecido laterais e traseiros são projeções provisórias. Livro, cajados, escudo, espada e enxada são figuras de checagem de encaixe. Armas de duas mãos bloqueiam o outro slot; **a segunda pegada em movimento** ainda não foi produzida.
- Falta finalizar peças nos ângulos restantes, ajustar oclusão por pose e animar passos, ataque, esquiva e ferramentas. A etapa seguinte é validar em movimento e no zoom real antes de ativar no jogo. Não remover arco, runas ou itens de nenhum save existente sem migração definida.

## Verificação

Chromium em 390 × 844, 844 × 390 e 1200 × 900: quatro vistas renderizadas; troca de personagem, retorno à montagem idêntica depois de recolocar peitoral, independência das luvas, grimório, cajado de duas mãos e enxada. Sem erros de JavaScript ou rolagem horizontal. Não equivale a teste em iPhone físico.
