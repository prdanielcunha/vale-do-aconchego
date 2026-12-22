# Como o personagem funciona (versão 39)

## Camadas
1. Ossos (articulações): frente usa `FB`, lado usa `B`. Tela de 1024 x 1024.
2. Corpo base pintado (`BODY`), visível quando uma peça é retirada.
3. Armadura (`FART` = frente, `ART` = lado), ligada/desligada por espaço (`SLOTS`, `ON`).
4. A ordem das camadas está na função `character()`.

## Animação
`FA` e `fwalk` (frente), `A` e `walk` (lado): parado, andar, atacar, defender. Animação gira ossos, nunca depende de um set.

## Espaços
elmo, capa, peito, braços (braço + antebraço), luvas, saia, pernas (coxa + canela), botas, arma, escudo.

## Regras para set novo
- PNG ou WebP com fundo transparente, uma peça por arquivo, desenhada sobre o mesmo corpo base.
- Frente e lado. `_f` e `_t` identificam os dois lados do corpo (ver `catalogo/molde/`).
- Sobra nas juntas; luva sem arma pintada; espada na mão direita e escudo na esquerda.
- `medidas` no catálogo são os 4 números que o motor usa hoje para posicionar cada peça.
- Rodar `python3 catalogo/validar.py` antes de enviar.

## Estado real (o que ainda falta)
- O motor **ainda não lê o catalogo.json**: desenha o set embutido no index.html.
- Ajustes fixos no código para o Guardião: saia e botas de lado, corte da canela, recorte da luva vazia e tinta azul (`#2458c8`) sob braços e pernas.
- Falta a cor por item e a escolha de set por espaço.
- Andar, atacar e defender de frente precisam de conferência no celular.
- A mão com espada usa arte antiga e difere um pouco da mão vazia.

## Próximos passos
1. Motor carregar as peças pelo catálogo. 2. Trocar os ajustes fixos por dados do item. 3. Testar um segundo set.
