# Vitral Vivo — palco autoral de classes
21/12/2026. Escopo: demonstração de classes em vale-preview, **não o jogo oficial**.
Base de continuidade: 42a27156be272c6e070f734f8dc8a7544fcb0db8. A main recebeu cinco commits adicionais após a3f36bf2f453150e4c3c0523e5907e40eb9b25e1; publicação sobre fee6412897182042b11176446618d0fb204e3886, sem reset, sem sobrescrever class-art.js, class-outfit.js, CSS ou alterações alheias no index.

## Diagnóstico e princípios
A renderização anterior colocava o rig genérico e suas mãos no palco mesmo tendo uma função de desenho da folha de classes. Não era suficiente validar apenas coordenadas: o traje, silhueta e arma desenhados continuavam diferentes da referência.
- Riot, [Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/): silhueta e leitura da habilidade, hierarquia de efeitos.
- Epic, [Root Motion](https://dev.epicgames.com/documentation/en-us/unreal-engine/root-motion-in-unreal-engine): translação do ator associada à animação. Implementação 2D própria, não depende de Unreal.
- Unity, [Two Bone IK Constraint](https://docs.unity3d.com/Packages/com.unity.animation.rigging@1.2/manual/constraints/TwoBoneIKConstraint.html): alvo de mão e controle de cotovelo como referência de anatomia; a fase atual usa pivôs fixos, ainda não é rig IK completo.
- [GDKeys: Anatomy of an Attack](https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/): antecipação, impacto, recuperação.

## Implementado
- class-front.js usa os dez desenhos originais de 04-kael-luna-cinco-classes.png, sem editar a folha, recolorir ou criar mão genérica. O estágio de repouso usa a pintura inteira. Máscaras retiram a parte em movimento uma vez e recolocam junto de sua própria arma, com pivô anatômico. A espada do Guardião não se move independentemente durante a investida de escudo, que desloca/inclina o corpo e escudo. Assassino: adagas em mãos distintas, golpes e investida. Patrulheiro: mão do arco fixa, outra mão leva a corda ao ponto de soltura, sem emitir flecha antes da soltura. Mago e Tecelão: cajado comprido e mão de origem preservados; inclinação do corpo e gesto com grimório ou mão livre; efeitos arcanos e naturais separados. O efeito de projétil nasce no encaixe calculado no instante de soltura. 
- Mantidos ataques, custos, recargas e funcionamento da classe no jogo. Palco em Canvas 2D com cache de recortes. O palco padrão abre a frente autoral; inspeção opcional (?inspecao=1) mantém o rig de direções/roupas/caminhada identificado como experimental.
- Validação: 41 testes Node passaram (38 anteriores + 3 novos), 4.040 amostras de geometria (5 classes × 2 sexos × 4 habilidades × 101), 240 frames realmente renderizados em Canvas nativo (6 por ação, por sexo). Contato visual revisado durante desenvolvimento; ajustadas máscaras de cabelo, capa, extensão da adaga feminina e liberação da flecha.
- Teste Chromium incluído, mas o executável local /usr/bin/chromium remete a binário inexistente no ambiente. Não registrar teste de navegador local como aprovado; confirmar produção da prévia em navegador quando disponível.

## Limites e critério para integração
Arte frontal aprovada, **palco de combate revisável**, não anatomia multidirecional final, nem validação de todos os drops, profissões, exploração e caminhada. O cajado mantém o encaixe pintado e não usa IK individual nesta etapa. O desenho não contém ângulos suficientes para uma promoção fiel automática. Não integrar ao jogo oficial sem validação visual do usuário e rig completo por ângulo/roupa. Nenhum dado de partida alterado.

## Publicação efetiva
Commit de prévia dd4ff464892f1675482f0de79082e0dd89b6c0e8; GitHub Pages run 50941415820 concluído com sucesso. Comparação com fee641289 mostra somente quatro arquivos dentro de vale-preview. No Chrome remoto, confirmada a galeria visível e as dez artes disponíveis pela troca de personagem; verificados visualmente Guardião Kael, Patrulheira, Maga, Tecelã e Assassina Luna e testados os controles Escudo, Tiro Preciso, Orbe de Cristal, Círculo de Cura e Investida. Não equivale a testar as 40 combinações em Chromium mobile; esses 240 quadros foram testados por Canvas nativo. URL https://games.millionsnest.com/vale-preview/?laboratorio=classes&rev=dd4ff46 .
