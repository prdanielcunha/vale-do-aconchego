# Lote 01 — Referências e candidatos de produção modular
Data: 2026-12-20. Acompanhar [ARQUITETURA_MODULAR_VITRAL_VIVO.md](ARQUITETURA_MODULAR_VITRAL_VIVO.md). Lote de conceitos gerados com a ferramenta nativa de imagens e comparado aos assets existentes. Não é arte final de jogo. Nenhum arquivo runtime foi alterado. Nenhum deploy, nenhuma tarefa Codex/Work delegada.

## Decisão da base
Usar Kael e Luna com roupa interna opaca de linho creme, ajustada ao corpo, curta e neutra. Evita nudez, pele vazando e roupa desenhada sobre armadura. Cabelo, rosto, olhos, proporções e desenho originais são canônicos; diadema/lenço viram peças opcionais. Base de frente, costas e perfil, pose de repouso técnica com braços abertos levemente, duas mãos, mesma escala de cabeça, ombros, cotovelos, punhos, cintura, joelhos, pés. A imagem gerada é referência candidata: perfil, cabelo e proporções ainda precisam ser comparados/calibrados frente aos seis WebP originais; não tomar silhueta gerada como canônica sem aprovação. Laterais espelháveis somente para roupa simétrica; armas e acessórios assimétricos precisam de vistas e profundidade próprias. Construir rig por vista com âncoras reais e máscaras de cobertura. Não cortar e rotacionar torso inteiro indiscriminadamente.

## Arquivos candidato
[Manifesto](../vale-do-aconchego/art-v2/candidates/lote-01/manifest.json)
- [01 — Kael e Luna base](../vale-do-aconchego/art-v2/candidates/lote-01/01-kael-luna-base.png)
- [02 — Equipamentos das cinco classes](../vale-do-aconchego/art-v2/candidates/lote-01/02-cinco-classes-pecas.png)
- [03 — Peças de cenário](../vale-do-aconchego/art-v2/candidates/lote-01/03-cenario-modular.png)
Inspeção dos bytes: PNG RGBA, há pixels de alfa zero e pixels parcialmente transparentes, inclusive bordas. Produzidos em pranchas, não peças já recortadas. A prancha cenário tem resíduos cromáticos em certas bordas; todas exigem checagem sobre preto e branco. Grama e água precisam ser verdadeiramente seamless e tiles opacos por natureza (alpha apenas onde máscara ou transição exige). Não confundir fundo transparente com textura de tile.

- [04 — Comparativo visual das cinco classes Kael/Luna](../vale-do-aconchego/art-v2/candidates/lote-01/04-kael-luna-cinco-classes.png) — montagem conceitual, não sprite runtime. A prancha mostra as dez aparências, não dispensa rig e peças individuais.

## Catálogo de produção de personagens (Kael e Luna)
Para cada classe e cada aparência: 3 vistas por peça, espelho permitido por item, máscara de oclusão e encaixes; validar idle, passo, ataque e esquiva. Priorizar peças universais apenas quando comprovadamente compatíveis com os dois rigs. Frente/lado/costas não podem mudar proporções ou mãos.
- Guardião: diadema solar, torso reforçado, ombros, braceletes/luvas, calça/saia de placas, botas, capa, espada longa, escudo solar.
- Assassino: capuz, casaco assimétrico de couro ameixa/carvão, braceletes, calça, botas, capa, adaga esquerda e direita (não fundir).
- Patrulheiro: capuz leve, torso de explorador, luvas, calça, botas, capa de folhas, arco, aljava, flecha, bastão ancestral. Arco exige mão de tração e mão de suporte; bastão alterna visual e habilidades de forma coerente.
- Mago: capuz, túnica amestista longa, luvas, saia/parte inferior, botas, capa, grimório aberto, cajado cristalino. O grimório terá camadas frente/fundo e âncora na mão secundária.
- Tecelão: coroa floral/faixa, torso de linho jade, luvas, saia, botas, manto, cetro-lanterna. Distinta silhueta e efeitos de cura.
- Aventureiro neutro e fazenda: roupa cotidiana, chapéu de palha, bota de trabalho, luva, avental, ferramentas (enxada/regador/machado/picareta/vara). Reusar rig sem perda da identidade. Outros NPCs e Luminhos possuem suas próprias proporções; não aplicar o rig humano automaticamente.

## Catálogo de mundo
Produzir cada elemento em PNG mestre independente; para runtime, atlas empacotado sem perda de semântica, retângulos e pivôs em metadados. Separar tronco/copa se animação e oclusão exigirem; estados árvore, muda, toco; vegetação seca/viçosa; pedras e veios intactos/esgotados. Grama com 8 variantes discretas, terra arada/molhada, caminho pedra e terra com cantos e bordas, água e margens em vizinhança; flora, arbustos e rochas; telhado, parede, porta aberta/fechada, janela e máscara emissiva, chaminé, base de casa, escada, cercas, ponte (tabuleiro, pilares, guarda-corpo), moinho (carcaça, roda com pivô central, canal e água). Reproduzir encaixe geométrico a partir da perspectiva original; não fundir cenários. Futuras estações/biomas mudam materiais e regras sem recriar mundo.
 
## Próximas etapas para virar asset jogável
1. Confirmar direção visual das pranchas. Rejeitar peças que não reproduzam textura original ou mudem formato do rosto. Recortes com alpha limpo, sem halos e sem objetos grudados. As pranchas não são spritesets calibrados.
2. Medir originais: escala de pixels, altura, largura, landmarks e origem; registrar anchor normalizado em referência não recortada, metadados de trimming; transformar por rig e câmera compartilhados. Definir nos originais centro dos pés e bone lengths. Criar assets individuais e vistas adicionais alinhadas, máscaras e camadas.
3. Validar montagem Mago/Tecelão e Guardião em Kael/Luna antes de ampliar o restante. Teste de troca de peças, mãos e armas, ângulo, andar, combate, costas, sombra, zoom e telas tablet/mobile nos dois formatos. Nunca usar imagegen para gerar aleatoriamente cada estado de roupa em jogo.
4. Produzir kit de terreno piloto realmente encaixável, validar grade e transições a 2x2 e 8x8, editar células, colher, cortar árvore, colocar cerca, ponte e moinho; testar colisões, camada de sombra, navegação e save reload. Âncoras: feet/root para personagens, base do objeto para mundo, pivot de rotação para roda, grip/tip para armas, socket para roupa.
5. Integrar em preview com flag, fallback legado, sem mudar IDs de classes e itens. Habilidades derivam de definição única e eventos sincronizados (ver contrato). Testes de save, performance, render, transparência e anatomia antes de qualquer publicação.
Nenhum asset deste lote está marcado como aprovado ou pronto em runtime. Limites: pranchas não têm cada item nos três ângulos, não têm âncoras medidas, animações ou seamless comprovado. Não há garantia de perfeição sem esse trabalho de integração.
