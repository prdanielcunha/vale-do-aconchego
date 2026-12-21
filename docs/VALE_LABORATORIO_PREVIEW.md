# Vitral Vivo — laboratório e jogo de teste
 
## Onde testar
- [Quadros inteiros V7](https://games.millionsnest.com/vale-preview/rig-lab/v7/): Kael e Luna, estocada e bloqueio. O catálogo explicita o que existe e desativa a reprodução onde não há quadros.
- [Galeria das cinco classes](https://games.millionsnest.com/vale-preview/?laboratorio=classes): botão Kael/Luna troca só o modelo do palco. Cada classe tem ataque básico e três habilidades com efeitos. Escolher classe não muda a aparência da partida por causa desse seletor.
- [Jogo de teste](https://games.millionsnest.com/vale-preview/): movimento, combate, terreno, colheita, mineração, pesca e guarda-roupa de sete peças baseado nas armaduras já coletadas. As peças mudam a aparência sem alterar atributos. As partidas deste endereço usam chaves separadas das partidas oficiais.
 
## Verificação reproduzível
Na raiz do repositório:
 
```sh
node --test tests/vale/*.test.js vale-preview/rig-lab/v7/{runtime,partial}.test.cjs vale-preview/tests/wardrobe-parts.test.cjs
node vale-preview/tests/lab-browser.cjs
```
 
O segundo teste usa Playwright/Chromium na mesma máquina. Pode usar `CHROMIUM` para um executável local e `LAB_ORIGIN` para validar um deploy. Sem `LAB_ORIGIN`, os mesmos HTMLs e assets são servidos ao Chromium pelo teste, em uma origem isolada. `PROOFS` opcional aponta para uma pasta já criada para as capturas. Nenhum teste toca um save real. São 33 testes de código e uma verificação no Chromium: 40 combinações de classe/ação/personagem na galeria, 40 disparos no código já existente de combate, profissões básicas, troca/persistência das sete peças e palco sem corte horizontal no viewport de 390 px. O teste de combate verifica início, disparo e término de cada habilidade, não todo o balanceamento ou toda combinação de inimigos.
 
## Critério para produção
Nenhum arquivo sob `vale-do-aconchego/` foi alterado. As duas pranchas V7 são candidatas de três quartos, não são quatro vistas. O total de 10 entradas inclui reusos de escudo e nenhuma entrada foi marcada como aprovada para produção. O laboratório de quadros inteiros ainda não tem marcha, sacar/guardar, os outros golpes ou trajes ilustrados sincronizados em todas as vistas. A variante Kael tem aproximadamente 400 px de altura por corpo, abaixo da meta de 512. A galeria e o jogo de teste usam o renderizador atual e não transformam arte provisória em atlas final. A validação do editor de roupas não equivale a testar cada peça em cada quadro de perfil, ou a arte nova dos futuros drops.
 
Para continuar, reutilizar o catálogo e os relógios do V7 e substituir apenas as poses/camadas que faltam, preservando os rostos e silhuetas canônicas. O primeiro portão é uma marcha real e as transições de equipamento em quatro vistas para Kael/Luna. Depois, o mesmo encaixe atende as famílias de movimento compatíveis, sempre revendo contato mão/arma, sola no chão, silhueta, ângulo e oclusão por peça. Não publicar no jogo oficial enquanto esses portões não passarem.
