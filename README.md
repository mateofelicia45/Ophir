# Ophir

Plataforma integral de estudio bíblico. El nombre evoca la tierra del oro fino (1 Reyes 9:28): mina y refinería del texto a la vez.

## Estructura (monorepo)

```
ophir/
├── docs/
│   ├── DESIGN.md          # Documento de diseño completo + prompt de sistema IA
│   └── ROADMAP.md         # Fases de construcción y estado
├── apps/
│   └── web/               # SPA React + Vite (única app por ahora)
│       └── src/modules/   # Un módulo por carpeta: atlas, reader, notes, ...
└── packages/
    └── data/              # Datasets compartidos (JSON versionado)
        └── atlas/locations.json
```

## Desarrollo

```bash
cd apps/web
npm install
npm run dev      # http://localhost:5173
npm run build    # build de producción en dist/
```

El alias `@data` apunta a `packages/data` (configurado en `vite.config.js`).

### Pruebas

```bash
cd apps/web
npm test         # pruebas unitarias (vitest)
npm run build && npm run smoke
```

`npm run smoke` (`apps/web/e2e/atlas.smoke.mjs`) recorre `/atlas` y su integración con el Lector en Chromium, con la red externa bloqueada. Levanta `vite preview` en el puerto 4173 (o usa `ATLAS_BASE_URL=http://localhost:5173` si ya hay un servidor) y guarda capturas si se define `ATLAS_SHOTS=/ruta`. Playwright no es dependencia del proyecto: el script lo toma de la instalación global (`createRequire`), así que debe estar instalado en la máquina (con `NODE_PATH` apuntando a los módulos globales si hace falta).

### Generadores de datos del atlas

Los datos derivados se regeneran con scripts de `tools/` (desde la raíz del repo, con `node tools/<script>.mjs`). Vuelve a correrlos solo cuando cambie lo que indica la columna «Cuándo»:

| Script | Entradas | Salida | Cuándo |
|---|---|---|---|
| `build-basemap.mjs` | Natural Earth 10m (world-atlas) y `packages/data/atlas/places.json` | `packages/data/atlas/basemap/*.json` (tierra, fronteras, lagos, ríos) | Si cambia la geografía base o los lagos y ríos de OpenBible |
| `build-glyphs.mjs` | `@fontsource/source-serif-4` y `@fontsource/ibm-plex-sans` | `apps/web/public/glyphs/` | Si cambian las tipografías del mapa |
| `build-caminos.mjs` | puntos de paso definidos en el propio script y `places.json`/`fichas.json`/`historia.json` | `packages/data/atlas/caminos.json` | Si cambia un trazado, una nota o la posición de un lugar de paso |
| `build-legacy-ids.mjs` | `packages/data/atlas/locations.json` (atlas viejo) y la base nueva | `apps/web/src/modules/atlas/core/legacyIds.js` | Si cambian los ids o las coordenadas de `places.json` |

Los nombres en español de los lugares sin ficha se curan a mano en `packages/data/atlas/nombres-es.json` (reglas y traducciones); no hay generador.

## Estado

- **Fase 1 — Fundaciones**: lista (router, layout, tema, contexto de pasaje activo).
- **Fase 2 — Atlas**: integrado como módulo `/atlas` (Three.js + clustering + datos de OpenBible.info).
- **Fase 3 — Lector**: integrado como módulo `/lector` (RV1909/KJV/WEB en columnas paralelas, resaltado con paleta de 9 colores persistente en localStorage, filtro por color).
- **Fase 4 — Notas**: integrado como módulo `/notas` (Markdown con preview, detección automática de referencias citadas, backlinks por pasaje compartido, export `.md` con frontmatter YAML compatible con Obsidian, backup JSON).
- Fases 5–9: ver `docs/ROADMAP.md`.

## Principios

Ophir no arbitra disputas doctrinales, no oculta el aparato crítico y no mezcla dato arqueológico con especulación sin distinguirlos. Detalle en `docs/DESIGN.md` §5.
