// Nombre en inglés de cada herramienta de dibujo, que es también su clave en los archivos de idioma de Quotex
const DRAW_NAMES = {
  horizontalLine: 'Horizontal line',
  verticalLine: 'Vertical line',
  trendLine: 'Trend Line',
  ray: 'Ray',
  fibonacciRetracement: 'Fibonacci Retracement'
}

extendBroker('quotex', {
  onContextMenu (ev) {
    if (!featureStates.advancedContextMenu || !location.pathname.includes('trade')) return

    ev.preventDefault()
    showContextMenu(ev.clientX, ev.clientY)
  },

  onClick ({ target }) {
    const menu = getContextMenu()
    const isSettings = target.id === 'setting-menu'
    const { draw } = target.dataset

    // Se cierra al hacer clic fuera o al elegir una opción
    if (menu && (isSettings || draw || !menu.contains(target))) menu.classList.remove('show')

    if (isSettings) toggleQuotexSettings(2)
    if (draw) selectDrawTool(draw)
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
      <hr>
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
  const label = (await getDrawLabel(drawName)).toLowerCase()

  if (!getItems().length) await findAndClick(drawButton)

  getItems().find(item => item.textContent.trim().toLowerCase() === label)?.click()

  await findAndClick(drawButton)
}

/**
 * Nombre de una herramienta en el idioma de la página. Quotex no las identifica de otra forma.
 * @param {string} drawName
 */
async function getDrawLabel (drawName) {
  const englishName = DRAW_NAMES[drawName]
  const lang = location.pathname.match(/^\/([a-z]{2})\//)?.[1]
  if (!lang || lang === 'en') return englishName

  try {
    // Es el mismo archivo que ya descarga la página, así que suele venir de la caché
    const response = await fetch(`/translate/${lang}.json`)
    return findDictionary(await response.json(), englishName)?.[englishName] ?? englishName
  } catch {
    return englishName
  }
}

/**
 * Busca, a cualquier profundidad, el objeto que contiene una traducción.
 * @param {Record<string, any>} node
 * @param {string} key
 * @returns {Record<string, string> | undefined}
 */
function findDictionary (node, key) {
  if (typeof node[key] === 'string') return node

  for (const child of Object.values(node)) {
    const dictionary = child && typeof child === 'object' && findDictionary(child, key)
    if (dictionary) return dictionary
  }
}
