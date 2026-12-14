/**
 * Herramientas de dibujo del menú. `quotexName` es su nombre en inglés, que es también su clave en los archivos de
 * idioma de Quotex.
 */
const DRAW_TOOLS = [
  { icon: 'horizontalLine', name: 'Línea horizontal', quotexName: 'Horizontal line' },
  { icon: 'verticalLine', name: 'Línea vertical', quotexName: 'Vertical line' },
  { icon: 'trendLine', name: 'Línea de tendencia', quotexName: 'Trend Line' },
  { icon: 'ray', name: 'Rayo', quotexName: 'Ray' },
  { icon: 'fibonacci', name: 'Retroceso de Fibonacci', quotexName: 'Fibonacci Retracement' }
]

extendBroker('quotex', {
  onContextMenu (ev) {
    if (!featureStates.advancedContextMenu || !location.pathname.includes('trade')) return

    ev.preventDefault()
    showContextMenu(ev.clientX, ev.clientY)
  },

  onClick ({ target }) {
    const menu = getContextMenu()
    if (!menu) return

    const option = menu.contains(target) ? target.closest('button') : null

    // Se cierra al hacer clic fuera o al elegir una opción
    if (option || !menu.contains(target)) menu.classList.remove('show')
    if (!option) return

    if (option.dataset.draw) selectDrawTool(option.dataset.draw)
    else toggleQuotexSettings(2)
  }
})

function getContextMenu () {
  return document.getElementById('bt-context-menu')
}

function createContextMenu () {
  const menu = document.createElement('div')
  menu.id = 'bt-context-menu'
  menu.className = 'bt-ui'
  menu.innerHTML = `
    <div class="bt-group-title">Dibujar</div>
    ${DRAW_TOOLS.map(({ icon, name, quotexName }) => (
      `<button type="button" data-draw="${quotexName}">${createIcon(icon)}${name}</button>`
    )).join('')}
    <hr>
    <button type="button">${createIcon('sliders')}Ajustes de Quotex</button>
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

  menu.dataset.theme = getUiTheme()
  menu.classList.add('show')

  if (x + menu.offsetWidth > window.innerWidth) x -= menu.offsetWidth
  if (y + menu.offsetHeight > window.innerHeight) y -= menu.offsetHeight

  menu.style.left = `${x}px`
  menu.style.top = `${y}px`
}

/**
 * Elige una herramienta de dibujo y cierra el menú de dibujos de Quotex.
 * @param {string} quotexName
 */
async function selectDrawTool (quotexName) {
  const { drawButton, drawItem } = selectors.advancedContextMenu
  const getItems = () => [...document.querySelectorAll(drawItem)]
  const label = (await getDrawLabel(quotexName)).toLowerCase()

  if (!getItems().length) await findAndClick(drawButton)

  getItems().find(item => item.textContent.trim().toLowerCase() === label)?.click()

  await findAndClick(drawButton)
}

/**
 * Nombre de una herramienta en el idioma de la página. Quotex no las identifica de otra forma.
 * @param {string} englishName
 */
async function getDrawLabel (englishName) {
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
