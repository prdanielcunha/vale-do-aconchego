# Vale do Aconchego · publicação v29.0.0

Versão aprovada da prévia Vitral Vivo. O domínio oficial continua sendo https://games.millionsnest.com/vale-do-aconchego/. A página inicial de jogos, o Pippo World e as configurações de DNS/Pages não mudam.

- Galeria de cinco classes, com vinte demonstrações, e os mesmos símbolos no combate.
- Passivas, dez caminhos de talento (níveis 2/4/7), seis runas vinculadas à arma, Pedreira e bancada.
- Terreno unificado, animação de flora, arte original do moinho e só a água abaixo em movimento.
- Mantém as duas chaves de salvamento público, a estrutura por slots e as configurações do navegador. A prévia não compartilha slots com o domínio oficial. Para transferir uma partida da prévia, importe o código em um slot vazio.
- A versão anterior está no commit `12785a93b4ba39ae253ecef2dca28b021bc0fb15`. Se precisar reverter a publicação, exporte antes qualquer save novo: versões anteriores não reconhecem talentos e runas ao regravar. Reverta por novo commit, sem forçar o histórico.

Testes: `node --test tests/vale/*.test.js`. Veja também [Talentos e runas](TALENTOS_E_RUNAS_V29.md).
