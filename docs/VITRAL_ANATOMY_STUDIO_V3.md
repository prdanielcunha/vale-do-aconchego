# Vitral Anatomy Studio V3 — arte original articulada
21/12/2026. Preview separado: https://games.millionsnest.com/vale-preview/rig-lab/v3/
Plano: [especificação mestre](VITRAL_ANATOMY_MASTERPLAN.md), [V2](VITRAL_ANATOMY_STUDIO_V2.md).
**Candidato técnico/visual, não produção.** Nenhum save, terreno, jogo oficial ou imagem canônica modificado.

## Decisões e escopo
- As seis fontes WebP originais continuam a fonte de verdade. Quatro direções por personagem (esquerda espelhada). Reaproveitamos e ampliamos máscaras de braços do V1 para capturar contornos; o raster usa a mesma grade global entre camadas de uma articulação, calibramos pontos de pernas, tornozelos e pés com base nas seis referências. A lateral tem apenas o membro próximo desenhado: não duplicamos pixels para fabricar mão/pé distante.
- Cada pixel não transparente da fonte é atribuído exclusivamente a uma camada, até 14 IDs: cabeça, tronco/capa/acessórios, braço, antebraço, mão/luva, coxa, perna e bota (R/L). São recortes da arte já vestida, **não** um corpo nu/neutro independente das roupas. Capa, adorno e espada embutida de Kael permanecem fundidos ao tronco. Não se pode remover roupa incorporada sem autoria de partes ocultas.
- Malha de triângulos de oito pixels, transformação de segmentos baseada em rotação e interpolação na articulação, rasterização CPU em Canvas2D. Cada pixel fonte tem dono único; o movimento pode ocultar pixels e o raster não garante ausência de lacunas/oclusões. Limite automático de amplitude se houver inversão geométrica. Em 0% a imagem canônica é desenhada diretamente (identidade visual). Osso visual preserva comprimento na interpolação.
- Ordem: pernas, tronco/capa, cabeça, braços/antebraços, objeto, mãos. Profundidade é heurística; precisa de máscaras por ação/vista e arte da parte oculta. A mão original é punho/luva visível: ainda não representa todos os perfis de pegada ou dedos realmente articulados.
- 37 itens e 47 ações podem ser selecionados, herdados do V2. 12 IDs têm candidatos gráficos (espadas, escudo, adagas, arco, staff/cetro/varinha, livro, cajado+livro, picareta); os demais são rig apenas. Reaproveitamos os desenhos próprios do V1 e adicionamos estudos de livro e picareta. As armas não constituem arte final aprovada. Não houve criação de habilidades ou dano no jogo.
- Comparação com fonte, reprodução a ticks de 60 Hz com alvo de renderização 30 Hz, pausa, quadro a quadro, zoom, sobreposição de rig opcional, amplitude, quatro terrenos, seleção/camada isolada, exportação PNG com transparência, manifesto JSON e ZIP de todas as oito vistas de pontos e limites. PNGs e ZIP gerados no navegador em tempo real a partir do original, receita versionada no GitHub, não novos PNGs estáticos no repositório.
- O apoio do rig é distinto do apoio da pintura interpolada; o studio mostra ambos os limites e a amplitude efetiva. Nenhuma alegação de encaixe perfeito. Não faz gravação de partidas.

## Testes
`node vale-preview/rig-lab/v3/test.cjs` (regressão local sem dependências).
Execução em runtime JS: 431.120 posições sintéticas verificadas em 8 combinações, cada uma com um dono; 1.280 poses da amostra personagem × direção × oito combinações de ação/equipamento × terreno × cinco tempos. 10.240 invariantes de comprimento da pose visual, 0 falhas de comprimento, 0 erros de pegada numérica acima de 2 px; 10 poses com exceções de chão/apoio no rig recalibrado. Não comparar essa amostra diretamente com as 46.464 do V2. A confirmação de qualidade da pintura exige inspeção visual, não só esses testes.

## Próximos bloqueios
1. Corpo neutro vestido básico redesenhado com a mesma identidade, peças ocultas reais, mãos em várias pegadas, camadas de torso/roupas/armaduras/capa separadas e pivôs aprovados. Exportar biblioteca real de PNGs e atlases quando aprovada.
2. Revisar polígonos e contornos com ampliação, arte lateral distante própria, remendo de oclusão, transições sem buracos, separar espada bainha incorporada, boots e luvas por classe.
3. Refinar oclusões específicas por vista/ação, arco com nock e liberação, livro apoiado na palma aberta real, rotação independente de punho e dedos, suporte de picareta, correção de apoio e amortecimento da perna. Corrigir 10 falhas da amostra e rodar matriz completa e testes contínuos.
4. Clipes autorais exclusivos, VFX, áudio, habilidades/combos/passivas, serviços e integração apenas após aprovação do dono e testes de saves, mobile e desempenho. V1/V2 permanecem intactos.

### Revisão visual após publicação inicial
A prova de Kael em caminhada e corte revelou slivers de contorno do braço e uma junta visível na bota. Ajustamos contorno e propriedade de pixels abaixo do limite de capa, alinhamos a grade de triângulos entre camadas e ampliamos o enquadramento para armas. Ainda exige revisão em todos os ângulos e não constitui correção certificada de toda oclusão.

### Evidência do navegador (V3.1)
Deploy GitHub Pages concluído; testados Kael frontal em caminhada e corte, Luna lateral com arco, isolamento de mão, retorno à pose neutra, export PNG e botão ZIP. O navegador confirmou a geração de 96 arquivos (88 camadas PNG e oito manifestos); não é um pacote de assets finais. A revisão removeu a linha vertical observada na bota de Kael, mas no corte ainda há fragmento azul de bainha incorporada junto à mão; em Luna lateral com arco há uma lacuna da roupa que estava oculta sob o braço na imagem original. A amplitude automática reduziu 70% para 33% no corte e 55% no arco. Esses são bloqueios concretos: não integrar até haver pintura de oclusão, mão distante, bainha e peças base independentes. Não foi executado teste de dispositivo mobile físico ou inspeção visual de todas as 47 ações.
