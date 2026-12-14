// Quotex no identifica sus herramientas de dibujo, así que se buscan por el nombre que muestra en cada idioma.
const DRAW_LABELS = {
  en: {
    horizontalLine: 'Horizontal line',
    verticalLine: 'Vertical line',
    trendLine: 'Trend Line',
    ray: 'Ray',
    fibonacciRetracement: 'Fibonacci Retracement'
  },
  es: {
    horizontalLine: 'Línea horizontal',
    verticalLine: 'Línea vertical',
    trendLine: 'Línea del trend',
    ray: 'Rayo',
    fibonacciRetracement: 'Retroceso de Fibonacci'
  }
}

extendBroker('quotex', {
  onContextMenu (ev) {
    if (!featureStates.advancedContextMenu || !location.pathname.includes('trade')) return

    ev.preventDefault()
    showContextMenu(ev.clientX, ev.clientY)
  },

  onClick ({ target }) {
    const menu = getContextMenu()
    if (menu && !menu.contains(target)) menu.classList.remove('show')

    if (target.id === 'setting-menu') toggleQuotexSettings(2)
    if (target.dataset.draw) selectDrawTool(target.dataset.draw)
  }
})

function getContextMenu () {
  return document.getElementById('bt-context-menu')
}

function createContextMenu () {
  const menu = document.createElement('div')
  menu.id = 'bt-context-menu'
  menu.innerHTML = `
    <div class="items">
      <button data-draw="horizontalLine">Línea horizontal</button>
      <button data-draw="verticalLine">Línea vertical</button>
      <button data-draw="trendLine">Línea de tendencia</button>
      <button data-draw="ray">Rayo</button>
      <button data-draw="fibonacciRetracement">Retroceso de Fibonacci</button>
      <hr></hr>
      <button id="setting-menu">⚙️ Configuración</button>
    </div>
  `
  document.body.appendChild(menu)
}

/**
 * Muestra el menú junto al cursor, sin que se salga de la ventana.
 * @param {number} x
 * @param {number} y
 */
function showContextMenu (x, y) {
  const menu = getContextMenu()
  if (!menu) return

  menu.classList.add('show')

  if (x + menu.offsetWidth > window.innerWidth) x -= menu.offsetWidth
  if (y + menu.offsetHeight > window.innerHeight) y -= menu.offsetHeight

  menu.style.left = `${x}px`
  menu.style.top = `${y}px`
}

/**
 * Elige una herramienta de dibujo y cierra el menú de dibujos de Quotex.
 * @param {string} drawName
 */
async function selectDrawTool (drawName) {
  const { drawButton, drawItem } = selectors.advancedContextMenu
  const getItems = () => [...document.querySelectorAll(drawItem)]
  const lang = location.pathname.slice(1, 3)
  const label = DRAW_LABELS[lang]?.[drawName].toLowerCase()

  if (!getItems().length) await findAndClick(drawButton)

  getItems().find(item => item.textContent.trim().toLowerCase() === label)?.click()

  await findAndClick(drawButton)
}
