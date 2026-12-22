# Publicação Vitral Vivo — produção (21/12/2026)
Autorização: usuário solicitou colocar o estilo da prévia articulada no jogo oficial. Base de produção: 40ed1ea0123512e909939e7f389eab9df2801ab7. Base de implementação: db19f94a4c40da70f05463e385e96d1e78b8b41f (vitral-v7-continuacao-runtime).
 
## Escopo e continuidade
- Atlas original Kael/Luna nas cinco classes, já existente em produção, preservado byte a byte; blob 99f7f45023422bebd5bf03eb183f2c78b238bdb9.
- Classe e modelo podem ser inspecionados na entrada sem equipar nem mudar a partida. Palco frontal utiliza a mesma malha articulada aprovada na prévia. As velocidades de demonstração são lentas para inspeção; as ações efetivas usam os tempos da classe compartilhados.
- No renderer 2D do mundo, a pose frontal de traje padrão e identidade padrão usa a arte de classe e os mesmos gestos quando ataca ou está parado. A raiz segue posição física do personagem, sem somar deslocamento ilustrativo do palco. Os outros ângulos, caminhada, ferramentas, aparências personalizadas e armaduras/armas alternativas continuam no rig modular, com a implementação de pegadas da prévia. Não há sprites autorais completos de todas as perspectivas; essa parte não foi declarada concluída.
- Peças visuais de armaduras desbloqueadas integram o guarda-roupa; a escolha de roupa preserva atributos. Classe sem troca de visual usa traje próprio. Armas visuais compatíveis com a classe. Healer usa efeitos de natureza, mago efeitos arcanos, golpe de escudo usa FX de escudo. Origem visual de disparos acompanha a pegada; a física de origem x/y, trajetória e colisão não é alterada.
- Preservadas as chaves originais de armazenamento, desk de produção, formato VALE4 e seis espaços de partida. `wardrobeParts` é campo opcional, validado contra peças já possuídas, ausente em saves antigos. O mapa, inventário, economia, profissões, classes, talentos, recompensas, mana e cooldowns declarados permanecem.
 
## Validação
- `node --test tests/vale/*.test.js`: 28 testes/grupos, incluindo recuperação e roundtrip de partida antiga, regressões de combate, progressão, mapa, profissões e guarda-roupa, 40 combinações de classe/sexo/ação e conservação das pegadas.
- `for id in guard rogue ranger mage weaver; do CLASS=$id PROOFS=/tmp/vale-prod-proofs node vale-do-aconchego/tests/authored-stage.native.cjs || exit; done`: 240 quadros reais do Canvas de produção.
- Mecanismo de renderização frontal mantém fallback enquanto o atlas carrega; não substitui os outros estados com a imagem estática.
 
## Reversão e limitações
Caso haja regressão, reverter apenas o commit desta publicação. Não restaurar a árvore inteira nem modificar dados salvos; o campo opcional de peças é ignorado por versões anteriores. Acabamento visual de perspectiva lateral/traseira, passos completos, articulação universal de todas as peças e profissões precisa continuar no laboratório; esta publicação não inventa novas poses nem troca a identidade de jogadores personalizados.
