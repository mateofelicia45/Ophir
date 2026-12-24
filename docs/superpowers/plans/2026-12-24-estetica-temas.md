# Cinco temas de Ophir — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cinco temas elegibles (Lámpara de entrada, Clásico azul y dorado, Códice oscuro, Códice y Editorial) que visten toda la app, atlas incluido, sin parpadeo, con lectura cómoda y con los nueve colores de resaltado de Mateo reconocibles en todos.

**Architecture:** Cada tema es un bloque de variables en `src/styles/themes.css` bajo `[data-theme="<id>"]`. Un script mínimo en el `<head>` pone `data-theme` en `<html>` antes de que cargue la app, y `src/theme/` guarda la elección en `ophir:theme` y avisa a React. Las pruebas de contraste leen ese mismo CSS, así que prueba y app no se desalinean. El atlas conserva sus dos paletas de mapa (el modo claro u oscuro sale del tema) y su marco toma los roles del tema.

**Tech Stack:** React 19, Vite 8, react-router-dom 7, MapLibre GL 6.19 (atlas), Vitest 5 (entorno `node`, archivos `src/**/*.test.js`), oxlint, `@fontsource/*` 5.3, Playwright preinstalado para los smokes (se carga con `createRequire(import.meta.url)('playwright')`; nunca `playwright install`).

**Spec:** `docs/superpowers/specs/2026-12-24-estetica-temas-design.md`, aprobado por Mateo el 2026-12-24.

**Referencia visual:** las láminas `docs/prototipos/estetica/<id>.dc.html`. «Según la lámina» quiere decir que colores, letras, tamaños y espaciados salen de la lámina de ese tema, con las correcciones de este plan.

## Global Constraints

- Temas, en este orden: `lampara` «Lámpara» (de entrada), `clasico` «Clásico azul y dorado» y `codice-oscuro` «Códice oscuro», en el grupo «Oscuros»; `codice` «Códice» y `editorial` «Editorial», en el grupo «Claros».
- Valores fijos del spec §6.1:

  | id | bg-0 · bg-1 · bg-2 (fondo · barra · tarjetas) | text-0 · text-1 (tinta · tenue) | primary (fuerte) | rubric | letras: display · read · ui |
  |---|---|---|---|---|---|
  | `lampara` | #15120E · #0F0C09 · #1E1A14 | #ECE3D1 · #A3967F | #E2B65C (#F0CD82) | — | Playfair Display · Source Serif 4 · Inter |
  | `clasico` | #0E1A2E · #0A1424 · #13233B | #E9E4D6 · #A7B1C2 | #D4AF55 (#EBCB7A) | — | Playfair Display · Libre Baskerville · Inter |
  | `codice-oscuro` | #1A1510 · #14100C · #221C15 | #EADFC8 · #A8977C | #D4A64A (#E8C06A) | #E2826A | Cormorant Garamond · Source Serif 4 · IBM Plex Sans |
  | `codice` | #F5EEDF · #ECE2CE · #FBF7EE | #2A2016 · #6A5A47 | #8A5F12 (#5E400B) | #9B2F1E | Cormorant Garamond · Source Serif 4 · IBM Plex Sans |
  | `editorial` | #FBFBF8 · #F3F3EF · #FFFFFF | #15171C · #565B66 | #1D4E89 (—) | — | Inter y Literata · Literata · Inter |

- Editorial usa #62686F, no #6B717C, para el gris de su barra (spec §6.1). La otra corrección del spec (las etiquetas del esquema de mapa de Lámpara) no aplica: ese esquema no se construye.
- Memoria: `lib/storage.js` con la clave `theme` (queda `ophir:theme`, en JSON). Sin valor o con un valor desconocido, el tema es `lampara`, aunque el dispositivo esté en modo claro. No se lee `prefers-color-scheme`.
- Accesibilidad en los cinco temas: texto ≥ 4.5:1 (3:1 en texto grande y gráficos), foco visible, controles de 44 px como mínimo fuera del atlas, todo usable a 390 px de ancho.
- Atlas: no cambian tamaños ni disposición; sus letras siguen siendo Source Serif 4 e IBM Plex Sans; paleta de mapa `light` con `codice` y `editorial`, y `dark` con los otros tres; `--t-*`, `--r0…7`, `--c1…5` y `--q*` no cambian.
- Letras con `@fontsource`, subconjunto latino y solo los pesos de la Tarea 6 (griego y hebreo, en la Tarea 12); nada de Google Fonts. La lista de temas muestra los nombres en la letra de interfaz del tema activo, así que abrirla no descarga letras.
- Resaltados: ids `rojo celeste dorado naranja rosa amarillo verde violeta pendiente`, con sus nombres y su significado. Los guardados en `ophir:highlights` (forma `{"jhn.4.6": {"c": "celeste"}}`) no se tocan.
- Un versículo por renglón en todos los temas. Tamaño de lectura de 16 a 24 px; inicial 19 px, 18 px en Clásico.
- Los mismos controles, en el mismo orden, en los cinco temas: los rasgos propios van en CSS bajo `[data-theme=…]` y en elementos decorativos con `aria-hidden`. Códice, sin texturas, manchas ni imágenes de fondo.
- Sin dependencias nuevas fuera de `@fontsource/*`; los íconos se dibujan en el repo.
- Al cerrar cada tarea siguen en verde `npm test` (hoy, 246 pruebas), `npm run lint`, `npm run build` y `npm run smoke`. La carga de Inicio y del Lector no empeora más de un 10 % (medición de la Tarea 6).
- Los comandos se corren desde `apps/web`. Los smokes usan `vite preview`: antes de correrlos, `npm run build`. Commits con autor `Mateo Felicia <361361512+mateofelicia45@users.noreply.github.com>` y las líneas finales que indique la sesión que ejecuta el plan.
- Ramas: la entrega 1 va en `estetica-temas`; cada entrega siguiente, en su propia rama salida de la anterior (`temas-2-lector`, `temas-3-atlas`, `temas-4-modulos`). Cada entrega es un PR a `main` que se mergea solo con el OK de Mateo.

## Review Focus

1. **Un valor viejo o roto en `ophir:theme`** (`lampara` sin comillas, `"dark"`, `null`, un id que ya no existe): la app abre en Lámpara sin error, y el script del `<head>` y `loadTheme()` deciden lo mismo. Test en Tarea 1.
2. **Un almacenamiento que falla** (navegación privada o cuota llena, donde `localStorage` tira error): el tema elegido se aplica igual durante la sesión y nada se rompe. Test en Tarea 1.
3. **Elegir tema con el atlas abierto:** de oscuro a claro cambia la paleta del mapa sin recargar; entre dos oscuros cambian el marco y el color del lugar elegido; en los dos casos el lugar sigue elegido. Test en Tarea 10.
4. **Barra contraída y celular:** con la barra contraída queda el botón «Tema»; a 390 px el menú desplegable abre de verdad (hoy no abre, porque `Sidebar` ignora la clase que le pasa `App`) y la lista de temas entra entera en la pantalla. Test en Tarea 4.
5. **Teclado:** Enter abre la lista, las flechas cambian de tema, Escape la cierra y el foco vuelve al botón, siempre visible. Test en Tarea 4.

---

## Entrega 1 — Base (PR «Temas: base»)

### Task 1: Registro y memoria del tema

**Files:**
- Create: `src/theme/themes.js`, `src/theme/useTheme.js`, `src/theme/themes.test.js`
- Modify: `index.html`

**Interfaces:**
- Produces:
  - `themes.js`: `THEMES: {id, name, mode: 'dark'|'light', readSize: number, verse: {text, ref, note}}[]` en el orden de Global Constraints; `THEME_IDS: string[]`; `DEFAULT_THEME = 'lampara'`; `resolveTheme(value: unknown): string` (el id si es conocido, si no `'lampara'`); `themeById(id): Theme` (resuelve antes); `themeMode(id): 'dark'|'light'`.
  - `useTheme.js`: `loadTheme(): string` (lo guardado, resuelto; lee el almacenamiento en cada llamada); `getTheme(): string` (el aplicado, `resolveTheme(document.documentElement.dataset.theme)`); `setTheme(id): string` (resuelve, `save('theme', id)`, pone `dataset.theme`, avisa a los suscriptores y devuelve el id; nunca tira error); `subscribe(fn): () => void`; `useTheme(): [string, typeof setTheme]` con `useSyncExternalStore(subscribe, getTheme)`. Solo si existe `window`, escucha `storage`: con `e.key === 'ophir:theme'` aplica el valor resuelto y avisa.
- Datos: `readSize` es 18 en `clasico` y 19 en el resto. `verse`, el pie de la barra copiado de cada lámina: `lampara` «Lámpara es a mis pies Tu palabra» · «Sal 119:105»; `clasico` «Deseables son más que el oro» · «Sal 19:10»; `codice-oscuro` «Vigilias de la noche» · «Sal 119:148» · «el códice, a la luz de la vela»; `codice` «Oro fino de Ofir» · «1 R 9:28» · «mina y refinería del texto». La lámina de Editorial no trae pie: usa el de `codice`, que es el de hoy. `note` vacío donde no hay.

- [ ] **Step 1: Escribir las pruebas** en `src/theme/themes.test.js`. En `beforeEach`, `globalThis.localStorage` es un doble sobre un `Map` y `globalThis.document = { documentElement: { dataset: {} } }`.

```js
test('resolveTheme: vacío o desconocido da lampara', () => {
  for (const v of [undefined, null, '', 'dark', 'light', 'x', 42]) expect(resolveTheme(v)).toBe('lampara');
  expect(resolveTheme('codice')).toBe('codice');
});
test('loadTheme lee lo guardado y tolera basura', () => {
  expect(loadTheme()).toBe('lampara');
  localStorage.setItem('ophir:theme', '"editorial"'); expect(loadTheme()).toBe('editorial');
  localStorage.setItem('ophir:theme', 'lampara'); expect(loadTheme()).toBe('lampara'); // no es JSON
  localStorage.setItem('ophir:theme', '"dark"'); expect(loadTheme()).toBe('lampara');
});
test('setTheme guarda, aplica y avisa', () => {
  const fn = vi.fn(); const off = subscribe(fn);
  expect(setTheme('clasico')).toBe('clasico');
  expect(localStorage.getItem('ophir:theme')).toBe('"clasico"');
  expect(document.documentElement.dataset.theme).toBe('clasico');
  expect(getTheme()).toBe('clasico');
  expect(fn).toHaveBeenCalledTimes(1); off();
  expect(setTheme('nope')).toBe('lampara');
});
test('sin almacenamiento el tema se aplica igual', () => {
  globalThis.localStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  expect(setTheme('codice')).toBe('codice');
  expect(document.documentElement.dataset.theme).toBe('codice');
  expect(loadTheme()).toBe('lampara');
});
test('modo y tamaño inicial', () => {
  expect(THEME_IDS.map(themeMode)).toEqual(['dark', 'dark', 'dark', 'light', 'light']);
  expect(THEMES.map((t) => t.readSize)).toEqual([19, 18, 19, 19, 19]);
});
test('el script del <head> usa los mismos ids y decide igual', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const code = html.match(/<script>([^<]*data-theme[^<]*)<\/script>/)[1];
  expect(JSON.parse(code.match(/ids=(\[[^\]]*\])/)[1])).toEqual(THEME_IDS);
  for (const [stored, want] of [[null, 'lampara'], ['"codice"', 'codice'], ['codice', 'lampara'], ['"dark"', 'lampara']]) {
    const el = { setAttribute(k, v) { el[k] = v; } };
    new Function('localStorage', 'document', code)({ getItem: () => stored }, { documentElement: el });
    expect(el['data-theme']).toBe(want);
  }
});
```

- [ ] **Step 2: Correr `npx vitest run src/theme` y verificar que falla** porque no existen los módulos.
- [ ] **Step 3: Implementar `themes.js` y `useTheme.js`, y poner el script en `index.html`** justo después de `<meta charset>`. Nombra `localStorage` y `document` sin `window.` para que la prueba pueda inyectarlos:

```html
<script>(function(){var ids=["lampara","clasico","codice-oscuro","codice","editorial"],t="lampara";try{var v=JSON.parse(localStorage.getItem("ophir:theme"));if(ids.indexOf(v)>-1)t=v}catch(e){}document.documentElement.setAttribute("data-theme",t)})()</script>
```

- [ ] **Step 4: Correr `npx vitest run src/theme` y después `npm test`.** Esperado: todo en verde.
- [ ] **Step 5: Commit** «Temas: registro, memoria y script sin parpadeo».

### Task 2: Variables de los cinco temas, acento neutro y prueba de contraste

**Files:**
- Create: `src/styles/themes.css`, `src/theme/color.js`, `src/theme/contrast.test.js`, `src/theme/hardcoded.test.js`
- Modify: `src/styles/tokens.css`, `src/main.jsx`, y cada archivo que use `--gold`, `--gold-soft`, `--gold-strong` o `--font-body` (`grep -rlE -- '--gold|--font-body' src`)

**Interfaces:**
- Consumes: `THEME_IDS`, `themeMode` (Tarea 1).
- Produces:
  - Roles declarados en los cinco bloques, con los mismos nombres: `color-scheme`; `--bg-0…3`; `--border-0`, `--border-1`; `--text-0…2`; `--primary`, `--primary-strong`, `--primary-soft`, `--primary-ink` (texto sobre el acento); `--blue`, `--red`, `--green`; `--highlight-red|sky|gold|orange|pink|yellow|green|violet|peach`; `--hl-tint`, `--hl-line`; `--verse-num`, `--rubric`, `--ornament`, `--overlay`, `--focus`; `--font-display`, `--font-read`, `--font-ui`; `--shadow-panel`.
  - `color.js`: `parseColor(s): [r, g, b, a]` (`#RGB`, `#RRGGBB`, `rgb()`, `rgba()`); `mix(fg, bg, alpha): [r, g, b]`; `contrastRatio(a, b): number` (WCAG 2); `deltaEOK(a, b): number` (distancia euclídea en OKLab); `parseThemes(css): {[id]: {[name]: value}}`, que lee los bloques `[data-theme="<id>"]`, toma `:root` como `lampara` y resuelve `var(--x)` dentro del mismo bloque.

Reglas:
- Selectores: `:root, [data-theme="lampara"]` y `[data-theme="<id>"]` para los otros cuatro, sin `html` delante, para que una muestra `<span data-theme="codice">` tome los colores de ese tema (Tarea 4). El bloque de `lampara` va primero: `:root` tiene la misma especificidad que `[data-theme=…]`, y así gana el tema elegido.
- Valores: los de la tabla de Global Constraints para `--bg-0…2`, `--text-0`, `--text-1`, `--primary`, `--primary-strong` y `--rubric`; el resto, según la lámina. Donde la tabla dice «—», `--rubric` es `var(--primary)` y el `--primary-strong` de Editorial es un azul más oscuro de su lámina. `--verse-num` es #D9AE55 en `lampara`, `var(--primary)` en `clasico`, `var(--rubric)` en los dos códices y `var(--text-2)` en `editorial`.
- Texto en color de acento: `--primary` sobre fondo y tarjetas; sobre la barra y los hovers (`--bg-1`, `--bg-3`), `--primary-strong`. Así lo pide el oro fijo de Códice, #8A5F12, que da 4.38:1 sobre su barra #ECE2CE. Los demás pares fijos de la tabla ya pasan 4.5:1 (verificado al escribir este plan).
- Formato: cada color que revisa la prueba, como `#RRGGBB`; `--primary-soft` y `--overlay`, como `rgba()`; `--hl-tint` y `--hl-line`, como porcentaje: 22 % y 80 % en los oscuros; 32 % y 0 % en `codice`; 45 % y 0 % en `editorial`.
- Resaltados: arrancar en los cinco temas con los valores de hoy (`#e05252 #6fb8e0 #c8a446 #e08b3a #e07ba0 #e0c94f #6fae5f #9b6fd4 #e8b48a`) y retocar cada tema, sin sacar ningún color de su familia, hasta que pase la prueba. Con los de hoy, el par más cercano es dorado/naranja (0.02 en el tinte, 0.055 en el subrayado). Al escribir este plan se midió que, dentro de sus familias, los nueve llegan a 0.13 subrayados en los oscuros, 0.058 en Códice y 0.078 en Editorial: los umbrales se alcanzan sin colores raros.
- Renombre mecánico: `var(--gold)` → `var(--primary)`, `var(--gold-soft)` → `var(--primary-soft)`, `var(--gold-strong)` → `var(--primary-strong)` y `var(--font-body)` → `var(--font-ui)`. `--highlight-gold` no se toca.
- `tokens.css` conserva solo radios y anchos de la barra; los colores y la sombra pasan a `themes.css`. `main.jsx` importa `tokens.css`, después `themes.css` y después el resto, como hoy.

- [ ] **Step 1: Escribir las pruebas.** `contrast.test.js` lee `../styles/themes.css` con `readFileSync` y `parseThemes`. Con `c(name)` = el color parseado del rol y `ok(fg, bg, min)` = `expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(min)`:

```js
test('los cinco temas declaran los mismos roles')   // claves de T === THEME_IDS; cada tema, las mismas variables que lampara
describe.each(THEME_IDS)('%s', (id) => {
  test('textos sobre fondos ≥ 4.5')                 // text-0, text-1, text-2 × bg-0, bg-1, bg-2, bg-3
  test('acento como texto ≥ 4.5')                   // primary × bg-0, bg-2 · primary-strong × bg-0…bg-3
  test('números de versículo y rúbrica ≥ 4.5')      // verse-num, rubric × bg-0
  test('semánticos ≥ 4.5')                          // blue, red, green × bg-0, bg-2
  test('sobre el acento ≥ 4.5')                     // primary-ink sobre primary; text-0 y primary sobre mix(primary-soft, bg-2, su alfa)
  test('foco ≥ 3')                                  // focus × bg-0, bg-1, bg-2
  test('texto sobre cada resaltado ≥ 4.5')          // text-0 sobre mix(highlight-*, bg-0, hl-tint)
  test('los nueve resaltados se distinguen')        // 36 pares: deltaEOK(mix(h1, bg-0, a), mix(h2, bg-0, a)) ≥ min
});                                                 //   oscuros: a = hl-line, min = 0.08 · claros: a = hl-tint, min = 0.04
```

  `hardcoded.test.js` es un trinquete: lo que se limpia no vuelve.

```js
// Colores escritos a mano fuera de las variables del tema. La lista se vacía en las Tareas 5, 7, 9 y 11 a 14.
const PENDIENTES = ['styles/concordance.css', 'styles/gospel.css', 'styles/hermeneutics.css', 'styles/interlinear.css',
  'styles/layout.css', 'styles/notes.css', 'styles/plans.css', 'styles/reader.css', 'styles/timeline.css',
  'styles/votd.css', 'modules/ai/AssistantPage.jsx', 'modules/timeline/TimelinePage.jsx', 'lib/crossrefs.js'];
const COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\(/;
// Recorre src/styles/*.css (menos themes.css y atlas.css) y src/**/*.{js,jsx} (menos src/modules/atlas/**, src/theme/** y *.test.js).
test('fuera de PENDIENTES no hay colores escritos a mano')
test('cada archivo de PENDIENTES todavía tiene alguno (si no, se saca de la lista)')
```

- [ ] **Step 2: Correr `npx vitest run src/theme` y verificar que falla** porque no existe `themes.css`.
- [ ] **Step 3: Implementar `color.js`, `themes.css`, el renombre y la limpieza de `tokens.css`.**
- [ ] **Step 4: Correr `npx vitest run src/theme`, `npm test` y `npm run build`.** Además, `grep -rn -- '--gold' src | grep -v highlight-gold` no imprime nada.
- [ ] **Step 5: Commit** «Temas: variables de los cinco temas y pruebas de contraste».

### Task 3: Juego de íconos compartido

**Files:**
- Create: `src/components/icons.jsx` (con `git mv` desde `src/modules/atlas/ui/icons.jsx`), `src/components/icons.test.js`
- Modify: los imports de `icons.jsx` en el atlas (`grep -rln "icons.jsx" src/modules/atlas`)

**Interfaces:**
- Produces: exportaciones con nombre, todas con la firma y las props base de los íconos actuales del atlas (`viewBox="0 0 24 24"`, `currentColor`, `aria-hidden`). Se conservan `IconLeftPanel`, `IconRightPanel`, `IconSun`, `IconMoon`, `IconSearch`, `IconClose`, `Logo` e `IconRuler`, y se suman `IconHome`, `IconCross`, `IconBook`, `IconAleph`, `IconConcordance`, `IconDictionary`, `IconQuill`, `IconPillars`, `IconLinks`, `IconBranches`, `IconColumns`, `IconMap`, `IconTimeline`, `IconCalendar`, `IconSprout`, `IconNote`, `IconSparkle`, `IconMenu`, `IconPalette`, `IconCheck`, `IconFlame`, `IconSpeaker`, `IconPlay`, `IconPause`, `IconStar`, `IconCompare`, `IconMarker`, `IconChevronLeft`, `IconChevronRight` e `IconLamp` (la lámpara de la marca de Lámpara, dibujada con relleno `currentColor`).

- [ ] **Step 1: Escribir `icons.test.js`** con `renderToStaticMarkup` de `react-dom/server` y `createElement`, sobre todas las exportaciones:

```js
test.each(Object.keys(icons))('%s sigue las reglas del juego', (name) => {
  const svg = renderToStaticMarkup(createElement(icons[name]));
  expect(svg).toMatch(/^<svg[^>]*viewBox="0 0 24 24"/);
  expect(svg).toContain('aria-hidden="true"');
  expect(svg).toContain('currentColor');
  expect(svg).not.toMatch(/(fill|stroke)="#/);
  for (const [, w] of svg.matchAll(/stroke-width="([\d.]+)"/g)) { expect(+w).toBeGreaterThanOrEqual(1.75); expect(+w).toBeLessThanOrEqual(2); }
});
test('están los íconos que usan las demás tareas', () => { /* los nombres de Interfaces, en una lista */ });
```

- [ ] **Step 2: Correr `npx vitest run src/components` y verificar que falla** porque el archivo todavía está en el atlas.
- [ ] **Step 3: Mover el archivo, corregir los imports y dibujar los íconos nuevos** (cuadrícula de 24 px y trazo de 1.75 a 2 px, como los actuales).
- [ ] **Step 4: Correr `npm test`, `npm run build` y `npm run smoke`.** Esperado: verde; el atlas se ve igual.
- [ ] **Step 5: Commit** «Temas: un solo juego de íconos de línea».

### Task 4: Selector de tema y menú del celular

**Files:**
- Create: `src/theme/ThemeMenu.jsx`, `src/styles/theme-menu.css`, `e2e/helpers.mjs`, `e2e/temas.smoke.mjs`
- Modify: `src/components/Sidebar.jsx`, `src/App.jsx`, `src/main.jsx` (importa `theme-menu.css`), `package.json` (script `"smoke:temas": "node e2e/temas.smoke.mjs"`)

**Interfaces:**
- Consumes: `THEMES`, `useTheme` (Tarea 1); `IconPalette`, `IconCheck`, `IconMenu` (Tarea 3).
- Produces:
  - `<ThemeMenu variant="full"|"icon" placement="up"|"down" className? />`. Con `full`, un botón con muestra y el texto «Tema: <nombre>»; con `icon`, un botón con `IconPalette`, `aria-label="Tema"` y `title="Tema: <nombre>"`. Los dos llevan `aria-expanded` y `aria-controls` y miden 44 px como mínimo. La lista tiene dos `<fieldset>` con `<legend>` «Oscuros» y «Claros»; cada opción es un `<input type="radio" name="ophir-theme">` con su `<label>` (muestra, nombre e `IconCheck` en la actual) de 44 px como mínimo. Al abrirse, el foco pasa al radio del tema actual. Cambiar el radio llama a `setTheme` en el acto. Escape o un clic afuera la cierran y devuelven el foco al botón. La lista queda dentro de la ventana: se abre hacia `placement` y se corre si no entra.
  - Muestra: `<span className="theme-swatch" data-theme={id} aria-hidden="true">`, sin texto, pintada con `var(--bg-0)` y `var(--primary)`; como lleva su propio `data-theme`, muestra los colores de ese tema.
  - `Sidebar({ mobileOpen, onClose })`: suma la clase `mobile-open` cuando `mobileOpen` y llama a `onClose` al elegir una sección. Al pie, `<ThemeMenu variant="full" placement="up" />`; contraída, `<ThemeMenu variant="icon" placement="up" />`.
  - `App.jsx` le pasa `mobileOpen` y `onClose`; el botón «Abrir menú» usa `IconMenu`.
  - `e2e/helpers.mjs`: `ensureServer(base) → proceso | null` y `newPage(browser, viewport, errors) → {ctx, page}`, como los de `atlas.smoke.mjs` (corta googleapis, gstatic y mega.bible, junta `pageerror` y errores de consola); `seedTheme(page, id)` (script de inicio que guarda `ophir:theme`); `check(name, ok, detail)` y `failures()`.
- Base del smoke: `TEMAS_BASE_URL` o `http://localhost:4173`. Un script de inicio guarda en `window.__themeAtFirstFrame` el `data-theme` de `<html>` en el primer `requestAnimationFrame`.

- [ ] **Step 1: Escribir `helpers.mjs` y `temas.smoke.mjs`** con estos chequeos:
  1. En cada tema sembrado, `/` da `window.__themeAtFirstFrame === id` y ningún `pageerror`.
  2. Sin nada guardado: `data-theme="lampara"` y el botón del pie dice «Tema: Lámpara».
  3. La lista tiene las leyendas «Oscuros» y «Claros», con 3 y 2 opciones. Elegir «Códice» pone `data-theme="codice"` sin navegar (una marca puesta antes en `window` sigue ahí) y `--bg-0` de `<html>` vale `#F5EEDF` (sin distinguir mayúsculas); al recargar sigue `codice`.
  4. Teclado: con el foco en el botón, su `outline-style` no es `none`; Enter abre la lista, flecha abajo pasa al tema siguiente (cambia `data-theme`), Escape cierra y `document.activeElement` vuelve a ser el botón.
  5. Barra contraída: un botón con nombre accesible «Tema» está visible y abre la lista.
  6. A 390 × 844: «Abrir menú» deja `.sidebar` dentro de la ventana (borde izquierdo ≥ 0 y derecho ≤ 390), con el botón de tema visible; la lista abierta entra entera en la ventana.
  7. `/evangelio`, `/interlineal` y `/notas` abren sin `pageerror` en cada tema.
- [ ] **Step 2: Correr `npm run build && npm run smoke:temas` y verificar que falla** en los chequeos 2 a 6.
- [ ] **Step 3: Implementar `ThemeMenu`, sus estilos, los cambios de `Sidebar` y `App`.**
- [ ] **Step 4: Correr `npm run build`, `npm run smoke:temas`, `npm test`, `npm run lint` y `npm run smoke`.** Esperado: todo en verde.
- [ ] **Step 5: Commit** «Temas: selector en la barra lateral y menú del celular que abre».

### Task 5: Barra lateral y encabezados con los rasgos de cada tema

**Files:**
- Modify: `src/components/Sidebar.jsx`, `src/components/PageLayout.jsx`, `src/styles/layout.css`, `src/theme/hardcoded.test.js` (sale `styles/layout.css`), `e2e/temas.smoke.mjs`
- Create: capturas en `docs/capturas/temas/`

**Interfaces:**
- Consumes: íconos (Tarea 3), `THEMES[].verse` (Tarea 1), `ThemeMenu` (Tarea 4).
- Ruta → ícono, en lugar de los símbolos de `NAV_GROUPS` (también la usan Inicio y los módulos): `/` IconHome · `/evangelio` IconCross · `/lector` IconBook · `/interlineal` IconAleph · `/concordancia` IconConcordance · `/diccionarios` IconDictionary · `/hermeneutica` IconQuill · `/teologia` IconPillars · `/referencias` IconLinks · `/variantes` IconBranches · `/harmonia` IconColumns · `/atlas` IconMap · `/linea-tiempo` IconTimeline · `/planes` IconCalendar · `/devocional` IconSun · `/infantil` IconSprout · `/notas` IconNote · `/asistente` IconSparkle. El botón de contraer (◀ ▶) pasa a `IconChevronLeft`/`IconChevronRight`, con `aria-label` «Contraer menú» o «Expandir menú».

Según la lámina de cada tema: la marca (Lámpara, `IconLamp` con «Ophir» y «Estudio bíblico»; Clásico, «OPHIR» en versales espaciadas con doble filete dorado; los demás, como su lámina), los rótulos de grupo, el ítem activo (en Lámpara, anillo dorado y punto que brilla), el foco con `--focus` y el pie con `verse.text`, `verse.ref`, `verse.note` y la versión. Las marcas que no son del tema activo se ocultan por CSS y el nombre accesible sigue siendo «Ophir». Encabezado de página (`PageLayout`): título en `--font-display`; antetítulo y bajada según la lámina; en Clásico, doble filete dorado bajo el título (`--ornament`).

- [ ] **Step 1: Sumar al smoke:** en cada tema, el pie muestra el versículo de ese tema (por ejemplo, «Lámpara es a mis pies» en `lampara`), y el texto de la barra no contiene `/[◈☩❖א≡❡✒⚖⇄♻◉⟷☰☀⚘✎✦]/u`. Con `TEMAS_SHOTS=<carpeta>`, guarda `<carpeta>/<id>-inicio.png` a 1440 × 900. Sacar `styles/layout.css` de `PENDIENTES`.
- [ ] **Step 2: Correr `npm run build && npm run smoke:temas` y `npx vitest run src/theme`, y verificar que fallan.**
- [ ] **Step 3: Implementar la barra, el encabezado y sus estilos por tema;** los colores fijos de `layout.css` pasan a roles.
- [ ] **Step 4: Correr de nuevo, más `npm test` y `npm run smoke`;** después `TEMAS_SHOTS=../../docs/capturas/temas npm run smoke:temas` y mirar las cinco capturas junto a las láminas.
- [ ] **Step 5: Commit** «Temas: barra lateral y encabezados de los cinco temas», con las capturas.

### Task 6: Letras servidas por la app

**Files:**
- Create: `src/theme/fonts.js` (solo imports de CSS), `e2e/carga.mjs`
- Modify: `package.json` y `package-lock.json` (`@fontsource/playfair-display`, `@fontsource/inter`, `@fontsource/cormorant-garamond`, `@fontsource/literata` y `@fontsource/libre-baskerville`, `^5.3.1`), `index.html` (fuera los `preconnect` y la hoja de Google Fonts), `src/main.jsx` (importa `./theme/fonts.js` primero), `src/styles/themes.css` (pilas de `--font-*`), `e2e/temas.smoke.mjs`

Un import por peso, `@fontsource/<familia>/latin-<peso>[-italic].css`:

| familia | pesos |
|---|---|
| playfair-display | 500, 600, 500-italic |
| inter | 400, 500, 600, 700 |
| source-serif-4 | 400, 600, 400-italic |
| ibm-plex-sans | 400, 500, 600 |
| cormorant-garamond | 500, 600, 700, 500-italic |
| literata | 400, 600, 400-italic |
| libre-baskerville | 400, 700, 400-italic |

Pilas: `'Playfair Display', Georgia, serif` · `'Source Serif 4', Georgia, serif` · `Inter, system-ui, sans-serif` · `'Cormorant Garamond', Georgia, serif` · `'IBM Plex Sans', system-ui, sans-serif` · `Literata, Georgia, serif` · `'Libre Baskerville', Georgia, serif`. El atlas conserva sus imports en `AtlasPage.jsx`.

`e2e/carga.mjs` mide `/` y `/lector/jhn/4` en escritorio (1440 × 900) y en celular emulado (390 × 844, CPU ×4 con `Emulation.setCPUThrottlingRate`, red con 150 ms de latencia, 1.6 Mbps de bajada y 0.75 Mbps de subida con `Network.emulateNetworkConditions`). Cada número es la mediana de 3 cargas del tiempo desde el inicio de la navegación hasta que `document.fonts.ready` se resolvió y el contenido principal está visible: en Inicio, la primera tarjeta de módulo; en el Lector, el primer `.verse`. Imprime JSON. Base: `CARGA_BASE_URL` o `http://localhost:4173`.

- [ ] **Step 1: Medir la base.** Con `git worktree add <carpeta fuera del repo> 1d2d231`, compilar ahí y servirlo con `npx vite preview --port 4174 --strictPort`; correr `CARGA_BASE_URL=http://localhost:4174 node e2e/carga.mjs` desde esta rama y guardar el JSON para el PR (no se commitea).
- [ ] **Step 2: Sumar al smoke:** ninguna petición a `fonts.googleapis.com` ni a `fonts.gstatic.com` (contar también las cortadas); en cada tema, en `/` y en `/lector/jhn/4`, cada `.woff2` descargado es de una de las familias de ese tema (`lampara`: playfair-display, source-serif-4, inter; `clasico`: playfair-display, libre-baskerville, inter; códices: cormorant-garamond, source-serif-4, ibm-plex-sans; `editorial`: inter, literata).
- [ ] **Step 3: Correr `npm run build && npm run smoke:temas` y verificar que falla** por Google Fonts.
- [ ] **Step 4: Instalar las letras e implementar `fonts.js`, las pilas y el `index.html`.**
- [ ] **Step 5: Correr el smoke, `npm test` y `node e2e/carga.mjs`.** Esperado: verde, y cada número de carga ≤ base × 1.10. Si alguno se pasa, encontrar la causa antes de seguir.
- [ ] **Step 6: Commit** «Temas: letras servidas por la app, sin Google Fonts».

### Cierre de la entrega 1

- [ ] `npm test`, `npm run lint`, `npm run build`, `npm run smoke` y `npm run smoke:temas` en verde.
- [ ] Push de `estetica-temas` y PR a `main`, «Temas: base (variables, selector, letras e íconos)», con las capturas `docs/capturas/temas/*-inicio.png`, la tabla de carga antes y después, y el aviso de que Inicio, el Lector y el atlas reciben su diseño en las entregas 2 y 3. Se mergea con el OK de Mateo.

---

## Entrega 2 — Inicio y Lector (PR «Temas: Inicio y Lector»)

Rama `temas-2-lector`, salida de `estetica-temas`.

### Task 7: Inicio

**Files:**
- Create: `src/modules/home/modules.js`, `src/modules/home/home.test.js`
- Modify: `src/modules/home/HomePage.jsx`, `src/styles/votd.css`, los estilos de Inicio (`grep -rn "card-phase\|gv-cta" src/styles`), `src/theme/hardcoded.test.js` (sale `styles/votd.css`), `e2e/temas.smoke.mjs`

**Interfaces:**
- Produces: `MODULES`, exportado desde `modules.js`: las tarjetas de hoy, sin `phase` ni `ready`, con la ruta de cada una para elegir su ícono (tabla de la Tarea 5).

El contenido no cambia (spec §6.8): el encabezado con Jn 5:39 y 1 R 9:28, el versículo del día, el acceso a El Evangelio, las tarjetas y «Lo que Ophir no hace». ✠ (antetítulo del versículo del día) pasa a un adorno del tema con `aria-hidden`, sin carácter; ☩ (acceso a El Evangelio) pasa a `IconCross`; los símbolos dentro de las descripciones (📖, ⇄) pasan a palabras («el panel de comentario», «el botón de comparar»). Títulos en `--font-display`; el versículo del día en `--font-read`, en lugar de Georgia. En Clásico, el doble filete dentro de las tarjetas. Se borran las reglas de `.card-phase`.

- [ ] **Step 1: Escribir `home.test.js`** y sumar al smoke que, en cada tema, el texto de Inicio no tiene «Fase N» ni símbolos de la lista:

```js
const SYMBOLS = /[◈☩❖≡❡✒⚖⇄♻◉⟷☰☀⚘✎✦✠📖🔊🗺✕❚✓🔥☾★]/u;
test('sin etiquetas de desarrollo', () => {
  for (const m of MODULES) {
    expect(m).not.toHaveProperty('phase'); expect(m).not.toHaveProperty('ready');
    expect(JSON.stringify(m)).not.toMatch(/Fase \d|integrado/i);
  }
});
test('sin símbolos ni emojis en los textos', () => { for (const m of MODULES) expect(JSON.stringify(m)).not.toMatch(SYMBOLS); });
```

- [ ] **Step 2: Correr `npx vitest run src/modules/home` y verificar que falla.**
- [ ] **Step 3: Extraer `MODULES` e implementar el diseño de Inicio por tema.**
- [ ] **Step 4: Correr las pruebas, `npm run build && npm run smoke:temas`, `npm test` y `npm run smoke`.**
- [ ] **Step 5: Commit** «Temas: Inicio sin etiquetas de desarrollo y con el diseño de cada tema».

### Task 8: Lector: letra, medida, tamaño y encabezado

**Files:**
- Create: `src/modules/reader/readSize.js`, `src/modules/reader/readSize.test.js`
- Modify: `src/modules/reader/ReaderPage.jsx`, `src/styles/reader.css`, `e2e/temas.smoke.mjs`

**Interfaces:**
- Consumes: `useTheme`, `themeById` (Tarea 1); íconos (Tarea 3).
- Produces: `READ_SIZE_MIN = 16`, `READ_SIZE_MAX = 24`, `clampReadSize(n: unknown): number | null` (`null` si no es un número finito) e `initialReadSize(stored: unknown, themeId: string): number` (lo guardado, acotado, o el `readSize` del tema). Clave de almacenamiento `reader.size` (un número), que se escribe solo cuando el lector cambia el tamaño.

- Lectura: `.verse-text` en `--font-read`, con `font-size: var(--read-size)` e interlineado 1.7; la columna de texto, con `max-width: 66ch`. La raíz del Lector lleva `style={{ '--read-size': size + 'px' }}`.
- Tamaño: en la barra del Lector, dos botones «A−» y «A+» (`aria-label` «Achicar la letra» y «Agrandar la letra»), deshabilitados en 16 y en 24; cada clic suma o resta 1 px y guarda. Sin tamaño guardado, cambiar de tema cambia el tamaño al del tema nuevo (19 → 18 en Clásico).
- Números de versículo con `var(--verse-num)`; en Editorial, colgados al margen izquierdo, sin quitarle ancho al texto.
- Capitular en `[data-theme="codice"]` y `[data-theme="codice-oscuro"]`: el primer versículo del capítulo lleva la clase `first`, y su `.verse-text::first-letter` va en `--font-display` y `--primary`, de unas 2.6 líneas, flotando dentro del texto; `::first-line` en versalitas. Sin marcado extra: la fila del versículo no se rompe.
- Encabezado: libro y capítulo en `--font-display`. Botones con ícono y texto, de 44 px de alto como mínimo: Paralelo (`IconColumns`), Mapa (`IconMap`), Comentario (`IconBook`) y Oír (`IconSpeaker`; ▶ y ❚❚ pasan a `IconPlay` e `IconPause`; ✕ a `IconClose`). Los botones de cada versículo, ⇄ y ◍, pasan a `IconCompare` e `IconMarker` y conservan sus `aria-label`.
- El panel de Comentario usa las tarjetas del tema (`--bg-2`, `--border-0`, `--radius-md`); en Editorial, sus notas llevan filete superior en lugar de tarjeta. El botón Mapa sigue abriendo el atlas en el capítulo.
- Los colores fijos de `reader.css` pasan a roles: el hover a `--bg-3`, el versículo que se está oyendo a `--primary-soft` y el resto al rol más cercano o a `color-mix()` de un rol. `reader.css` sigue en `PENDIENTES` hasta la Tarea 9.

- [ ] **Step 1: Escribir `readSize.test.js`** y sumar al smoke los chequeos de abajo:

```js
expect(initialReadSize(null, 'lampara')).toBe(19);
expect(initialReadSize(undefined, 'clasico')).toBe(18);
expect(initialReadSize(20, 'clasico')).toBe(20);
expect(initialReadSize(30, 'codice')).toBe(24);
expect(initialReadSize(12, 'codice')).toBe(16);
expect(initialReadSize('grande', 'editorial')).toBe(19);
expect(clampReadSize(NaN)).toBeNull();
```

  Smoke, en cada tema y en `/lector/jhn/4`: la letra calculada de `.verse-text` empieza con la familia de lectura del tema y mide 19 px (18 en `clasico`); los botones de la barra miden 44 px de alto o más; «A+» lleva a 20 px (19 en `clasico`) y sobrevive a una recarga; en los códices, `getComputedStyle(el, '::first-letter').fontSize` del primer versículo es mayor que el del texto; el texto de la barra no tiene símbolos de la lista.
- [ ] **Step 2: Correr las pruebas y el smoke, y verificar que fallan.**
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Correr las pruebas, el smoke, `npm test` y `npm run smoke`.**
- [ ] **Step 5: Commit** «Temas: el Lector con letra de lectura, tamaño ajustable y encabezado nuevo».

### Task 9: Lector: resaltados

**Files:**
- Create: `src/modules/reader/palette.test.js`
- Modify: `src/modules/reader/ReaderPage.jsx`, `src/styles/reader.css`, `src/theme/hardcoded.test.js` (sale `styles/reader.css`), `e2e/temas.smoke.mjs`

**Interfaces:**
- Consumes: `PALETTE` y `PALETTE_BY_ID`, sin cambios; `--highlight-*`, `--hl-tint` y `--hl-line` (Tarea 2).

- Un versículo resaltado ya no pinta toda la fila: su texto va dentro de `<mark className="hl" style={{ '--hl': p.css }}>`, dentro de `.verse-text`. Si el filtro por color lo atenúa, no lleva `mark`, como hoy no lleva fondo.
- En todos los temas, `mark.hl` lleva `background: color-mix(in srgb, var(--hl) var(--hl-tint), transparent)`, `box-shadow: inset 0 -2px 0 color-mix(in srgb, var(--hl) var(--hl-line), transparent)`, `box-decoration-break: clone` (y `-webkit-box-decoration-break`), `color: inherit`, radio de 3 px y relleno `0 2px`.
- En `[data-theme="editorial"]`, marcador que sube desde abajo: `background: linear-gradient(transparent 58%, color-mix(in srgb, var(--hl) var(--hl-tint), transparent) 58%)`, sin sombra ni radio.
- Los puntos del filtro y los botones de la paleta conservan el tono lleno (`p.css`), con un anillo de 1 px en `--border-1`; el elegido lleva el anillo de `--focus`.

- [ ] **Step 1: Escribir `palette.test.js`** (los ids de `PALETTE`, en orden, son los nueve de Global Constraints, y cada `css` es `var(--highlight-…)` como hoy) y sumar al smoke: con `ophir:highlights` = `{"jhn.4.6":{"c":"celeste"},"jhn.4.9":{"c":"naranja"}}`, en cada tema y en `/lector/jhn/4`, el v. 6 tiene un `mark.hl` con fondo calculado no transparente; en los temas oscuros su `box-shadow` no es `none`; en `editorial` su `background-image` contiene `linear-gradient`; con el filtro en celeste, el v. 9 no tiene `mark`; al terminar, `ophir:highlights` es el mismo que se sembró.
- [ ] **Step 2: Correr las pruebas y el smoke, y verificar que fallan.**
- [ ] **Step 3: Implementar** y pasar a roles los colores fijos que queden en `reader.css`.
- [ ] **Step 4: Correr las pruebas, el smoke, `npm test` y `npm run smoke`.**
- [ ] **Step 5: Commit** «Temas: resaltados con tinte y subrayado en cada tema».

### Cierre de la entrega 2

- [ ] Capturas con `TEMAS_SHOTS=../../docs/capturas/temas npm run smoke:temas`: `<id>-inicio.png` y `<id>-lector.png` (Juan 4, con los dos resaltados sembrados).
- [ ] `node e2e/carga.mjs`: cada número ≤ base × 1.10.
- [ ] Todo en verde. Push de `temas-2-lector` y PR a `main`, «Temas: Inicio y Lector», con las capturas. Se mergea con el OK de Mateo.

---

## Entrega 3 — Atlas (PR «Temas: marco del atlas»)

Rama `temas-3-atlas`, salida de `temas-2-lector`.

### Task 10: El atlas sigue al tema

**Files:**
- Create: `src/modules/atlas/map/palettes.test.js`
- Modify: `src/styles/atlas.css`, `src/modules/atlas/AtlasPage.jsx`, `src/modules/atlas/core/store.js` y `store.test.js`, `src/modules/atlas/ui/TopBar.jsx`, `src/modules/atlas/ui/StudyPanel.jsx`, `src/modules/atlas/map/palettes.js`, `src/modules/atlas/map/mapStyle.js` y `mapStyle.test.js`, `src/modules/atlas/map/AtlasMap.jsx`, `e2e/atlas.smoke.mjs`, `e2e/temas.smoke.mjs`

**Interfaces:**
- Consumes: `useTheme`, `themeMode` (Tarea 1); `contrastRatio`, `parseColor` (Tarea 2); `ThemeMenu` (Tarea 4); `IconStar` (Tarea 3).
- Produces: `pickSelectionColor(accent: string, palette: {land, clay}): string`, en `palettes.js`: `accent` si `contrastRatio` contra `palette.land` es ≥ 3, si no `palette.clay` (el color de hoy). `buildStyle({ …, selection? })`: si llega, pinta la capa `places-selected` (`circle-color` y `circle-stroke-color`); todo lo demás queda como está.

- Marco: en `atlas.css`, una sola regla para todos los temas toma los roles: `.atlas-app { --paper: var(--bg-2); --panel2: var(--bg-3); --ink: var(--text-0); --ink2: var(--text-1); --ink3: var(--text-2); --line: var(--border-1); --line2: var(--border-0); --accent: var(--primary); --accentInk: var(--primary-ink); --accentSoft: var(--primary-soft); }`. Esas diez variables salen de `.atlas-app` y de `.atlas-app.dark`; los colores de datos, `--clay` y `color-scheme` quedan donde están.
- Modo: `const mode = themeMode(themeId)`; la clase `dark` va cuando `mode === 'dark'`, y `PALETTES[mode]` se usa para el mapa y los recorridos. `store.theme` desaparece de los valores por defecto y de la carga; un `theme` viejo guardado se ignora.
- Color del lugar elegido: cuando cambia el id del tema, `AtlasPage` lee `--primary` de `<html>` con `getComputedStyle`, calcula `pickSelectionColor(accent, PALETTES[mode])` y se lo pasa al mapa, que actualiza su estilo cuando ese valor cambia, como ya hace cuando cambia el modo.
- `TopBar`: el botón de sol y luna pasa a ser `<ThemeMenu variant="icon" placement="down" className="ib" />`, del mismo tamaño que hoy; se van las props `theme` y `onTheme`.
- `StudyPanel`: ★ pasa a `IconStar`.

- [ ] **Step 1: Escribir las pruebas.** `palettes.test.js`:

```js
expect(pickSelectionColor('#E2B65C', PALETTES.dark)).toBe('#E2B65C');
expect(pickSelectionColor('#1D4E89', PALETTES.light)).toBe('#1D4E89');
expect(pickSelectionColor('#EFEBE0', PALETTES.light)).toBe(PALETTES.light.clay);
```

  `mapStyle.test.js`: con `selection: '#D4AF55'`, la capa `places-selected` tiene `circle-color` y `circle-stroke-color` `#D4AF55`; sin `selection`, `PALETTES[theme].clay`. `store.test.js`: un `theme` guardado ya no aparece en el estado cargado. Smokes: `atlas.smoke.mjs` siembra `ophir:theme` con `codice` (claro) y `lampara` (oscuro) en lugar del `theme` de `ophir.atlas.v1`. `temas.smoke.mjs`: en cada tema, `/atlas?lugar=jerusalem` abre sin `pageerror`, `.atlas-app` tiene la clase `dark` solo en los temas oscuros y `window.__atlasMap.getStyle().name` termina en `(dark)` o `(light)` según el modo. Desde Lámpara, elegir «Códice» en la lista de la barra superior quita `dark` y deja el estilo en `(light)` sin navegar, con la ficha de Jerusalén todavía abierta. Desde Lámpara, elegir «Clásico azul y dorado» deja `getPaintProperty('places-selected', 'circle-stroke-color')` en `#D4AF55` (sin distinguir mayúsculas), con la ficha abierta.
- [ ] **Step 2: Correr las pruebas y los smokes, y verificar que fallan.**
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Correr `npm test`, `npm run build`, `npm run smoke` y `npm run smoke:temas`.**
- [ ] **Step 5: Commit** «Temas: el atlas toma el tema; el sol y la luna abren la lista».

### Cierre de la entrega 3

- [ ] Capturas `<id>-atlas.png` de `/atlas?lugar=jerusalem` en los cinco temas, con `TEMAS_SHOTS`.
- [ ] Todo en verde. Push de `temas-3-atlas` y PR a `main`, «Temas: marco del atlas», con las capturas. Se mergea con el OK de Mateo.

---

## Entrega 4 — Los demás módulos (PR «Temas: módulos»)

Rama `temas-4-modulos`, salida de `temas-3-atlas`.

**Repaso de un módulo** (spec §6.9), igual en las cuatro tandas:
- sus colores fijos, en CSS y en JS, pasan a roles del tema, y sus archivos salen de `PENDIENTES`. Si el código le suma alfa a un hex (por ejemplo, `color + '33'`), pasa a `color-mix(in srgb, <rol> 20%, transparent)`. En SVG, `stroke` y `fill` van en `style`, porque los atributos de presentación no aceptan `var()`;
- en los temas claros, ningún texto queda por debajo de 4.5:1 (los blancos translúcidos y los grises pensados para fondo oscuro pasan a roles);
- los íconos del juego compartido reemplazan símbolos y emojis (la tabla de la Tarea 5 para las rutas);
- los encabezados van en `--font-display`, y los textos largos en `--font-read` donde lo pide el §6.9 (Evangelio, Devocional, Hermenéutica y Teología) y donde hoy dice Georgia;
- prueba: la ruta abre sin `pageerror` en los cinco temas y sin símbolos de la lista de la Tarea 7 en su texto. Con `TEMAS_SHOTS`, guarda `modulos/<id>-<ruta>.png` a 1280 × 800 y escala 1, solo en `lampara` y `codice`.

Cada tanda sigue los mismos pasos: (1) sumar sus rutas al smoke y sacar sus archivos de `PENDIENTES`; (2) correr el smoke y `npx vitest run src/theme`, y verificar que fallan; (3) hacer el repaso; (4) correr el smoke, `npm test` y `npm run smoke`; (5) commit «Temas: <módulos>».

### Task 11: Tanda 1, Evangelio y Línea de tiempo

**Files:** `src/modules/gospel/GospelPage.jsx` (☩ → `IconCross`), `src/styles/gospel.css`, `src/modules/timeline/TimelinePage.jsx` (sus dos colores de categoría pasan a `var(--primary-strong)` y `var(--highlight-sky)`), `src/styles/timeline.css`, `src/theme/hardcoded.test.js`, `e2e/temas.smoke.mjs`. Rutas: `/evangelio`, `/linea-tiempo`. `timelineData.test.js` sigue en verde.

- [ ] Steps 1 a 5 del repaso.

### Task 12: Tanda 2, Interlineal, Concordancia y Diccionarios, con letras griegas y hebreas

**Files:**
- Create: `src/styles/scripts.css` (importado en `main.jsx`)
- Modify: `package.json` y `package-lock.json` (`@fontsource/gentium-plus` y `@fontsource/noto-serif-hebrew`, `^5.3.1`), `src/theme/fonts.js`, `src/modules/interlinear/InterlinearPage.jsx`, `src/styles/interlinear.css`, `src/modules/concordance/ConcordancePage.jsx`, `src/styles/concordance.css`, `src/modules/study/DictionariesPage.jsx`, `src/styles/dictionaries.css`, `src/theme/hardcoded.test.js`, `e2e/temas.smoke.mjs`

- Letras: `gentium-plus` con `greek-400`, `greek-ext-400`, `greek-700` y `greek-ext-700` (el griego politónico está en `greek-ext`, U+1F00–1FFF); `noto-serif-hebrew` con `hebrew-400` y `hebrew-700`.
- `scripts.css`: `:lang(grc), :lang(el) { font-family: 'Gentium Plus', var(--font-read); }` y `:lang(he) { font-family: 'Noto Serif Hebrew', var(--font-read); }`.
- Hoy ningún elemento lleva `lang`: todo elemento que muestre griego o hebreo de los datos lo recibe (`lang="grc"` o `lang="he"`), en las palabras y los lemas del Interlineal, su rótulo de idioma, los lemas y las filas de la Concordancia, y las entradas de los Diccionarios. Si los datos traen diacríticos combinantes (U+0300–036F), se normalizan a NFC al mostrarlos.
- Smoke, con textos reales: el Interlineal en Génesis 1 y en Juan 1 (por la interfaz o la URL del módulo), tras `document.fonts.ready`, `document.fonts` tiene una cara «Noto Serif Hebrew» con `status === 'loaded'` (en Génesis) y una «Gentium Plus» cuyo `unicodeRange` incluye U+1F00, también `loaded` (en Juan, que trae griego politónico). Una familia mal escrita no pasa esta prueba, a diferencia de `document.fonts.check`. Rutas: `/interlineal`, `/concordancia`, `/diccionarios`.

- [ ] Steps 1 a 5 del repaso, con lo de arriba.

### Task 13: Tanda 3, Referencias, Armonía y Variantes, Hermenéutica y Teología

**Files:** `src/lib/crossrefs.js` (sus colores pasan a roles: `#e0be62` → `var(--primary-strong)`, `#6fb8e0` → `var(--highlight-sky)`, `#e07ba0` → `var(--highlight-pink)`, `#cd5c5c` → `var(--red)`, `#6fae5f` → `var(--highlight-green)`, `#7f95ad` → `var(--text-2)`), `src/modules/crossrefs/CrossRefsPage.jsx` (su SVG pinta con `style`), `src/styles/crossrefs.css`, `src/modules/harmony/HarmonyPage.jsx`, `src/modules/variants/VariantsPage.jsx`, `src/styles/harmony.css`, `src/modules/hermeneutics/HermeneuticsPage.jsx`, `src/styles/hermeneutics.css`, `src/modules/theology/TheologyPage.jsx`, `src/styles/theology.css`, `src/theme/hardcoded.test.js`, `e2e/temas.smoke.mjs`. Rutas: `/referencias`, `/harmonia`, `/variantes`, `/hermeneutica`, `/teologia`.

- [ ] Steps 1 a 5 del repaso.

### Task 14: Tanda 4, Planes, Devocional, Infantil, Notas y Asistente

**Files:** `src/modules/plans/PlansPage.jsx` (✓ y 🔥 → `IconCheck` e `IconFlame`), `src/styles/plans.css`, `src/modules/devotional/DevotionalPage.jsx` (☀ y ☾ → `IconSun` e `IconMoon`), `src/styles/devotional.css`, `src/modules/children/ChildrenPage.jsx`, `src/styles/children.css`, `src/modules/notes/NotesPage.jsx`, `src/styles/notes.css`, `src/modules/ai/AssistantPage.jsx`, `src/theme/hardcoded.test.js` (`PENDIENTES` queda vacía), `e2e/temas.smoke.mjs`. Rutas: `/planes`, `/devocional`, `/infantil`, `/notas`, `/asistente`.

- [ ] Steps 1 a 5 del repaso.

### Cierre de la entrega 4

- [ ] `PENDIENTES` vacía; las 18 rutas abren en los cinco temas en `npm run smoke:temas`.
- [ ] Todo en verde. Push de `temas-4-modulos` y PR a `main`, «Temas: módulos», con las capturas de `docs/capturas/temas/modulos/`. Se mergea con el OK de Mateo.
