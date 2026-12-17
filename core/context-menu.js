/**
 * Menú propio del clic derecho. Cada broker indica sus opciones en `contextMenu` (ver brokers/registry.js) y el menú
 * se arma de nuevo cada vez que se abre, porque las capturas cambian con cada operación.
 */

// Capturas que se muestran en el menú, de la más reciente a la más antigua
const CONTEXT_MENU_SCREENSHOTS = 6

/** Gráfico sobre el que se abrió el menú, si fue sobre uno. @type {Element | undefined} */
let contextMenuChart

function getContextMenu () {
  return document.getElementById('bt-context-menu')
}

/**
 * Con alguna de estas funciones activas, el clic derecho en el gráfico abre el menú de la extensión.
 */
function hasContextMenuOptions () {
  return Boolean(featureStates.advancedContextMenu || featureStates.tradeScreenshots)
}

/**
 * @param {MouseEvent} ev
 */
function contextMenuEvent (ev) {
  const { contextMenu } = activeBroker
  if (!contextMenu || !hasContextMenuOptions() || !(ev.target instanceof Element)) return
  // En los campos de texto se deja el menú del navegador, para poder pegar
  if (ev.target.closest('input, textarea, [contenteditable]') || !contextMenu.isTarget(ev.target)) return

  ev.preventDefault()
  contextMenuChart = findChartAt(ev.clientX, ev.clientY)
  showContextMenu(ev.clientX, ev.clientY)
}

/**
 * Cierra el menú al hacer clic fuera o al elegir una opción, y ejecuta la opción elegida.
 * @param {MouseEvent} ev
 */
function contextMenuClick ({ target }) {
  const menu = getContextMenu()
  if (!menu?.classList.contains('show')) return

  const option = menu.contains(target) ? target.closest('button') : null

  // Los títulos y las separaciones no cierran el menú
  if (menu.contains(target) && !option) return

  menu.classList.remove('show')
  if (!option || option.disabled) return

  const { contextMenu } = activeBroker
  const { action, value } = option.dataset

  if (action === 'copyChart') copyChartImage(contextMenuChart)
  else if (action === 'draw') contextMenu.selectDrawTool(value)
  else if (action === 'clearDrawings') contextMenu.clearDrawings()
  else if (action === 'settings') contextMenu.openSettings()
  else if (action === 'screenshot') copyTradeScreenshot(Number(value))
}

/**
 * Contenido del menú según las funciones activas.
 */
function renderContextMenu () {
  const { contextMenu } = activeBroker
  const sections = []

  if (featureStates.advancedContextMenu) {
    // Solo si el clic fue sobre el gráfico
    if (contextMenuChart) {
      sections.push(`<button type="button" data-action="copyChart">${createIcon('camera')}Copiar gráfico</button>`)
    }

    sections.push(`
      <div class="bt-group-title">Dibujar</div>
      ${contextMenu.drawTools.map(({ icon, name, id }) => (
        `<button type="button" data-action="draw" data-value="${id}">${createIcon(icon)}${name}</button>`
      )).join('')}
      ${contextMenu.clearDrawings ? `<button type="button" data-action="clearDrawings">${createIcon('eraser')}Borrar dibujos</button>` : ''}
    `)
    sections.push(`
      <button type="button" data-action="settings">${createIcon('sliders')}Ajustes de ${activeBroker.name}</button>
    `)
  }

  if (featureStates.tradeScreenshots) sections.push(renderScreenshotsSection())

  return sections.join('<hr>')
}

function renderScreenshotsSection () {
  const recent = tradeScreenshots.slice(-CONTEXT_MENU_SCREENSHOTS).reverse()

  if (!recent.length) {
    return `
      <div class="bt-group-title">Copiar captura</div>
      <button type="button" disabled>${createIcon('camera')}Sin operaciones cerradas</button>
    `
  }

  return `
    <div class="bt-group-title">Copiar captura</div>
    ${recent.map(screenshot => `
      <button type="button" class="bt-screenshot ${screenshot.result} ${screenshot.direction ?? ''}" data-action="screenshot" data-value="${screenshot.id}">
        ${createIcon({ up: 'arrowUp', down: 'arrowDown' }[screenshot.direction] ?? 'camera')}
        <span class="bt-screenshot-asset"></span>
        <span class="bt-screenshot-profit"></span>
        <span class="bt-screenshot-time">${formatTime(screenshot.closedAt)}</span>
      </button>
    `).join('')}
  `
}

/**
 * Muestra el menú junto al cursor, sin que se salga de la ventana.
 * @param {number} x
 * @param {number} y
 */
function showContextMenu (x, y) {
  let menu = getContextMenu()

  if (!menu) {
    menu = document.createElement('div')
    menu.id = 'bt-context-menu'
    menu.className = 'bt-ui'
    document.body.appendChild(menu)
  }

  menu.innerHTML = renderContextMenu()

  // Los textos vienen de la página del broker, por eso no se insertan como HTML
  menu.querySelectorAll('.bt-screenshot').forEach(button => {
    const screenshot = findTradeScreenshot(Number(button.dataset.value))
    button.querySelector('.bt-screenshot-asset').textContent = screenshot.asset
    button.querySelector('.bt-screenshot-profit').textContent = screenshot.profit
  })

  menu.dataset.theme = getUiTheme()
  menu.classList.add('show')

  if (x + menu.offsetWidth > window.innerWidth) x -= menu.offsetWidth
  if (y + menu.offsetHeight > window.innerHeight) y = Math.max(0, y - menu.offsetHeight)

  menu.style.left = `${x}px`
  menu.style.top = `${y}px`
}

/**
 * @param {number} timestamp
 */
function formatTime (timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
