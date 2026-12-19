// Copia os artefatos de `artifacts/` para `public/artifacts/`, de onde o
// Next (export estático) e o Cloudflare Pages servem os arquivos como estão.
//
// Formatos aceitos, sem nenhuma configuração:
//   artifacts/meu-artefato/index.html        ->  /artifacts/meu-artefato/
//   artifacts/meu-artefato.html              ->  /artifacts/meu-artefato/
//   artifacts/grupo/meu-artefato/index.html  ->  /artifacts/grupo/meu-artefato/
//   artifacts/grupo/meu-artefato.html        ->  /artifacts/grupo/meu-artefato/
// Uma pasta na raiz de artifacts/ sem index.html é tratada como grupo
// (bloco) e os artefatos dentro dela aparecem agrupados no índice da home.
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

function syncFolder(srcDir, destDir, isGroup) {
  for (const entry of readdirSync(srcDir).sort()) {
    const full = join(srcDir, entry);
    const stat = statSync(full);

    if (stat.isDirectory()) {
      if (existsSync(join(full, "index.html"))) {
        cpSync(full, join(destDir, entry), {
          recursive: true,
          filter: (src) => basename(src) !== "meta.json",
        });
        count++;
      } else if (!isGroup) {
        // pasta de agrupamento: desce um nível mantendo a estrutura
        syncFolder(full, join(destDir, entry), true);
      } else {
        console.warn(`[artifacts] ignorando ${full} (sem index.html)`);
      }
    } else if (extname(entry).toLowerCase() === ".html") {
      const slug = basename(entry, extname(entry));
      mkdirSync(join(destDir, slug), { recursive: true });
      cpSync(full, join(destDir, slug, "index.html"));
      count++;
    }
    // qualquer outro arquivo solto (README.md etc.) é ignorado
  }
}

syncFolder(SRC, DEST, false);

console.log(`[artifacts] ${count} artefato(s) sincronizado(s) para public/artifacts/`);
