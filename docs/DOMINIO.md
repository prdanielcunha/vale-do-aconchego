# Domínio games.millionsnest.com

Plano de publicação em duas etapas:

## Etapa 1 — GitHub Pages (imediato)

1. Settings → Pages → Source: `main` / `(root)`.
2. Site no ar em `https://prdanielcunha.github.io/vale-do-aconchego/`
   (hub na raiz, jogo em `/vale-do-aconchego/`).

## Etapa 2 — Domínio próprio

1. No provedor de DNS de `millionsnest.com`, criar registro:
   - Tipo: `CNAME`
   - Nome/Host: `games`
   - Valor: `prdanielcunha.github.io`
2. Em Settings → Pages → Custom domain: `games.millionsnest.com`, salvar e aguardar a verificação.
3. Marcar **Enforce HTTPS** quando o certificado liberar.
4. Só depois do DNS ativo, adicionar o arquivo `CNAME` na raiz do repositório com `games.millionsnest.com`
   (antes disso, o arquivo redireciona o endereço github.io para um domínio que ainda não resolve).

Alternativa futura: migrar para Firebase Hosting no projeto `millionsnest`
(mesmo padrão da Lumévia), mantendo as mesmas URLs.
