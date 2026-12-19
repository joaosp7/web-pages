// Copia os artefatos de `artifacts/` para `public/artifacts/`, de onde o
// Next (export estático) e o Cloudflare Pages servem os arquivos como estão.
//
// Formatos aceitos, sem nenhuma configuração:
//   artifacts/meu-artefato/index.html   ->  /artifacts/meu-artefato/
//   artifacts/meu-artefato.html         ->  /artifacts/meu-artefato/
// Arquivos extras na pasta do artefato (css, js, imagens...) vão junto.
// O `meta.json` opcional fica de fora: ele só alimenta a página inicial.
//
// Roda sozinho antes de `npm run dev` e `npm run build` (predev/prebuild).
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";

const SRC = join(process.cwd(), "artifacts");
const DEST = join(process.cwd(), "public", "artifacts");

rmSync(DEST, { recursive: true, force: true });
mkdirSync(DEST, { recursive: true });

if (!existsSync(SRC)) {
  console.log("[artifacts] pasta artifacts/ não existe, nada para sincronizar.");
  process.exit(0);
}

let count = 0;

for (const entry of readdirSync(SRC).sort()) {
  const full = join(SRC, entry);
  const stat = statSync(full);

  if (stat.isDirectory()) {
    if (!existsSync(join(full, "index.html"))) {
      console.warn(`[artifacts] ignorando artifacts/${entry}/ (sem index.html)`);
      continue;
    }
    cpSync(full, join(DEST, entry), {
      recursive: true,
      filter: (src) => basename(src) !== "meta.json",
    });
    count++;
  } else if (extname(entry).toLowerCase() === ".html") {
    const slug = basename(entry, extname(entry));
    mkdirSync(join(DEST, slug), { recursive: true });
    cpSync(full, join(DEST, slug, "index.html"));
    count++;
  }
  // qualquer outro arquivo solto (README.md etc.) é ignorado
}

console.log(`[artifacts] ${count} artefato(s) sincronizado(s) para public/artifacts/`);
