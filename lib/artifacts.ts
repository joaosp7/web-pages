import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";

export type Artifact = {
  /** Nome da pasta (ou do arquivo .html) em artifacts/ — vira a URL. */
  slug: string;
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

function prettifySlug(slug: string): string {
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

/**
 * Lê a pasta artifacts/ em tempo de build e monta o índice da página
 * inicial. Título e descrição vêm do meta.json (se houver) ou do próprio
 * index.html (<title> e <meta name="description">). Nada para registrar
 * em código: soltou a pasta, apareceu no índice.
 */
export function getArtifacts(): Artifact[] {
  if (!existsSync(ARTIFACTS_DIR)) return [];

  const artifacts: Artifact[] = [];

  for (const entry of readdirSync(ARTIFACTS_DIR).sort()) {
    const full = join(ARTIFACTS_DIR, entry);
    const stat = statSync(full);

    let slug: string;
    let htmlFile: string;
    let meta: Meta = {};

    if (stat.isDirectory()) {
      htmlFile = join(full, "index.html");
      if (!existsSync(htmlFile)) continue;
      slug = entry;
      meta = readMeta(full);
    } else if (extname(entry).toLowerCase() === ".html") {
      slug = basename(entry, extname(entry));
      htmlFile = full;
    } else {
      continue;
    }

    const html = readFileSync(htmlFile, "utf8");

    artifacts.push({
      slug,
      title: meta.title ?? titleFromHtml(html) ?? prettifySlug(slug),
      description: meta.description ?? descriptionFromHtml(html),
      date: meta.date,
      tags: meta.tags ?? [],
      href: `/artifacts/${encodeURIComponent(slug)}/`,
    });
  }

  // Mais recentes primeiro (quando têm data), depois ordem alfabética.
  return artifacts.sort((a, b) => {
    if (a.date && b.date && a.date !== b.date) return b.date.localeCompare(a.date);
    if (a.date && !b.date) return -1;
    if (!a.date && b.date) return 1;
    return a.title.localeCompare(b.title, "pt-BR");
  });
}
