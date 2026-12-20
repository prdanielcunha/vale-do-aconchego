# Vale Vivo · v17.0.0

O jogo continua estático: `dist/index.html` na prévia e `vale-do-aconchego/index.html` no site oficial. Não há download de trilha, biblioteca de áudio, serviço de terceiros ou permissão de microfone. O áudio começa após o primeiro toque/tecla. O controle **Som do jogo** silencia as camadas e efeitos e mantém a escolha neste navegador.

- Silêncio no fundo do navegador. Trilha sutil com vento e pássaros espaçados; o riacho fica mais audível perto da margem. O interior não recebe correnteza. Na luta entra uma pulsação grave por baixo da mesma harmonia. A aproximação da luta não troca a música abruptamente: a camada entra suavemente, e a cauda só sai depois da ação.
- Espada, martelo, arco, magia, esquiva, pétalas, bolha/respingo, cura, projétil inimigo e impacto de pedra usam sons próprios. São disparados no quadro de liberação/contato da ação, não no clique que cobra mana. A fauna ambiente não desenha por cima do combate.
- Pássaros, borboletas e folhas balançando em pontos de interesse. Vaga-lumes aparecem no fim da jornada. Esses efeitos não alteram a colisão ou o salvamento e respeitam a preferência de reduzir movimentos.
- A trilha da fazenda até o lago e a continuação norte até a entrada das ruínas usam as mesmas junções e o mesmo calçamento do restante do mapa. As dez rotas do plano foram testadas nas margens e no centro; plot e objetos não devem invadir estradas/água.
- As regras para futuras fundações exigem todo o retângulo do lote em terra, grama ou pedra de chão livre. Não habilita uma interface de construir casas.
- A versão pública continua lendo a chave dos seis slots da versão pública anterior. A prévia privada mantém sua chave separada. Objetos e cultivos antigos atingidos pela nova faixa protegida são realocados quando possível, ou ficam na reserva do salvamento.

Verificação automatizada a partir da raiz do repositório: `node --test tests/vale/*.test.js`.
