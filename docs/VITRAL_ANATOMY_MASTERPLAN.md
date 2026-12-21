# Vitral Anatomy — especificação mestre
Status: arquitetura proposta, aprovada como direção pelo proprietário em 21/12/2026; implementação e validação pendentes.
## Restrições
Preservar Kael, Luna, Vitral Vivo, terreno quadriculado, partidas existentes e site estático HTML/CSS/JS sem build (README atual). Sem Blender, Unity, Unreal, Spine, Mixamo, serviços pagos ou ferramentas externas de autoria. Não usar Codex/Work sem autorização específica. Não migrar renderizador sem auditoria e prova visual. Arte original é fonte de verdade; diagramas esquemáticos anteriores não são assets aprovados.
## Arquitetura
Separar Anatomy (proporções e limites), Skeleton (hierarquia), Skin (malhas/arte e pesos), Grip (poses e contatos), Equipment (sockets), Motion (clips, camadas, transições), Balance/Contact (IK e apoio), Combat/Skills (eventos e composição), Interaction (profissões), Expression, Physics, Studio e Validator. Implementar como módulos do motor existente, não quinze motores.
Rig canônico: root, pelvis, spine, chest, neck, head, clavículas, braços, antebraços, mãos, dedos com três segmentos e polegar com oposição, coxas, pernas, tornozelos, pés e dedos; torção auxiliar conforme necessidade. Proporções por personagem; retargeting preserva comprimentos e escala. Não impor contagem de ossos antes de validar arte. Se 2D, usar hierarquia, malhas e ordenação de profundidade por direção; se 3.5D/3D, quaternions, skinning e sockets espaciais. Não confundir desenho com rig.
## Contratos de dados
Versionar JSON de rig, pose, clip, item, skill, contact e character. IDs estáveis, unidades explícitas, coordenadas locais e convenção de eixos documentada. Rig: joints [{id,parent,restTransform,limits,mirrorId}], meshBindings, sockets. Item: id, slot, mesh, gripProfile, primarySocket, secondaryTarget, dimensions, massHint, collisionProxy, allowedActions. Clip: id, duration, tracks, contactWindows, events, rootTrajectory, blendPolicy. Skill: id, clips, equipmentTags, phases, cancelWindows, hitEvents, modifiers, effects. Validar referências, números finitos, ciclos e limites. Separar estado persistente de estado transitório.
Exemplo ilustrativo (não API implementada):
```json
{"id":"pickaxe.basic","slot":"hand.right","gripProfile":"power.cylinder","primarySocket":"grip.primary","secondaryTarget":"grip.support","allowedActions":["mine.swing","carry.idle"],"dimensions":{"handleDiameterM":0.035}}
```
## Pipeline por frame
Input -> intenção/estado -> seleção e mistura de clips -> root motion conciliado com colisão -> FK -> IK de pés e quadril -> IK de mãos e contatos -> limites e correções -> skinning -> acessórios -> render. Eventos de gameplay em tick fixo, não dependentes de FPS. Uma mão dirige arma, segunda segue alvo da arma; evitar ciclos de dependência. Em arco, mão de apoio fixa arco, mão de tração dirige corda; flecha sai no evento release. Livro apoiado na palma com dedos reais, sem duplicação. Botas acompanham malha/pé; esconder corpo coberto quando necessário.
## Mãos e pés
Perfis: relaxada, punho, cilíndrica, pinça, esférica, apoio, apontar, garra, gancho, duas mãos. Dedos flexionam por articulação e contato com proxy do cabo; polegar opõe; não escalar dedos para simular pegada. Testar silhueta e oclusão em todas as direções. Foot lock durante apoio, alvo por terreno, ajuste de quadril, IK two-bone/FABRIK com pole vector e limites; liberar na fase de balanço. Evitar deslizamento, hiperextensão, penetração e flutuação.
## Catálogo extensível
Armas: espada curta/longa/duas mãos, escudo, adaga dupla, arco, besta, lança, machado, martelo, foice, cajado, cetro, varinha, grimório, orbe, correntes, manoplas, garras, desarmado. Cada família tem pegada, postura, alcance e clips próprios. Combate corporal: socos, chutes, bloqueios, esquivas, combos, reações e magia corporal. Transferência de peso envolve pés, quadril, tronco, ombros. Fases antecipação, execução, impacto, continuação, recuperação; sincronizar dano, som e VFX. Passivas e itens modificam parâmetros/eventos, não anatomia.
Profissões: enxada, pá, regador, sementes, cestas, picareta, martelo, vara de pesca, rede, tocha, mapa, baú, escalar, empurrar, carregar, serrar, forjar, cozinhar, poções, construir, colher, acariciar, montar, sentar, dormir, comer, beber, cumprimentar. Prever objetos de uma/duas mãos e contatos com mundo. Novas raças não humanoides exigem rig próprio.
## Studio no navegador
Página isolada de produção: carregar personagem real, seleção de equipamento, câmera/direções, zoom mãos/pés, overlay rig opcional, timeline com scrub, passo quadro a quadro, edição de pose/curvas, inspeção de sockets, limites, contato, export/import JSON, fixtures de terreno, comparação visual com arte aprovada. Sem dependência de editor externo. Não publicar diagramas feios como assets.
## Sequência de entrega
0. Auditar main, renderizador, documentação, assets originais, saves e deploy; registrar baseline visual e técnico. 1. Prova anatômica de Kael/Luna sem alterar jogo oficial: pose neutra, mãos/pés e vistas. 2. Rig e deformação com testes; 3. Pegada espada, livro, arco, picareta, punho e botas; 4. Idle/walk/run/turn/stop/jump e contato; 5. Combate por família e composição de skills; 6. Profissões; 7. Studio completo, NPCs, otimização e integração gradual. Cada fase deve ter evidência visual, testes e commit; só integrar após aprovação visual. Manter saves e rollback.
## Critérios de aceitação
Sem mãos extras, dedos fundidos ou membros deslocados; cinco dedos por mão quando visíveis conforme arte; arma envolvida pela mão; nenhum cabo atravessando palma; botas alinhadas; cotovelos/joelhos dobram corretamente; contato de pés estável; transições sem saltos; equipamento não atravessa corpo de forma visível; dano sincronizado; mesma identidade visual em todos os ângulos; desktop e mobile. Medir erro de contato, deslizamento, limites, penetração e frame time com tolerâncias calibradas no protótipo; testes determinísticos, snapshots e matriz personagem × item × ação × direção. Testar migração de save e regressão. Não declarar qualidade AAA ou perfeição sem evidência.
## Referências técnicas para consulta
- https://threejs.org/docs/pages/CCDIKSolver.html
- https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_020_Skins.html
- https://dev.epicgames.com/documentation/en-us/unreal-engine/hand-ik-retargeting
- https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine
- https://en.esotericsoftware.com/spine-demos
Referências conceituais, não dependências do projeto; links não revalidados nesta etapa.
