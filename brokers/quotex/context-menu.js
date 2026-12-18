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
  contextMenu: {
    isTarget: () => location.pathname.includes('trade'),
    drawTools: DRAW_TOOLS.map(({ icon, name, quotexName }) => ({ icon, name, id: quotexName })),
    selectDrawTool,
    clearDrawings,
    openSettings: () => toggleQuotexSettings(2)
  }
})

/**
 * Elige una herramienta de dibujo y cierra el menú de dibujos de Quotex.
 * @param {string} quotexName
 */
async function selectDrawTool (quotexName) {
  const { drawButton } = selectors.advancedContextMenu
  const label = (await getDrawLabel(quotexName)).toLowerCase()
  const wasOpen = Boolean(document.querySelector(selectors.advancedContextMenu.drawItem))

  if (!wasOpen) (await findChecked('advancedContextMenu.drawButton', { attempts: 4 }))?.click()

  await findChecked('advancedContextMenu.drawItem')
  const items = [...document.querySelectorAll(selectors.advancedContextMenu.drawItem)]
  items.find(item => item.textContent.trim().toLowerCase() === label)?.click()

  document.querySelector(drawButton)?.click()
}

/**
 * Pulsa "Delete all" en el panel de dibujos de Quotex. Si estaba cerrado, lo abre y lo vuelve a cerrar.
 */
async function clearDrawings () {
  const { drawButton, drawItem } = selectors.advancedContextMenu
  const wasOpen = Boolean(document.querySelector(drawItem))

  if (!wasOpen) (await findChecked('advancedContextMenu.drawButton', { attempts: 4 }))?.click()

  ;(await findChecked('advancedContextMenu.clearButton'))?.click()

  if (!wasOpen) document.querySelector(drawButton)?.click()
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
