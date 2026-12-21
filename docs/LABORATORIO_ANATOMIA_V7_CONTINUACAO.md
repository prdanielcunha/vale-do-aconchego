# Vitral Vivo V7 — continuação do runtime
Base: 7fa5c166e68eb3b96a368de9972f90b70738d414. Não é V8 e não substitui a arte ou a documentação V5–V7.
 
## Reutilização implementada
O catálogo V6 tem 456 ações, 2 personagens e 4 direções (3.648 combinações técnicas). São 436 famílias exatas item/clip/transição antes das variantes. As 20 habilidades de classe podem usar a família de movimento existente, sem duplicar os desenhos, desde que haja revisão artística explícita e um marcador visual do evento. A mudança de tempo é por trechos ao redor do evento, sem interpolação geométrica de anatomia. A compatibilidade de uma família não prova que o figurino ou a pose servem a toda habilidade.
 
`runtime.js` estende o player V7. `expand(manifest,{candidate:true})` inclui vínculos explícitos de reuso; o modo padrão só aceita a arte aprovada. Um vínculo não pode mudar item, clip, transição, personagem ou vista, e não pode promover uma fonte não aprovada. Para um movimento sem evento técnico (por exemplo esquiva), a habilidade pode declarar `sourceEventTick` exclusivamente em um quadro real da fonte. Retiming que colapsa quadros é rejeitado.
 
Exemplo de vínculo de contrato, não inventário de arte:
```js
{character:'kael',direction:'front',source:'motion.bow.shoot',
 action:'ranger.basic',approved:false,review:{}}
```
 
## Equipamentos sincronizados
`Runtime` aceita `manifest.outfits`, com id, character, direction, action, approved, review e frames. Cada frame do traje deve registrar tick, base (identidade exata do recorte via `exactFrame`) e layers. A primeira camada é o corpo modular, as demais são peças transparentes e máscaras na ordem artística. Cada camada possui slot único, role, file, x, y, w, h iguais às dimensões do quadro de corpo. O compositor usa a mesma escala uniforme e âncora de chão para todas; não usa a peça estática frontal V5 em ações laterais. A aprovação é da combinação completa; nenhuma combinação automática de peças ainda não revisada é liberada. A validação estrutural não confirma que a imagem realmente contém pele, mãos ou equipamento corretos.
 
`Actor` controla item equipado, direção e ação em execução; não permite interrupções de ação ou troca de arma sem o evento correspondente. Para finalizar um loop, `stopLoop()` deixa o ciclo corrente terminar. `request` retorna false para ausência do quadro, traje ou item incompatível. O evento retornado por `advance` preserva a identificação e o evento da habilidade de destino. O motor oficial não foi modificado.
 
## Testes
- `node vale-preview/rig-lab/v7/verify.cjs`: teste original V7 passou.
- `node --test vale-preview/rig-lab/v7/runtime.test.cjs`: 6 testes passaram; 3.648 reproduções sintéticas de contrato, 160 vínculos de habilidades (20 × 2 × 4), rejeição de mudanças de item/ângulo/personagem, troca de traje sincronizada, transições de equipamento e bloqueio de arte não aprovada.
- `browser.test.cjs`: teste do laboratório existente, seleção de personagens/ações, estocada, bloqueio e ausência de arte, viewport mobile. Para executar, instalar Playwright e Chromium oficiais, servir a raiz via `python -m http.server 8099`, executar `node vale-preview/rig-lab/v7/browser.test.cjs`. A execução local foi bloqueada por falta do executável real Chromium. O navegador remoto confirmou o piloto publicado original e renderizou a continuação diretamente do commit 3230b86203a495bde85e96a3f8c804cddfbeb53c via HTML Preview. Inspecionados visualmente corpo inteiro e interface nova; testados seleção Luna (reprodução bloqueada e 456 ações sem arte na vista), categoria Mago (quatro ações), Kael/Combate/bloqueio (reprodução concluída), estocada (evento impact) e pausa/retomada. Não foi validado viewport mobile neste navegador remoto, nem arte inexistente.
 
- `node --test tests/vale/*.test.js`: 22/22 testes do jogo oficial passaram após recuperação dos scripts e das três texturas referenciadas pelos testes. Nenhum arquivo do jogo oficial foi alterado.

## Lacunas que impedem lançamento
O manifesto original está intacto: apenas 2 candidatas de Kael em três quartos e 0 sequências aprovadas. Não existe atlas de movimento de Luna, das outras classes, ferramentas/profissões ou troca de roupas animada real. A prancha piloto não atende à resolução mínima de 512 px de altura de corpo. Os testes usam imagens sintéticas em memória exclusivamente para verificar o contrato, não para o jogo. Nenhuma arte estática ou de outro personagem foi apresentada como movimento completo, nenhuma aprovação foi fabricada. A etapa restante é produzir e revisar atlas integrais/camadas sincronizadas nas vistas corretas, alimentar o manifesto e executar testes reais antes de integrar o runtime. Esta continuação é infraestrutura testada, não personagem finalizado.
