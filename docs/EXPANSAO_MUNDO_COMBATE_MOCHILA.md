# Vale Vivo — expansão do mundo, combate e mochila (proposta v1)
20/12/2026. A vila atual é a região inicial; os nomes abaixo são provisórios. Preservar a grade 64 × 54, os personagens, a técnica de pintura canônica e todos os saves. Esta proposta complementa DIRECAO_ARTISTICA_CANONICA_VITRAL.md e CIDADE_E_BIOMAS_VALE.json.

## Mundo: regiões independentes ligadas por travessias
- Vale inicial: fazenda, primeiras criaturas, moinho, pesca, vendinha, oficina, história e tutorial. Não transformar a vila em uma metrópole.
- Cidade da Aurora (nome provisório): capital comercial com praça central, prefeitura, igreja/santuário, guilda, mercadão, feira, banco/armazém, hospedaria, ferreiro, alfaiate, curtume, alquimista, marceneiro, joalheria, estábulo e transporte. Cada estabelecimento tem serviços, NPCs, interior e rotina. Economia NPC primeiro; mercado entre jogadores apenas se houver multiplayer validado.
- Bosque dos Cedros: cedros, pinheiros pintados, fungos, ruínas, lenha e ervas.
- Campos do Âmbar: árvores douradas, colheitas sazonais, trigo e pastos.
- Costa dos Espelhos: mangues, palmeiras, areia, pesca e sal.
- Montanhas de Safira: neve, coníferas, minerais e cavernas.
- Brejo das Lanternas: raízes, juncos, flora noturna, alquimia.
- Terras de Cristal: rocha prismática, flora mineral, magia, expedições.
Cada região requer tiles individuais de base e transição, elementos sazonais, flora em estados, construção por kits independentes, bichos e drops locais. A grade nunca é removida. Carregar mapas por ID + coordenada local; guardar posição/região e alterações por região; não duplicar o inventário nem migrar save sem teste. Primeiro validar a vila e um corredor de transição, depois capital e demais mapas.

## Combate: Ressonância do Vale
Inspirar-se no princípio de sinergias de campos e finalizações (Guild Wars 2: https://wiki.guildwars2.com/wiki/Combo_skill), não copiar habilidades, nomes ou efeitos. Já existem 5 classes, básico e 3 skills, dois caminhos de talentos, seis runas. Preservar os IDs e aprofundar as passivas. Catálogo proposto de variantes (não implementado):
| Classe | Combo proposto | Passiva e item |
|---|---|---|
| Guardião | Impacto de Escudo + Bastião → Cúpula do Alvorecer | Cargas geradas ao aparar; runa Solar e ombreiras de defesa aumentam estabilidade |
| Assassino | Véu Noturno + Investida + Lâmina → Corte da Lua Partida | Fendas e toxina; adaga de quartzo + anel de orvalho consomem stacks, sem recursão |
| Patrulheiro | Disparo Repulsor + Tiro Preciso → Flecha de Raiz | Marca, distância e terreno; botas leves + arco de madeira-viva prolongam raiz |
| Mago | Orbe de Cristal + Pulso → Chuva de Facetas | Marcas prismáticas; livro/cajado + colar sintonizado mudam elemento e forma |
| Tecelão | Fio Luminoso + Laço/Círculo → Jardim de Tramas | Tramas geradas por acertos e consumidas por cura efetiva; talismã ou tecido devolvem uma carga com limite |
Ressonância adicional: recurso cultivado, runa, habilidade e Luminho combinam. Ex.: flor lunar → runa lunar + Fendas → Corte da Lua Partida, Luminho noturno gera uma única fenda adicional. Combos são eventos com origem, consumidor, cooldown interno, máximo de cargas, alvo e duração; efeitos de itens não reativam a si mesmos. Primeira implementação futura: uma sinergia por classe, testes de ordem, recarga, economia e feedback claro; nenhum dano provisório aplicado hoje.
## Equipamento
16+ slots lógicos e 18 encaixes visuais já planejados. Um item pode ter duas ombreiras/luvas sem obrigar drops separados, ou slots assimétricos específicos. Item único possui instanceId, definitionId, tier, raridade, afixos, runa e aparência separada. Sem mudança visual por nível isolado; testar as combinações leves, médias e pesadas com base neutra e quatro vistas. Comparação atributos atuais vs novo; talentos, passivas e tags por item; armaduras detalhadas ainda não integradas.
## Inventário
Referência de princípio: Stardew Valley https://stardewvalleywiki.com/Inventory e Terraria https://terraria.wiki.gg/wiki/Inventory. Proposta próprio estilo: grade visual com ícones originais, quantidade, raridade por moldura, seleção, descrição e ações. 24 slots iniciais como hipótese futura (não impor limite ao estoque existente). Atalhos de uso não representam pilhas duplicadas; item mantém a quantidade real, a mochila não ganha peso adicional pela referência. Separar recursos, suprimentos, equipamentos, decoração, missão e moeda. Próxima fase: 4 atalhos configuráveis e persistidos por slot de save; ordenar, dividir pilha e comparar; peso/capacidade apenas após regras aprovadas. Primeiro piloto: grade por categoria, desenhos para poções, sementes, cultivos, materiais, peixe genérico e equipamentos; alguns itens permanecem com glyph legado até ilustração própria. 3 atalhos fixos para vida, mana e energia; checam estoque e evitam gastar com recurso cheio. Não é inventário de capacidade, nem toda peça possui ícone final.
## Target — correção
O target antigo era considerado válido até 710 unidades sem checar tela. Agora valida presença na lista de inimigos, vida, área visível e distância adequada à arma; prioriza inimigo próximo atingível; seleção deliberada próxima permanece, mas alvo distante não impede atacar próximo. Toque inimigo, botão de troca, X para cancelar, toque em chão vazio, Esc/T no PC. A escolha manual de direção não força auto-target. Seleção passiva inicial continua em dois toques para evitar ataque involuntário. Referências conceituais: https://worldofwarcraft.blizzard.com/en-us/news/23876525/ e https://na.finalfantasyxiv.com/game_manual/operation/. 
## Ordem
1. Correção de target, slots reais, atalhos e estabilização da vila.
2. Produzir cedro/pinheiro e tiles de biomas no estilo canônico, validar assets por comparação.
3. Base Kael/Luna, peças por articulação, combos e runas.
4. Capital comercial modular, viagens e regiões, economia e missões. 
