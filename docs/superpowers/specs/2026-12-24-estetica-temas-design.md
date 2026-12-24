# Estética de Ophir: cinco temas — diseño

Fecha: 2026-12-24 · Pedido por Mateo · Abarca toda la app: el marco (barra lateral y encabezados), Inicio, el Lector, el marco del atlas y el resto de los módulos.

## 1. Intención

Mateo pidió **«mejorar muchísimo la estética»** de Ophir. Después de ver tres direcciones en un lienzo decidió: **«que estén todas, yo soy oscuro por defecto»**, **«dejá la azul clásica como una de las opciones»** y **«agregá el códice oscuro, y agregá un estilo clásico azul con dorado»**. En ese mismo mensaje fijó la prioridad: **«Quiero que el mapa sobre todo sea útil»**.

La idea es la de un libro con cinco encuadernaciones. El contenido, el orden y las herramientas no cambian; cambian el papel, la tinta, la letra y los adornos. Cada quien elige la encuadernación en la que estudia mejor, y Ophir la recuerda. Mateo estudia en oscuro, así que la app abre en un tema oscuro.

Hoy Ophir tiene un solo aspecto: oscuro azulado (#0d1117) con oro (#c8a446), en Playfair Display e Inter. Se notan varios problemas:
- el encabezado de Inicio no tiene diseño propio;
- las tarjetas muestran etiquetas de desarrollo («Fase N · integrado»);
- el texto bíblico va en letra de palo seco y con renglones largos;
- hay símbolos Unicode y emojis mezclados como íconos;
- el atlas, recién mergeado, tiene su propio claro y oscuro, y no conversa con el resto.

**Referencia visual.** El lienzo «Ophir: cinco estéticas» (privado de Mateo: https://claude.ai/artifact/7d9G3d8NBpe9fM8o3nCuei) tiene cinco láminas con la misma pantalla del Lector: Juan 4:1–10 en RV1909, con sus colores de resaltado, la palabra clave ἔδει y los dos caminos a Jerusalén. Las copias están en `docs/prototipos/estetica/` (`codice`, `codice-oscuro`, `editorial`, `lampara` y `clasico`, en formato `.dc.html`). De ahí salen los valores exactos de color, letra y espaciado. Este documento dice cómo llevarlos a la app. Las láminas también muestran contenidos de estudio que el Lector todavía no tiene; este proyecto no los construye (§6.5).

## 2. Objetivos

1. **Cinco temas elegibles**, con estos nombres a la vista:
   - oscuros: **Lámpara** (de entrada), **Clásico azul y dorado** y **Códice oscuro**;
   - claros: **Códice** y **Editorial**.
2. **El tema elegido se recuerda** y se aplica a toda la app, atlas incluido, desde el primer cuadro. Al cargar no aparece otro tema ni por un instante.
3. **Lectura cómoda:** el texto bíblico va en la letra de lectura del tema, con renglones de 60 a 70 caracteres y tamaño ajustable.
4. **Los colores de resaltado de Mateo conservan su significado** y se distinguen bien en los cinco temas.
5. **El mapa se lee igual de bien en todos los temas**, que es la prioridad de Mateo. El tema viste el marco del atlas, no los datos del mapa.
6. **Un marco prolijo:** un solo juego de íconos de línea en lugar de símbolos y emojis, sin etiquetas de desarrollo, y un Inicio con diseño propio.
7. **Accesible en todos los temas:**
   - texto con un contraste de al menos 4.5:1 (3:1 en texto grande y gráficos);
   - foco visible;
   - controles de 44 px como mínimo (en el atlas, este proyecto no cambia medidas: ver §6.7);
   - todo usable en el ancho de un celular.
8. **Sin costo visible de rendimiento:** las letras se sirven desde la app y solo se descargan las del tema activo.

## 3. No-objetivos

- Cambiar qué hace cada módulo (funciones, datos, contenidos): eso es la fase de «otros módulos».
- Un editor de temas o de colores personalizados.
- Cambiar de tema solo según la hora o según el modo del dispositivo.
- Repintar el mapa (tierra, mar, etiquetas) para cada tema.

## 4. Anti-objetivos (sería un fracaso aunque funcione)

- **Que el mapa pierda legibilidad** en algún tema.
- **Que un resaltado pierda su color.** Un celeste que se ve gris sobre fondo oscuro deja de decir «poder y autoridad».
- **Disfraz antiguo.** Códice tiene que ser sobrio: nada de texturas de pergamino, manchas ni imágenes de fondo.
- **Cinco apps distintas.** La estructura, los componentes y el comportamiento son los mismos en todos los temas.
- **Parpadeo o lentitud,** como ver un instante un tema claro antes del oscuro o esperar letras pesadas.
- **Perder datos de Mateo.** Las notas, los resaltados, los planes y las preferencias guardadas siguen funcionando igual.

## 5. Enfoques considerados

**Cómo cambian los temas.**
- **A. Variables CSS por tema en `<html data-theme="…">` (elegido).** La app ya está hecha así: `tokens.css` define los colores y casi todo el CSS los usa, por ejemplo `var(--gold)` 83 veces y `var(--text-2)` 81. Cada tema define el mismo juego de variables, así que cambiar de tema es cambiar un atributo: no hay que recargar ni volver a dibujar React.
- **B. Una hoja de estilos por tema, cargada al elegir.** Parpadea al cambiar y duplica reglas.
- **C. Un proveedor de tema en JavaScript (CSS-in-JS).** Obliga a reescribir unas 4.900 líneas de CSS sin ganar nada.

**Cómo se ve el mapa en cada tema.**
- **A1. Dos paletas de mapa afinadas, clara y oscura, y el marco del atlas con los colores del tema (elegido).** Los unos 40 colores del mapa ya están afinados para leerse sobre esos dos fondos. El tema cambia los paneles, la barra y el acento.
- **A2. Una paleta de mapa por tema.** Es cinco veces el trabajo de afinado y trae más riesgo de etiquetas ilegibles, justo donde Mateo pidió utilidad.
- **A3. El mapa ignora el tema.** Con Lámpara, el atlas parecería otra app.

Mateo habló en términos de resultado y dejó el cómo en manos del constructor. Ambas elecciones son del constructor y están en el §7.

## 6. Diseño

### 6.1 Los cinco temas

| Tema (id) | Modo | Fondo · barra · tarjetas | Tinta · tenue | Acento | Letras: títulos · lectura · interfaz |
|---|---|---|---|---|---|
| **Lámpara** (`lampara`), de entrada | oscuro | #15120E · #0F0C09 · #1E1A14 | #ECE3D1 · #A3967F | oro #E2B65C (fuerte #F0CD82) | Playfair Display · Source Serif 4 · Inter |
| **Clásico azul y dorado** (`clasico`) | oscuro | #0E1A2E · #0A1424 · #13233B | #E9E4D6 · #A7B1C2 | oro #D4AF55 (fuerte #EBCB7A) | Playfair Display · Libre Baskerville · Inter |
| **Códice oscuro** (`codice-oscuro`) | oscuro | #1A1510 · #14100C · #221C15 | #EADFC8 · #A8977C | oro #D4A64A (fuerte #E8C06A); rúbrica #E2826A | Cormorant Garamond · Source Serif 4 · IBM Plex Sans |
| **Códice** (`codice`) | claro | #F5EEDF · #ECE2CE · #FBF7EE | #2A2016 · #6A5A47 | oro #8A5F12 (fuerte #5E400B); rúbrica #9B2F1E | Cormorant Garamond · Source Serif 4 · IBM Plex Sans |
| **Editorial** (`editorial`) | claro | #FBFBF8 · #F3F3EF · #FFFFFF | #15171C · #565B66 | azul #1D4E89 | Inter y Literata · Literata · Inter |

Los rasgos propios de cada tema (ver su lámina):
- **Lámpara:** una lámpara como logo; el ítem activo lleva un anillo dorado y un punto que brilla; los números de versículo van en #D9AE55; los resaltados combinan tinte y subrayado; el pie de la barra dice «Lámpara es a mis pies Tu palabra» (Sal 119:105).
- **Clásico azul y dorado:** «OPHIR» en versales espaciadas; doble filete dorado bajo los títulos y dentro de las tarjetas; números de versículo dorados; el pie dice «Deseables son más que el oro» (Sal 19:10).
- **Códice oscuro:** capitular en oro y versalitas al empezar el capítulo; números de versículo en rúbrica; el pie dice «Vigilias de la noche» (Sal 119:148).
- **Códice:** los mismos rasgos que Códice oscuro, sobre pergamino; el pie dice «Oro fino de Ofir» (1 R 9:28).
- **Editorial:** números de versículo colgados al margen, resaltado de marcador que sube desde abajo y notas con un filete superior.

Códice y Códice oscuro son el mismo diseño con otros colores: comparten estructura y componentes.

**Ajustes obligatorios respecto de las láminas.** Dos colores no llegan a 4.5:1:
- el gris #6B717C de Editorial sobre su barra lateral (4.41:1) pasa a #62686F (5.06:1);
- las etiquetas de región del esquema de mapa de Lámpara (#6E6452, 3.21:1) usan el tenue del tema.

La regla general la vigila una prueba (§6.10): ningún texto de ningún tema baja de 4.5:1.

**Clásico azul y dorado** es el azul de hoy llevado a un marino más profundo, con el oro como protagonista. Si Mateo prefiere conservar el aspecto actual tal cual, se suma un sexto tema, «Azul de hoy», con los valores actuales de `tokens.css`. Es barato porque no requiere diseño nuevo.

### 6.2 Cómo se arma un tema

- **Variables por tema.** Cada tema define el mismo juego de variables en `html[data-theme="<id>"]`, con `color-scheme: dark` o `light` para que los selectores, las barras de desplazamiento y los demás controles nativos acompañen.
- **Roles que se mantienen.** Siguen los roles actuales de `tokens.css`: fondos `--bg-0…3`, bordes `--border-0/1`, textos `--text-0…2`, semánticos `--blue`, `--red` y `--green`, resaltados `--highlight-*`, radios y sombras.
- **El acento deja de llamarse oro.** Los nombres atados al oro (`--gold`, `--gold-soft`, `--gold-strong`) pasan a roles neutros de acento, porque en Editorial el acento es azul. Es un reemplazo mecánico. Ojo: `atlas.css` ya define su propio `--accent` dentro de `.atlas-app`, así que el nombre nuevo no debe chocar con ese (ver §6.7).
- **Variables nuevas:**
  - letras: `--font-display`, `--font-read` (texto bíblico) y `--font-ui`;
  - `--verse-num` y `--rubric`;
  - `--ornament` (filetes), `--overlay` (fondos de diálogos) y `--focus`.
- **Colores fijos que pasan a variables.** Los temas claros son nuevos para una app que siempre fue oscura, y los colores que quedan fuera de las variables suponen un fondo oscuro. Todos pasan a variables. Inventario de hoy fuera del atlas, como hex y rgba por archivo:

  | Archivo | hex | rgba |
  |---|---|---|
  | `reader.css` | 4 | 11 |
  | `concordance.css` | 4 | 9 |
  | `gospel.css` | 1 | 9 |
  | `hermeneutics.css` | 7 | 2 |
  | `timeline.css` | 0 | 5 |
  | `votd.css` | 0 | 2 |
  | `plans.css` | 0 | 2 |
  | `layout.css` | 1 | 1 |
  | `notes.css` | 1 | 0 |
  | `interlinear.css` | 1 | 0 |

  En JS hay además 6 en `lib/crossrefs.js` y 2 en `TimelinePage.jsx`.
- **Rasgos propios.** Los rasgos de cada tema (capitular, doble filete, punto que brilla, números colgados) se resuelven con CSS bajo `[data-theme=…]`. Donde haga falta marcado extra, se usa un elemento decorativo con `aria-hidden` que los otros temas ocultan. Ningún tema cambia el orden ni la cantidad de controles.

### 6.3 Letras

- **Servidas desde la app.** Se usan con `@fontsource`, como ya hace el atlas, y se quita el enlace a Google Fonts de `index.html`. Así la app funciona sin conexión y no depende de terceros.
- **Familias.** Playfair Display, Inter, Source Serif 4 e IBM Plex Sans (estas dos ya están), Cormorant Garamond, Literata y Libre Baskerville. Solo se incluyen los pesos y estilos que usan las láminas, en el subconjunto latino.
- **Solo se descarga lo que se usa.** Todas quedan declaradas con `@font-face`, pero el navegador descarga solo las que usa el tema activo. El constructor mide la carga de Inicio y del Lector antes y después.
- **Griego y hebreo.** El Interlineal, la Concordancia, los Diccionarios y cualquier otro texto en griego o hebreo usan letras propias en todos los temas, con cobertura completa:
  - griego politónico, con espíritus y acentos (por ejemplo, Gentium Plus o Noto Serif);
  - hebreo con puntos vocálicos (por ejemplo, Noto Serif Hebrew o Frank Ruhl Libre).

  Se eligen con `:lang(grc)`, `:lang(el)` y `:lang(he)`. El constructor confirma la cobertura con textos reales de la app.

### 6.4 Elegir el tema

- **Dónde:**
  - Al pie de la barra lateral va un botón «Tema: Lámpara» con una muestra de color. Abre una lista con los cinco temas en dos grupos, Oscuros y Claros. Cada tema lleva su muestra (fondo y acento) y su nombre, y el actual lleva una marca.
  - Con la barra contraída queda un botón de ícono con el nombre accesible «Tema».
  - En el celular está dentro del menú desplegable.
  - En el atlas, el botón de sol y luna abre la misma lista (§6.7).
- **Cómo funciona:**
  - Elegir un tema lo aplica al instante, sin recargar.
  - Se maneja con teclado (flechas, Enter, Escape) y con lector de pantalla, usando controles nativos: botones o radios reales.
- **Memoria:** se guarda con `lib/storage.js`, con la clave `theme` (queda como `ophir:theme`). Si no hay nada guardado, o hay un valor desconocido, el tema es **Lámpara**, aunque el dispositivo esté en modo claro: Mateo es «oscuro por defecto».
- **Sin parpadeo:** un script mínimo en el `<head>` de `index.html` lee `ophir:theme` y pone `data-theme` en `<html>` antes de que cargue la app.
- **Otras pestañas:** si hay otra pestaña de Ophir abierta, sigue el cambio al recibir el evento `storage`. Es deseable, no obligatorio.

### 6.5 Lector

- **Un versículo por renglón en todos los temas,** como hoy, para que marcar y comparar versículo por versículo sigan funcionando. Las láminas de Códice y Lámpara muestran texto de corrido, pero las versiones de Ophir (RV1909 y las demás) no traen marcas de párrafo, y de corrido el capítulo sería un solo bloque. Queda para después (§8).
- **Medida del texto.** El texto bíblico va en `--font-read`, con un interlineado de unos 1.7 y renglones de 60 a 70 caracteres como máximo (un ancho máximo en `ch`).
- **Tamaño de lectura ajustable,** de 16 a 24 px, recordado con `lib/storage.js`. Cada tema fija su tamaño inicial según su letra: 19 px en general y 18 px en Clásico, porque Libre Baskerville es más ancha.
- **Números de versículo** según el tema: rúbrica en los Códice, oro en Lámpara y Clásico, colgados al margen en Editorial.
- **Capitular.** En los Códice, el primer versículo del capítulo lleva capitular y sus primeras palabras en versalitas, sin romper la fila del versículo.
- **Encabezado del capítulo.** El libro y el capítulo van en la letra de títulos. Los botones llevan ícono y texto (Paralelo, Mapa, Comentario, Oír) y miden 44 px como mínimo.
- **Panel lateral.** El panel que ya existe (Comentario) usa las tarjetas del tema. El botón Mapa sigue abriendo el atlas en el capítulo.
- **Lo que las láminas muestran y el Lector no tiene.** Para ilustrar el estilo, las láminas incluyen contenidos que el Lector todavía no tiene:
  - el título de la perícopa con su rango («Jesús y la mujer samaritana», «Juan 4 · 1–42»);
  - la tarjeta de palabra clave (ἔδει);
  - el mapa del pasaje con los dos caminos;
  - la leyenda de los colores usados en el capítulo.

  Este proyecto no los construye (§3): son funciones nuevas que necesitan datos (títulos de sección, notas curadas) o un diseño propio. Quedan en el §8. El encabezado muestra libro y capítulo.

### 6.6 Colores de resaltado

- **Se conserva el sistema.** Los nueve colores del sistema de Mateo (`modules/reader/palette.js`: rojo, celeste, dorado, naranja, rosa, amarillo, verde, violeta y pendiente) conservan ids, nombres y significado. Los resaltados guardados no se tocan, porque se guardan por id y no por color.
- **Tinte y subrayado.** Cada tema define, para cada color, un tinte de fondo y un subrayado opcional de 2 px del mismo tono. En los temas claros alcanza el tinte. En los oscuros va tinte más subrayado, como en Lámpara y Clásico, para que no se vean grises.
- **Reglas que vigila una prueba** (§6.10):
  - el texto resaltado mantiene 4.5:1 sobre su tinte;
  - en cada tema se distinguen todos los pares de colores, también los que se parecen a propósito: naranja y pendiente, amarillo y dorado, rojo y rosa.
- **Controles.** Los botones de color del Lector y el filtro por color usan las mismas variables.

### 6.7 Atlas

- **El mapa** (tierra, mar, costas, ríos, etiquetas, rutas y territorios) usa las dos paletas que ya tiene `map/palettes.js`: `light` con Códice y Editorial, y `dark` con Lámpara, Clásico y Códice oscuro. No se repinta por tema.
- **El marco del atlas** (barra superior, paneles, hoja del celular y botones) toma los colores del tema:
  - Las variables de `.atlas-app` en `atlas.css` (`--paper`, `--panel2`, `--ink`, `--ink2`, `--ink3`, `--line`, `--line2`, `--accent`, `--accentInk` y `--accentSoft`) pasan a definirse por tema.
  - Los colores que codifican datos no cambian, afinados para claro y oscuro: tipos de lugar (`--t-*`), rutas (`--r0…7`), territorios (`--c1…5`) y certeza (`--q*`).
- **Lugar elegido.** Su resaltado usa el acento del tema solo si tiene un contraste de 3:1 contra la tierra del mapa; si no, queda el color actual.
- **Letras.** La letra del atlas no cambia con el tema: Source Serif 4 e IBM Plex Sans. Las etiquetas del mapa salen de glifos ya generados (`tools/build-glyphs.mjs`) y los paneles están afinados con esas medidas.
- **Botón de sol y luna.** Pasa a abrir la lista de temas. El campo `theme` del estado del atlas desaparece y el modo sale del tema global. Un valor viejo guardado se ignora.
- **Medidas.** Este proyecto no cambia tamaños ni disposición del atlas. Hoy sus controles miden de 32 a 40 px (barra superior, segmentos, filas, chips y zoom de MapLibre), por debajo de los 44 px del objetivo 7. Llevarlos a 44 px obliga a reacomodar la barra, los paneles y la hoja del celular, y a rehacer las mediciones del smoke. Eso va con el trabajo de utilidad del mapa (§8).
- **Smoke.** El smoke del atlas pasa con un tema claro y con uno oscuro.

### 6.8 Marco, íconos e Inicio

- **Barra lateral y encabezados,** según las láminas. La marca, los rótulos de grupo, el ítem activo, el foco y el pie con su versículo son propios de cada tema.
- **Íconos:**
  - Un solo juego de línea: cuadrícula de 24 px, trazo de 1.75 a 2 px y `currentColor`.
  - Se dibuja en el repo a partir de `modules/atlas/ui/icons.jsx`, movido a un lugar compartido, sin dependencias nuevas.
  - Reemplaza los símbolos y emojis de hoy:

    | Archivo | Símbolos y emojis |
    |---|---|
    | `Sidebar.jsx` | ◈ ☩ ❖ א ≡ ❡ ✒ ⚖ ⇄ ♻ ◉ ⟷ ☰ ☀ ⚘ ✎ ✦ |
    | `ReaderPage.jsx` | 📖 🔊 🗺 ✕ ❚ |
    | `HomePage.jsx` | ☩ ✠ 📖 |
    | `PlansPage.jsx` | ✓ 🔥 |
    | `DevotionalPage.jsx` | ☀ ☾ |
    | `GospelPage.jsx` | ☩ |
    | `App.jsx` | ☰ |
    | `StudyPanel.jsx` | ★ |

  - Se conserva el sentido de los que lo tienen: la cruz para El Evangelio, una álef para el Interlineal y un libro para el Lector.
  - Los íconos decorativos van con `aria-hidden`, y los botones de solo ícono llevan `aria-label`.
- **Inicio:** se quitan las etiquetas «Fase N · integrado», junto con los campos `phase` y `ready`. El contenido actual recibe el diseño de cada tema, sin sumar funciones:
  - el encabezado con Jn 5:39 y 1 R 9:28;
  - el versículo del día;
  - el acceso a El Evangelio;
  - las tarjetas de los módulos;
  - «Lo que Ophir no hace».

### 6.9 El resto de los módulos

Como ya usan variables, los módulos siguen al tema solos. El repaso de cada uno consiste en:
- pasar sus colores fijos a variables;
- corregir el contraste en los temas claros;
- cambiar los íconos;
- usar la letra de títulos en los encabezados y la de lectura en los textos largos (Evangelio, Devocional, Hermenéutica, Teología).

Orden propuesto, por visibilidad:
1. Evangelio
2. Línea de tiempo
3. Interlineal
4. Concordancia
5. Diccionarios
6. Referencias
7. Armonía y Variantes
8. Hermenéutica
9. Teología
10. Planes
11. Devocional
12. Infantil
13. Notas
14. Asistente

### 6.10 Calidad

- **Prueba de contraste** (Vitest, sin navegador). Para cada tema verifica:
  - textos sobre fondos, con 4.5:1 como mínimo;
  - acento y números de versículo sobre el fondo;
  - texto sobre cada resaltado;
  - la distancia entre los nueve resaltados.

  La prueba lee los valores del mismo archivo que usa la app (por ejemplo, analizando el CSS de los temas), para que prueba y app no se desalineen.
- **Prueba de la memoria del tema:** sin nada guardado da Lámpara, un valor desconocido da Lámpara, y lo guardado se lee bien.
- **Smoke de temas** (Playwright, como `e2e/atlas.smoke.mjs`). En cada tema:
  - Inicio, Lector, Atlas y tres módulos abren sin errores de consola;
  - `data-theme` está puesto antes del primer pintado;
  - el cambio de tema se aplica sin recargar y sobrevive a una recarga.
- **Capturas** de Inicio, Lector y Atlas en los cinco temas, en `docs/capturas/temas/`, para que Mateo las revise en el PR.
- **Lo que ya existe:** las 246 pruebas actuales y el smoke del atlas siguen en verde.
- **Rendimiento:** la carga de Inicio y del Lector no empeora más de un 10 %, en escritorio y en celular emulado.

### 6.11 Entregas

Cada entrega es un PR a `main`, que se mergea con el OK de Mateo:
1. **Base:**
   - las variables de los cinco temas;
   - `data-theme` con el script sin parpadeo y la memoria;
   - el selector en la barra lateral;
   - las letras servidas por la app;
   - el juego de íconos;
   - la barra lateral y los encabezados nuevos;
   - las pruebas de contraste y de memoria.
2. **Inicio y Lector,** con los resaltados y el tamaño de lectura.
3. **Atlas:** el marco por tema y el selector en la barra superior.
4. **El resto de los módulos,** en tandas.

## 7. Decisiones del constructor (Claude), revisables por Mateo

1. Lámpara es el tema de entrada, aunque el dispositivo esté en modo claro.
2. Clásico azul y dorado es el azul de hoy refinado: marino, oro, Playfair, Libre Baskerville e Inter. Si Mateo quiere el aspecto actual tal cual, se suma «Azul de hoy» como sexto tema.
3. El selector va al pie de la barra lateral; en el atlas lo abre el botón de sol y luna.
4. El mapa conserva sus dos paletas; solo su marco sigue al tema.
5. Un versículo por renglón en todos los temas, porque leer de corrido necesita marcas de párrafo que las versiones no traen.
6. El tamaño de lectura se puede ajustar y se recuerda.
7. Las letras se sirven desde la app y se quita Google Fonts.
8. Los íconos se dibujan en el repo, sin dependencias nuevas.
9. El griego y el hebreo tienen letras propias en todos los temas.
10. Lo que las láminas muestran y el Lector no tiene (título de perícopa, palabra clave, mapa del pasaje y leyenda de colores) no entra en los temas.
11. En el atlas cambian los colores y el selector, no las medidas; los controles de 44 px del atlas van con el trabajo de utilidad del mapa.

## 8. Fuera de este diseño (después)

- **Lectura de corrido, en párrafos.** Necesita marcas de párrafo por versión; se podrían tomar de una edición que las tenga y alinearlas por versículo.
- **Mapa del pasaje en el Lector:** la tarjeta «En el atlas» de las láminas, el «compañero de lectura» del §8 del diseño del atlas. Es candidato para el trabajo de utilidad del mapa, según lo que Mateo responda sobre qué necesita del mapa al estudiar. `packages/data/atlas/caminos.json` ya tiene los dos caminos de Juan 4 con sus notas.
- **Tarjeta de palabra clave:** necesita contenido curado (qué palabra y qué nota) que hoy no existe.
- **Títulos de perícopa:** necesitan datos de secciones que las versiones no traen.
- **Leyenda de los colores usados en el capítulo.**
- **Controles de 44 px en el atlas,** junto con el trabajo de utilidad del mapa.
- Tema automático según la hora o según el dispositivo.
- Tierra y mar del mapa teñidos según el tema.
- Cambios de contenido o de funciones en los módulos (la fase de «otros módulos»), incluida la importación de notas al atlas.
- Temas personalizados.
