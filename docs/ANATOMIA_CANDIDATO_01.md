# Anatomia — candidato 01 (21/12/2026)

Base: main 30a6fca0fc58e1d9714e10a81a08ff61be630dca. A auditoria confirmou ausência de release de backup no GitHub. O ZIP histórico ainda está na biblioteca, não registrado como asset. Sete pranchas continuam no repositório; as candidatas não são arte de produção.

## Mudanças isoladas
- Laboratório Canvas em `vale-preview/rig-lab/index.html`, com sprites reais existentes, quatro direções (lateral espelhada), duas aparências, cinco classes, repouso, golpe e scrub. Compara implementação anterior e candidato lado a lado; não usa saves.
- A geometria do braço resolve alcance real, preserva comprimento projetado dos dois segmentos e usa a mesma palma resolvida para arma e luva. A luva gira em torno da referência original, sem alongamento variável. O Guardião mantém mão secundária no impacto de escudo; arco usa nock ligado à mão resolvida antes do disparo.
- 3.468 verificações de geometria em V8 e 1.280 chamadas ao renderer com contexto simulado (não são testes de pixels); nenhum erro na execução. Laboratório repete a matriz no navegador.
- Nenhum arquivo do jogo oficial, terreno, save, classes, combate ou catálogo foi alterado. O candidato é uma etapa preparatória, não é aprovação de anatomia completa.

## Gates antes de migrar
1. Comparar frames reais por direção e herói, em zoom normal e ampliado. Reprovar punho dobrado, mão extra, cabo sobre palma e elmo/capa cortados. Mago ainda precisa de livro aberto/capuz próprios, Tecelão de traje próprio. Não tratar facetas procedurais atuais como assets finais.
2. Calibrar pontos de quadril, joelhos e pés; a caminhada lateral atual recorta a mesma faixa inferior duas vezes, portanto não é um rig de botas modular. Validar pé plantado e contato com solo.
3. Criar bases de roupa simples sem perder face/cabelo e separar elementos de armadura, máscaras e vistas independentes; conferir arte de cada camada a partir das referências canônicas. Só então ligar ao inventário, stats e aparência.
4. Validar mobile, combos, passivas e saves. Só integrar candidato após revisão visual; manter fallback. A grade 64×54 e as árvores aprovadas permanecem intactas.

## Resultado visual no navegador
- [Laboratório publicado](https://games.millionsnest.com/vale-preview/rig-lab/) — deploy GitHub Pages [50763027047](https://github.com/prdanielcunha/vale-do-aconchego/actions/runs/50763027047), concluído com sucesso. A página exibiu 3.468 verificações e carregou os seis sprites.
- Inspeção real em desktop: Kael Guardião em repouso e impacto (140 ms); Luna Patrulheira a 140 e 390 ms; Luna Mago a 140 ms. Comparação exibida nas quatro direções. O impacto do Guardião mantém a mão secundária antes ausente, mas o recorte dos membros e a sobreposição de antebraços ainda não atendem ao padrão final. Mago mantém visual legado de cajado sem grimório; Patrulheira ainda precisa de revisão de posição do punho e do arco. Não aprovado para produção.
- Sem erros do jogo observados na amostra de logs; houve mensagens da extensão do navegador, não da página. Não foi medida performance, nem validados aparelho móvel físico, todos os frames ou partidas.
- Próxima etapa: bases canônicas de roupa simples e camadas desenhadas separadamente, com revisões de continuidade de cotovelo, pulso e pé antes de integrar o sistema. Nenhuma outra classe ou bioma deve ser promovido a produção com arte provisória.
