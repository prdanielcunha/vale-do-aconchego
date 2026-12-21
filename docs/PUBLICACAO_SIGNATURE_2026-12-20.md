# Publicação — Vitral Vivo Signature · 2026-12-20

## O que foi promovido
Prévia `vale-preview/` → domínio oficial `vale-do-aconchego/`, usando o código da ramificação feat/vitral-signature-pilot (a1ce2c5594bf2eb34a22177fece7db623c26bcc6) e o comportamento visual padrão da prévia (ce13e4daf64a059ecbd4599760214d26c76c431f). A versão oficial conserva o namespace de saves original; a prévia mantém o namespace isolado. Signature é padrão, com opção de diagnóstico ?vitral=legacy. O histórico anterior fica preservado.

- Grade visual 64×54, textura piloto de grama, árvores originais, identidade Kael/Luna.
- Seleção de alvo por distância/visibilidade, troca e liberação; dez testes de regras passaram.
- Mochila em grade, categorias, ícones iniciais e três atalhos de poção ligados ao estoque real. Ajuste de contraste dos contadores e posição dos atalhos.
- 17 testes do contrato Signature passaram. Testes unitários executados em JavaScript; a validação de combate real e dispositivos móveis permanece necessária.

## Arquivos de arte
A pasta oficial contém 71 arquivos de imagem (incluindo originais, sete pranchas candidatas, exportações modulares e texturas piloto). As duas pastas de candidatos e respectivos manifestos permanecem preservadas, não são todas aprovadas para o runtime:
- [Lote 01](../vale-do-aconchego/art-v2/candidates/lote-01/manifest.json)
- [Lote 02](../vale-do-aconchego/art-v2/candidates/lote-02/manifest.json)
- [Biblioteca original](../vale-do-aconchego/assets/)
- [Piloto](../vale-do-aconchego/art-v2/pilot/)

Imagens de inspiração pesquisadas na web não são assets próprios e não foram copiadas para o jogo. Pranchas não equivalem a sprites calibrados. Não há garantia de correspondência binária com toda imagem ou vídeo de conversas antigas que não esteja identificado no repositório.

## Próximas entregas (não implementadas nesta versão)
Armaduras e armas intercambiáveis em todas as vistas, rig calibrado e animações; biblioteca definitiva de ícones e capacidade/atalhos personalizáveis; ressonâncias entre habilidades, equipamentos e runas; kits de árvores, biomas, cidade central e mercado.
- [Plano diretor](PLANO_DIRETOR_VALE_IA.md)
- [Direção canônica](DIRECAO_ARTISTICA_CANONICA_VITRAL.md)
- [Expansão](EXPANSAO_MUNDO_COMBATE_MOCHILA.md)
- [Arquitetura modular](ARQUITETURA_MODULAR_VITRAL_VIVO.md)

A publicação é realizada pelo fluxo existente do GitHub Pages. Validação visual no domínio após propagação.
