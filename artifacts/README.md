# artifacts/

Solte aqui os artefatos. Sem registrar nada em código, sem editar a home.

## Jeito padrão (pasta)

```
artifacts/
  meu-artefato/
    index.html        ← obrigatório
    meta.json         ← opcional (título, descrição, data, tags)
    qualquer-outra-coisa.css / .js / imagens…
```

Publica em `/artifacts/meu-artefato/` e aparece no índice da página inicial.

## Jeito rápido (arquivo solto)

```
artifacts/meu-artefato.html
```

Publica em `/artifacts/meu-artefato/` do mesmo jeito.

## meta.json (opcional)

Sem ele, o título vem do `<title>` do HTML e a descrição do
`<meta name="description">`. Com ele, dá para caprichar no índice:

```json
{
  "title": "Nome bonito do artefato",
  "description": "Uma linha explicando o que é.",
  "date": "2026-12-19",
  "tags": ["dashboard", "natal"]
}
```

Dicas:

- Nome da pasta em kebab-case (`meu-artefato`), sem espaços nem acentos —
  é o que vira a URL.
- Links relativos dentro do artefato (`./style.css`, `img/foto.png`)
  funcionam normalmente. Links absolutos devem começar com
  `/artifacts/meu-artefato/`.
- Para voltar ao índice de dentro de um artefato, linke para `/`.
