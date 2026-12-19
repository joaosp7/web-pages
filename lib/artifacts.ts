import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";

export type Artifact = {
  /** Nome da pasta (ou do arquivo .html) do artefato — vira parte da URL. */
  slug: string;
  /**
   * Pasta de agrupamento opcional: artifacts/<grupo>/<slug>/.
   * Artefatos soltos na raiz de artifacts/ ficam sem grupo.
   */
  group?: string;
  title: string;
  description?: string;
  /** Data opcional do meta.json, no formato AAAA-MM-DD. */
  date?: string;
  tags: string[];
  href: string;
};

type Meta = {
  title?: string;
  description?: string;
  date?: string;
  tags?: string[];
};

const ARTIFACTS_DIR = join(process.cwd(), "artifacts");

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function titleFromHtml(html: string): string | undefined {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? decodeEntities(match[1]) : undefined;
}

function descriptionFromHtml(html: string): string | undefined {
  const match = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i,
  );
  return match ? decodeEntities(match[1]) : undefined;
}

export function prettifySlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function readMeta(dir: string): Meta {
  const file = join(dir, "meta.json");
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, "utf8")) as Meta;
  } catch {
    console.warn(`[artifacts] meta.json inválido em ${dir}, ignorando.`);
    return {};
  }
}

function toArtifact(
  slug: string,
  htmlFile: string,
  meta: Meta,
  group?: string,
): Artifact {
  const html = readFileSync(htmlFile, "utf8");
  const parts = group ? [group, slug] : [slug];
  return {
    slug,
    group,
    title: meta.title ?? titleFromHtml(html) ?? prettifySlug(slug),
    description: meta.description ?? descriptionFromHtml(html),
    date: meta.date,
    tags: meta.tags ?? [],
    href: `/artifacts/${parts.map(encodeURIComponent).join("/")}/`,
  };
}

/** Artefatos dentro de uma pasta: subpastas com index.html ou .html soltos. */
function scanFolder(dir: string, group?: string): Artifact[] {
  const found: Artifact[] = [];

  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    const stat = statSync(full);

    if (stat.isDirectory()) {
      const htmlFile = join(full, "index.html");
      if (existsSync(htmlFile)) {
        found.push(toArtifact(entry, htmlFile, readMeta(full), group));
      } else if (!group) {
        // Pasta sem index.html na raiz = pasta de agrupamento:
        // os artefatos dentro dela aparecem agrupados no índice.
        found.push(...scanFolder(full, entry));
      }
      // dentro de um grupo, pasta sem index.html é só ignorada
    } else if (extname(entry).toLowerCase() === ".html") {
      const slug = basename(entry, extname(entry));
      found.push(toArtifact(slug, full, {}, group));
    }
  }

  return found;
}

/**
 * Lê a pasta artifacts/ em tempo de build e monta o índice da página
 * inicial. Aceita artefatos soltos (artifacts/<slug>/ ou artifacts/<slug>.html)
 * e agrupados em pastas (artifacts/<grupo>/<slug>/). Título e descrição vêm
 * do meta.json (se houver) ou do próprio index.html. Nada para registrar em
 * código: soltou a pasta, apareceu no índice.
 */
export function getArtifacts(): Artifact[] {
  if (!existsSync(ARTIFACTS_DIR)) return [];

  const artifacts = scanFolder(ARTIFACTS_DIR);

  // Sem grupo primeiro, grupos em ordem alfabética; dentro de cada bloco,
  // mais recentes primeiro (quando têm data), depois ordem alfabética.
  return artifacts.sort((a, b) => {
    const groupA = a.group ?? "";
    const groupB = b.group ?? "";
    if (groupA !== groupB) return groupA.localeCompare(groupB, "pt-BR");
    if (a.date && b.date && a.date !== b.date) return b.date.localeCompare(a.date);
    if (a.date && !b.date) return -1;
    if (!a.date && b.date) return 1;
    return a.title.localeCompare(b.title, "pt-BR");
  });
}
