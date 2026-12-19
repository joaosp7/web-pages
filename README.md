# web-pages

Site estático (Next.js com export estático) hospedado no **Cloudflare Pages**,
feito para publicar artefatos — páginas soltas, geralmente um único
`index.html`. A página inicial é um índice (table of contents) gerado
automaticamente a partir da pasta `artifacts/`.

## Adicionar um artefato

1. Solte a pasta do artefato em `artifacts/`:

   ```
   artifacts/meu-artefato/index.html
   ```

   (ou um arquivo solto: `artifacts/meu-artefato.html`; ou agrupado numa
   pasta/bloco: `artifacts/grupo/meu-artefato/index.html`, que aparece numa
   seção própria do índice e publica em `/artifacts/grupo/meu-artefato/`)

2. Faça commit e push. Pronto.

O artefato fica em `/artifacts/meu-artefato/` e entra no índice da home no
próximo deploy. Título e descrição do índice vêm do `<title>` e do
`<meta name="description">` do próprio HTML. Se quiser, um `meta.json`
opcional na pasta do artefato permite definir título, descrição, data e
tags — detalhes em [`artifacts/README.md`](artifacts/README.md).

## Como funciona

- `scripts/sync-artifacts.mjs` copia `artifacts/*` para `public/artifacts/`
  antes de `dev` e `build` (hooks `predev`/`prebuild`). A cópia é gerada,
  por isso está no `.gitignore` — a fonte da verdade é `artifacts/`.
- `lib/artifacts.ts` lê `artifacts/` em tempo de build e monta a lista que
  `app/page.tsx` renderiza como índice (com busca quando há mais de 3 itens).
- `next.config.ts` usa `output: "export"`: o build gera HTML puro em `out/`,
  sem servidor. É isso que o Cloudflare Pages publica — sem adapter, sem
  worker, sem custo de SSR.

## Rodar localmente

```bash
npm install
npm run dev      # http://localhost:3000 (sincroniza os artefatos antes)
npm run build    # gera out/
npm run preview  # serve a pasta out/ para conferir o resultado final
```

Adicionou um artefato com o `dev` já rodando? Rode `npm run sync` e
recarregue a página (ou reinicie o `dev`).

## Deploy no Cloudflare Pages

Conecte este repositório no painel do Cloudflare (Workers & Pages →
Create → Pages → Connect to Git) com:

| Configuração        | Valor           |
| ------------------- | --------------- |
| Framework preset    | Next.js (Static HTML Export) ou None |
| Build command       | `npm run build` |
| Build output        | `out`           |
| Node.js             | 24 (via `.node-version` ou variável `NODE_VERSION=24`) |

O `wrangler.toml` na raiz já declara a pasta de saída, então
`npx wrangler pages deploy` também funciona a partir da raiz depois do build.

Cada push na branch principal gera um novo deploy; pushes em outras
branches geram preview deploys.

## Estrutura

```
artifacts/          ← seus artefatos (fonte da verdade)
  exemplo/          ← artefato de exemplo, pode apagar
app/                ← página inicial (índice) e layout
lib/artifacts.ts    ← leitura de artifacts/ p/ montar o índice
scripts/            ← sincronização artifacts/ → public/artifacts/
public/             ← arquivos estáticos do site (favicon etc.)
```
