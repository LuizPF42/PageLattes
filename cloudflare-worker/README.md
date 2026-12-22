# Proxy Cloudflare para o PageLattes

Este Worker encaminha somente as consultas públicas necessárias ao PageLattes. Ele não é um proxy aberto: exige uma origem cadastrada, aceita apenas `GET`, IDs Lattes de 16 dígitos e os endpoints de estrutura e seções usados pelo construtor, aplica limite de requisições por IP (50 req/min, equivalente a ~5 currículos/min) e identifica o projeto no cabeçalho `User-Agent`. Não encaminha cookies nem grava currículos em armazenamento próprio.

## Publicar

1. Crie uma conta no Cloudflare e instale o Node.js 20 ou mais recente.
2. Nesta pasta, autentique o Wrangler e publique o Worker:

```sh
npx wrangler login
npx wrangler deploy
```

3. O Wrangler mostrará um endereço como `https://pagelattes-lattes-proxy.seu-usuario.workers.dev`.
4. Copie esse endereço para a constante `PROXY` em `js/lattes-xml.js`:

```js
const PROXY = 'https://pagelattes-lattes-proxy.seu-usuario.workers.dev';
```

5. Publique novamente o PageLattes no GitHub Pages.

A origem `https://luizpf42.github.io` é a única autorizada em produção no `wrangler.toml`. Se o site mudar de domínio, edite `ALLOWED_ORIGINS` e execute `npx wrangler deploy` de novo. Para testar localmente a partir de `localhost`, use o ambiente de desenvolvimento (`npx wrangler dev --env dev`).

## Conferir

Substitua o endereço abaixo pelo Worker publicado:

```sh
curl -i -H "Origin: https://luizpf42.github.io" "https://SEU-WORKER.workers.dev/1096752907228813/estrutura"
```

A resposta deve ter status `200` e o cabeçalho `Access-Control-Allow-Origin: https://luizpf42.github.io`. Uma origem diferente deve receber `403`.

## Limites

- A API do CNPq é interna, não documentada e pode mudar ou recusar o Worker no futuro.
- A checagem de `Origin` restringe outros sites em navegadores, mas pode ser forjada por scripts; por isso o Worker aplica limite de requisições por IP (`[[ratelimits]]`, requer Wrangler 4.36+).
- O proxy não resolve indisponibilidades do próprio CNPq e não deve ser usado para coleta em massa.
- O código não possui banco de dados nem cache dos currículos. O Cloudflare ainda pode registrar metadados das requisições conforme a configuração da conta.
- A importação manual do XML continua sendo a alternativa independente de proxy.
