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

export default function ArtifactList({ artifacts }: { artifacts: Artifact[] }) {
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return artifacts;
    return artifacts.filter((a) =>
      [a.title, a.description ?? "", a.slug, ...a.tags]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [artifacts, query]);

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
        <ol className="toc">
          {visible.map((artifact, i) => (
            <li key={artifact.slug}>
              <a className="toc-item" href={artifact.href}>
                <span className="toc-number">{String(i + 1).padStart(2, "0")}</span>
                <span className="toc-body">
                  <span className="toc-title">{artifact.title}</span>
                  {artifact.description && (
                    <span className="toc-description">{artifact.description}</span>
                  )}
                  <span className="toc-meta">
                    <code>/artifacts/{artifact.slug}/</code>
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
          ))}
        </ol>
      )}
    </>
  );
}
