import { getArtifacts } from "@/lib/artifacts";
import ArtifactList from "./artifact-list";

// Página inicial = índice (table of contents) dos artefatos em artifacts/.
// A lista é montada no build a partir da pasta — nada para editar aqui.
export default function Home() {
  const artifacts = getArtifacts();

  return (
    <>
      <header className="hero">
        <p className="kicker">Índice</p>
        <h1>Artefatos</h1>
        <p className="subtitle">
          {artifacts.length === 0
            ? "Nenhum artefato publicado ainda."
            : `${artifacts.length} ${artifacts.length === 1 ? "artefato publicado" : "artefatos publicados"}. Clique para abrir.`}
        </p>
      </header>

      {artifacts.length === 0 ? (
        <div className="empty">
          <p>Para publicar o primeiro, solte uma pasta em <code>artifacts/</code>:</p>
          <pre>{`artifacts/meu-artefato/index.html`}</pre>
          <p>Ele aparece aqui automaticamente no próximo build.</p>
        </div>
      ) : (
        <ArtifactList artifacts={artifacts} />
      )}
    </>
  );
}
