"use client";

import { useMemo, useState } from "react";
import type { Artifact } from "@/lib/artifacts";

function formatDate(date?: string): string | undefined {
  if (!date) return undefined;
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function prettify(slug: string): string {
  return slug.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function ArtifactItem({ artifact, index }: { artifact: Artifact; index: number }) {
  const path = artifact.group
    ? `/artifacts/${artifact.group}/${artifact.slug}/`
    : `/artifacts/${artifact.slug}/`;

  return (
    <li>
      <a className="toc-item" href={artifact.href}>
        <span className="toc-number">{String(index + 1).padStart(2, "0")}</span>
        <span className="toc-body">
          <span className="toc-title">{artifact.title}</span>
          {artifact.description && (
            <span className="toc-description">{artifact.description}</span>
          )}
          <span className="toc-meta">
            <code>{path}</code>
            {formatDate(artifact.date) && <span>{formatDate(artifact.date)}</span>}
            {artifact.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </span>
        </span>
        <span className="toc-arrow" aria-hidden="true">
          →
        </span>
      </a>
    </li>
  );
}

export default function ArtifactList({ artifacts }: { artifacts: Artifact[] }) {
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return artifacts;
    return artifacts.filter((a) =>
      [a.title, a.description ?? "", a.slug, a.group ?? "", ...a.tags]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [artifacts, query]);

  // Agrupa por pasta (artifacts/<grupo>/...), mantendo a ordem recebida.
  // Sem nenhuma pasta de grupo, o índice é uma lista única, sem títulos.
  const groups = useMemo(() => {
    const map = new Map<string, Artifact[]>();
    for (const artifact of visible) {
      const key = artifact.group ?? "";
      const list = map.get(key) ?? [];
      list.push(artifact);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [visible]);

  const hasGroups = groups.some(([group]) => group !== "");

  return (
    <>
      {artifacts.length > 3 && (
        <input
          className="search"
          type="search"
          placeholder="Buscar artefato…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar artefato"
        />
      )}

      {visible.length === 0 ? (
        <p className="empty">Nada encontrado para “{query}”.</p>
      ) : (
        groups.map(([group, items]) => (
          <section key={group || "geral"} className="toc-group">
            {hasGroups && (
              <h2 className="toc-group-title">
                {group ? prettify(group) : "Geral"}
              </h2>
            )}
            <ol className="toc">
              {items.map((artifact, i) => (
                <ArtifactItem
                  key={`${artifact.group ?? ""}/${artifact.slug}`}
                  artifact={artifact}
                  index={i}
                />
              ))}
            </ol>
          </section>
        ))
      )}
    </>
  );
}
