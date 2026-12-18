# BrokerTune

La arquitectura, cómo añadir funciones o brokers y las comprobaciones antes de publicar están en
`docs/development.md`. Aquí solo lo que no se deduce del código.

## Probar en los brokers

- La extensión no se puede instalar desde aquí. Para probar cambios, se arma un paquete con los scripts del broker
  (orden de `manifest.json`) y un `chrome` simulado, y se inyecta en la página:
  1. Generar el paquete en el scratchpad con el script de abajo.
  2. En la página, crear un `<input type="file">` que lea el archivo y lo ejecute con `(0, eval)(code)`.
  3. Subirlo con la herramienta `file_upload` del navegador. Es demasiado grande para pegarlo con `javascript_tool`.
  4. El paquete lanza antes `brokertune:stop`, que detiene la copia instalada del usuario en esa pestaña. Avisarle de que
     recargue la extensión y la página al terminar.
- Navegadores:
  - Pocket Option sin cuenta: `https://pocketoption.com/en/cabinet/try-demo/` funciona en el navegador integrado.
  - Con cuenta (demo QT): `/en/cabinet/demo-quick-high-low/`. Quotex siempre pide sesión (`/en/demo-trade`). El usuario
    tiene la sesión iniciada en Brave: usar Claude in Chrome.
- El popup y `news/` se prueban sirviendo la carpeta en `127.0.0.1` con un servidor que inyecte un `chrome` simulado al
  principio de cada HTML. El puerto 8765 está ocupado en este PC.
- Recargar la extensión descomprimida lanza `onInstalled` con `update`, pero con la misma versión: no marca novedades.
- El usuario permite abrir operaciones en las cuentas demo para probar. Nunca en la real.
- En el navegador integrado el portapapeles está denegado: copiar una captura falla ahí, pero funciona en Brave y Chrome.
- Un `textContent` con ciertos datos de la página (cookies, tokens) vuelve como `[BLOCKED: ...]` desde
  `javascript_tool`. Recorrer el DOM y devolver solo clases y textos cortos.

Script del paquete (cambiar el índice de `content_scripts`: 0 Quotex, 1 Pocket Option, y la clave de ajustes):

```bash
node -e "
const fs=require('fs');const c=require('./manifest.json').content_scripts[1];
const css=c.css.map(f=>fs.readFileSync(f,'utf8')).join('\n');
const stub='const chrome={storage:{local:{get:async()=>({\"pocket-option.featureStates\":{advancedContextMenu:true,tradeScreenshots:true}}),set:async()=>{}}},runtime:{getManifest:()=>({version:\"0\"}),onMessage:{addListener(){}}}};';
const js=c.js.map(f=>fs.readFileSync(f,'utf8')).join('\n;\n');
fs.writeFileSync(process.argv[1],'document.dispatchEvent(new Event(\"brokertune:stop\"));const st=document.createElement(\"style\");st.textContent='+JSON.stringify(css)+';document.head.append(st);(function(){'+stub+js+'\n;window.__bt={tradeScreenshots};})();')
" "<scratchpad>/bundle.js"
```

## Lo que costó descubrir

- **Gráfico WebGL sin `preserveDrawingBuffer`** en los dos brokers: leído fuera de `requestAnimationFrame` sale vacío.
  `captureVisibleTab` no sirve sin el permiso `<all_urls>`.
- **Cierres en Pocket Option:** la lista de operaciones solo existe con el panel "Trades" abierto. Los avisos
  `.deals-noty` salen siempre, pero si cierran varias a la vez se juntan en uno solo con totales y sin activo. Con
  pérdida, el "Profit" del aviso es 0. La dirección se lee del color del icono, porque el texto depende del idioma.
- **Cierres en Quotex:** muestra un solo aviso aunque cierren varias. La lista de cerradas se rellena de golpe al cargar
  el historial, así que solo cuenta junto a un aviso. El "+1.50 $" es el pago con el importe incluido, no el beneficio.
- **Quotex reutiliza clases:** el botón del menú de temporalidades abierto lleva la misma clase que la opción activa
  (`.x666S`) y contiene las opciones, así que `closest` falla. Sus banderas son `<use>` a `/profile/images/flags.svg`.
- **Indicadores:** los dibujan en el mismo lienzo que el gráfico (también los de panel propio, como MACD); sus nombres
  son HTML. En Quotex, indicadores (`.FU1Jc`) y dibujos (`.BGMCh`) van en la misma lista con clases distintas.
- **Menú de dibujos de Pocket Option:** se cierra con `mousedown` fuera, no con su botón. Las herramientas se dibujan en
  el precio actual.
- **Monitor (`monitor/`):** el Cloudflare de Quotex bloquea el Chrome automatizado (también con ventana: bucle de
  verificación), así que el monitor solo revisa Pocket Option y a Quotex lo vigila la extensión. No intentar saltarlo.
  `pnpm login` es un comando propio de pnpm (npm registry): no usar ese nombre para scripts.
- **Demo sin cuenta de Pocket Option (try-demo):** no tiene menú de usuario ni barra de favoritos, así que ahí no se
  comprueban selectores (`isCheckedPage`). Con el gráfico de línea, el menú de temporalidades no muestra ninguna.
- Para ver qué cambia en la página al abrir o cerrar una operación, un `MutationObserver` que registre nodos añadidos y
  quitados es lo más rápido.
