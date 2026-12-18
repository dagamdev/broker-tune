# Guía de desarrollo

JavaScript sin dependencias ni compilación. Es una extensión Manifest V3: los archivos se cargan como scripts clásicos,
en el orden de `manifest.json`, y comparten las variables globales.

## Estructura

| Carpeta | Contenido |
|---|---|
| `brokers/` | Lo propio de cada broker: funciones disponibles, selectores, estilos y comportamiento. |
| `core/` | Lo común dentro de la página: ajustes, atajos, avisos, panel de pantalla completa. |
| `ui/` | Controles, tooltip, iconos y colores que comparten el popup y la página. |
| `popup/` | Popup de la extensión. |
| `news/` | Página de novedades y, en `releases.js`, las novedades de cada versión. |
| `background.js` | Activa la extensión en pestañas ya abiertas, prepara el aviso del cambio de nombre y marca el icono cuando hay novedades. |
| `store/` | Textos e imágenes de la ficha. No va en el paquete. |
| `site/` | Web de la extensión, publicada en GitHub Pages por `.github/workflows/pages.yml`. No va en el paquete. |
| `monitor/` | Script que revisa los selectores en los dos brokers y avisa si alguno cambió. No va en el paquete. |

## Cómo funciona

```mermaid
flowchart LR
  popup[Popup] -- guarda --> storage[(chrome.storage.local)]
  popup -- UPDATE_FEATURES --> page[Página del broker]
  panel[Panel de pantalla completa] -- guarda --> storage
  panel --> page
  storage -- al cargar y al volver a la pestaña --> page
```

1. `core/state.js` elige el broker según el dominio (`activeBroker`).
2. `core/main.js` espera a que cargue la página, lee los ajustes y activa cada función.
3. Activar una función (`toggleFeature`, en `core/features.js`) hace dos cosas, según lo que necesite:
   - añade al `<body>` una clase con su nombre, que usan los estilos del broker (`requireClass`);
   - llama a su función en `handlers`.
4. `core/observers.js` vigila los cambios de la página y avisa al broker activo.

Si cambias un ajuste en otra pestaña, la página lo aplica al volver a ella.

### Ajustes guardados

| Clave | Contenido |
|---|---|
| `<broker>.featureStates` | Funciones activas de ese broker. |
| `<broker>.theme` | Tema que tenía el broker, para recuperarlo al quitar el oscuro profundo. |
| `popup.lastBroker` | Último broker elegido en el popup. |
| `popup.showRename` | Si está, el popup muestra el aviso del cambio de nombre. |
| `news.unseenVersion` | Versión cuyas novedades no se han visto. Mientras esté, el icono lleva un punto y el popup, un aviso. |
| `<broker>.health` | Selectores que faltan, por función, y la versión que los comprobó. Al actualizar se descartan. |
| `featureStates` y `theme` | De Quotex tools (hasta la 2.x). Se leen si Quotex aún no tiene los nuevos y no se borran, por si hay que volver a esa versión. |

## Arreglar un broker que cambió su web

Es el mantenimiento más habitual. Quotex usa clases generadas, como `.NDbAT`, que cambian sin aviso; Pocket Option usa
nombres legibles.

### Cómo te enteras

- **El monitor** (`monitor/`) abre Pocket Option en tu PC, comprueba todos los selectores y muestra una notificación
  de Windows con los que faltan. Quotex no entra: su Cloudflare no deja pasar al Chrome automatizado, y no se intenta
  saltar.
- **La extensión** comprueba, al cargar la página de operar, los selectores de `checks` (en `selectors.js`), que deben
  estar siempre. Los de menús se comprueban al usarlos con `findChecked` y `reportSelector` (`core/health.js`). Lo que
  falta se guarda en `<broker>.health`: el icono lleva un "!" (`background.js`) y el popup y el panel marcan esa función
  con ⚠️. También sale en la consola como `BrokerTune: "<función>" no encuentra …`. No se envía nada fuera del
  navegador. Es la forma de enterarse de los cambios de Quotex: basta con abrirlo con la extensión instalada.
- Los avisos de operaciones cerradas no se pueden comprobar: no salen hasta que cierra una operación.

### Monitor

Necesita Node y el Chrome instalado (`CHROME_PATH` si está en otra ruta). No hace falta iniciar sesión: usa la demo QT
de Pocket Option como invitado, con un perfil de Chrome propio (`monitor/.profile`).

```powershell
cd monitor
pnpm install
pnpm check
```

Abre una ventana visible durante un minuto (`--headless` la oculta). Comprueba:

1. Los selectores de `checks`.
2. Los menús de `BROKER_SETTINGS.probes` (`monitor/config.js`): los abre, mira lo que hay dentro y los cierra. No opera.
3. Los selectores de `styles.css`. Si alguno solo existe a veces (un menú abierto, un aviso), añádelo a `cssOptional`.

Deja un informe en `monitor/reports/` y, si falta algo, muestra la notificación. Otras opciones:

- `--break=<id>:<ruta>` rompe un selector a propósito para probar el aviso.
- `--keep-open` deja la ventana abierta al terminar. Si el gráfico de esa demo pasa a ser de línea, el menú de
  temporalidades sale "sin comprobar": ábrelo así y ponlo en velas.
- `--broker=quotex` lo intenta con Quotex, que normalmente acaba en la verificación de Cloudflare.

Para que se ejecute solo cada día, crea una tarea en el Programador de tareas de Windows que ejecute `pnpm check` en
la carpeta `monitor` con tu usuario iniciado (abre una ventana).

### Arreglarlo

1. Busca la función en el informe del monitor, en la consola o en `brokers/<broker>/selectors.js` y `styles.css`.
2. En la cuenta demo, abre la consola y mira cuántos elementos encuentra cada selector:
   `document.querySelectorAll('<selector>').length`. Algunos solo existen con su menú abierto.
3. Cambia las clases que ya no existan.
4. Recarga la extensión y prueba la función activándola y desactivándola. `pnpm check` debe quedar sin fallos.

Si cambió el dominio, hay que añadirlo en `hosts` (`config.js`) y, en `manifest.json`, en `host_permissions` y en
`matches`. Chrome puede desactivar la extensión hasta que cada usuario acepte el sitio nuevo.

## Añadir una función

1. Añádela en `features`, dentro del `config.js` del broker. Aparecerá sola en el popup y en el panel.
   Los campos están descritos en `brokers/registry.js`.
2. Si solo cambia estilos, pon `requireClass: true` y usa `.nombreDeLaFuncion` en `styles.css`.
3. Si necesita código, añade una función con el mismo nombre en `handlers`. También se ejecuta al cargar la página, con
   el estado guardado, así que debe poder repetirse sin efectos raros.
4. Si el icono no existe, añádelo en `ui/icons.js`.
5. Añade a `checks`, en `selectors.js`, los selectores que deben estar siempre en la página de operar. Si usa menús,
   búscalos con `findChecked` y añade al monitor un `probe` que los abra.

No cambies el nombre interno de una función publicada: es la clave con la que se guarda el ajuste de cada usuario.

## Añadir un broker

1. Crea `brokers/<id>/` con:
   - `config.js`: `registerBroker(...)` con `id`, nombre, dominios, tema por defecto y funciones. También lo carga el popup.
   - `selectors.js`, `handlers.js` y los archivos que hagan falta: `extendBroker('<id>', ...)`.
   - `styles.css`.
2. En `manifest.json`, añade el dominio a `host_permissions` y un bloque en `content_scripts` como los existentes.
   Primero van `brokers/registry.js` y los archivos del broker; después, `ui/` y `core/`.
3. Carga su `config.js` en `popup/index.html`.

Los puntos de conexión opcionales (`parseTheme`, `isActiveAsset`, `onNodeAdded`, `onNodeRemoved`, `onTextChanged` y
`contextMenu`) están documentados en `brokers/registry.js`.

## Interfaz

- Todo lo que se inserta en la página va dentro de un elemento con la clase `bt-ui`, que anula los estilos del broker y
  define los colores. Con `data-theme="light"` usa los claros.
- Las clases propias empiezan por `bt-`.
- `createControls` (`ui/controls.js`) genera los controles a partir de `features`. El popup y el panel solo deciden qué
  hacer cuando algo cambia.
- El diseño está pensado para que el popup no pase de 600 px de alto, el máximo de Chrome.

## Decisiones que conviene conocer

- **Pantalla completa:** se detecta con `display-mode: fullscreen`. No se comparan medidas porque Brave falsea
  `screen.height` y `outerHeight` para evitar el rastreo.
- **Actualizar sin recargar:** tras una actualización, la copia anterior sigue viva en las pestañas abiertas. La nueva
  lanza el evento `brokertune:stop` para que se detenga y quite lo que añadió. Todo lo que escuche eventos debe usar
  `signal`.
- **Clics simulados:** algunas funciones pulsan botones del broker. Usa selectores concretos y detente si falta un paso:
  un selector ambiguo puede cambiar un ajuste de la cuenta del usuario.
- **Dibujo en cualquier idioma:** Quotex no identifica sus herramientas, así que se buscan por su nombre en
  `/translate/<idioma>.json`, el mismo archivo que descarga la página. Pocket Option sí: cada una tiene su `data-type`.
- **Menú de clic derecho:** es común (`core/context-menu.js`) y se arma cada vez que se abre. Cada broker aporta en
  `contextMenu` dónde se abre, sus herramientas y qué hace cada opción.
- **Imagen del gráfico** (`core/chart-image.js`): la usan "Copiar gráfico" y las capturas de operaciones. Solo copia
  los lienzos, así que lo que el broker pone encima en HTML no sale. La cabecera se arma con `selectors.chartInfo` de
  cada broker. Los iconos del activo se redibujan desde SVG (resolviendo los `<use>` a archivos del mismo dominio),
  sprites de `background-image` o imágenes; las de otro dominio se omiten porque impedirían exportar la imagen.
- **Capturas de operaciones:** el gráfico de los dos brokers es WebGL y borra su imagen tras mostrarla, así que se lee
  dentro de `requestAnimationFrame`, justo después de que la página lo dibuje (`core/screenshots.js`). Así no hace falta
  `captureVisibleTab`, que pediría el permiso `<all_urls>`. Para añadirlas a otro broker basta con los selectores
  de `chartInfo` y llamar a `saveTradeScreenshots` cuando cierre una operación (`brokers/*/trades.js`).
- **Detectar el cierre:** la señal es el aviso de cierre del broker, que aparece aunque su panel de operaciones esté
  oculto. Los datos de cada operación salen de su lista si está en la página; si no, del aviso. Pocket Option junta en un
  solo aviso las que cierran a la vez, y Quotex muestra solo uno.

## Comprobaciones antes de publicar

No hay pruebas automáticas en el repositorio. En las cuentas demo de los dos brokers:

- [ ] Cada función se activa y se desactiva desde el popup.
- [ ] Las tres vistas se ven bien, también con el menú de dibujo abierto.
- [ ] Oscuro profundo recupera el tema anterior al desactivarlo.
- [ ] Los atajos cambian de activo y de temporalidad.
- [ ] El clic derecho en el gráfico abre el menú y cada opción funciona.
- [ ] Al cerrar operaciones (también dos a la vez) aparecen en el menú y se pueden pegar en otra app.
- [ ] El panel sale con F11, con el botón de pantalla completa del broker y al recargar. En Chrome y en Brave.
- [ ] Al recargar la extensión con la página abierta, nada se duplica.
- [ ] La consola no muestra errores de la extensión.
- [ ] `pnpm check`, en `monitor/`, termina sin fallos y ninguna función sale con ⚠️ en el popup.
- [ ] Novedades: en la consola del service worker, `chrome.storage.local.set({ 'news.unseenVersion': '<versión>' }); markIcon()`
      pone el punto en el icono; el aviso del popup abre la página y quita el punto.

## Publicar una versión

1. Sube `version` en `manifest.json`. Si trae novedades, añádelas al principio de `news/releases.js` con el mismo número:
   al actualizar, el icono mostrará un punto y el popup, un aviso que lleva a la página de novedades. Las versiones que
   solo arreglan algo no se añaden, para no avisar por cada cambio pequeño. Haz commit.
2. Genera el paquete, cambiando el número de versión:

   ```powershell
   git archive --format=zip -o "..\BrokerTune v3.0.0.zip" HEAD
   ```

   Solo incluye lo que está en el commit. `.gitattributes` deja fuera la documentación y `store/`.
3. Súbelo al panel de desarrollador de la Chrome Web Store. Los textos, los permisos y las imágenes están en
   [store/listing.md](../store/listing.md).

Si una versión sale mal, el panel permite
[volver a la anterior](https://developer.chrome.com/docs/webstore/rollback) sin otra revisión.

## Web

Página estática en `site/`, con el mismo estilo que el popup. Reutiliza archivos de la extensión para no repetir datos:

- `ui/styles.css` para los colores y los controles. Como ese archivo revierte los estilos de todo lo que hay dentro de
  `.bt-ui`, los selectores de `site/styles.css` empiezan por `.site`.
- `brokers/*/config.js` y `ui/controls.js` para la demo del popup y las tarjetas de funciones. Una función nueva sale
  sola; si su descripción del popup se queda corta, se puede poner una más larga en `FEATURE_TEXTS` (`site/index.js`).
- `news/releases.js` para las novedades, y `manifest.json` para la versión.

Los atajos, la privacidad y las preguntas frecuentes están escritos en `site/index.html`: hay que actualizarlos a mano
si cambian. El enlace de instalación es `STORE_URL`, en `site/index.js`.

El botón de instalar cambia según el navegador (`detectBrowser`): «Añadir a Brave», «Añadir a Edge»… Brave se
reconoce por `navigator.brave`, porque se presenta como Chrome; Edge y Opera, por `userAgentData` o el user agent. En
Edge y Opera sale debajo un aviso con el paso extra que piden. En móvil, Firefox o Safari, que no pueden instalarla, el
botón pasa a «Ver en la Chrome Web Store» con un aviso. Para probar otro navegador, `detectBrowser` acepta un
`navigator` simulado.

Para verla en local, sirve la raíz del repositorio y abre `/site/`:

```powershell
python -m http.server 8790 --bind 127.0.0.1
```

### Publicarla

El workflow se ejecuta al subir a `main` cambios en `site/` o en los archivos que usa. Copia la página a la raíz, junto
a esos archivos con la misma estructura, y cambia las rutas `../` por `./` en `index.html`.

En **Settings → Pages**, el origen es **GitHub Actions** y el dominio propio, `brokertune.dagam.dev`. Ese dominio se
guarda en los ajustes del repositorio, no en un archivo `CNAME`. Si cambia, hay que cambiar también la URL de
`og:image` en `site/index.html`.
