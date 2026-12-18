/**
 * Comprueba que los selectores de cada función siguen existiendo, para avisar cuando el broker cambia su página.
 *
 * Al cargar la página de operar se comprueban los de `checks`, que deben estar siempre. Los de menús y avisos se
 * comprueban al usarlos, con `findChecked`. Lo que falta se guarda en `chrome.storage.local` y el popup y el panel
 * marcan esas funciones. No se envía nada fuera del navegador.
 */

// Espera desde que aparece el gráfico hasta comprobar, para que el broker termine de pintar sus paneles
const HEALTH_CHECK_DELAY = 5000

/** @type {Record<string, string[]>} */
let selectorIssues = {}

/**
 * Carga lo guardado y, en la página de operar, comprueba los selectores fijos.
 */
async function startHealthCheck () {
  selectorIssues = await loadSelectorIssues(activeBroker.id)
  renderPanel()

  // Los iframes de Quotex también cargan la extensión, pero no tienen la página de operar
  if (window !== window.top || !activeBroker.checks || activeBroker.isCheckedPage?.() === false) return

  // Sin gráfico no es la página de operar (inicio, depósitos…) y faltaría casi todo
  const chart = await findElement(selectors.chartInfo.chart, 120)
  if (!chart) return

  await new Promise(resolve => setTimeout(resolve, HEALTH_CHECK_DELAY))
  if (signal.aborted) return

  const results = Object.fromEntries(Object.entries(activeBroker.checks).map(([feature, paths]) => [feature, {
    checked: paths,
    missing: paths.filter(path => !queryPath(path))
  }]))

  await updateSelectorHealth(results)
}

/**
 * @param {string} path Ruta de `selectors` o selector (ver `resolveSelector`)
 * @returns {Element | null}
 */
function queryPath (path) {
  const query = resolveSelector(selectors, path)
  return query ? document.querySelector(query) : null
}

/**
 * Busca un elemento de un menú o un aviso y anota si apareció. Espera poco: se usa justo después de abrirlo.
 * @param {string} path Ruta de `selectors`
 * @param {Object} [options]
 * @param {string} [options.feature] Función a la que pertenece. Por defecto, la primera parte de la ruta.
 * @param {number} [options.attempts] Intentos cada 500 ms
 * @param {number} [options.index] Posición entre todos los elementos que coinciden
 */
async function findChecked (path, { feature = path.split('.')[0], attempts = 6, index } = {}) {
  const element = await findElement(resolveSelector(selectors, path), attempts, index)

  reportSelector(feature, path, Boolean(element))
  return element
}

/**
 * Anota el resultado de buscar un selector fuera de la comprobación inicial.
 * @param {string} feature
 * @param {string} path
 * @param {boolean} found
 */
function reportSelector (feature, path, found) {
  if (activeBroker.isCheckedPage?.() === false) return

  const listed = selectorIssues[feature]?.includes(path) ?? false

  // Solo se guarda si cambia algo: si faltaba y ya está, o si falta por primera vez
  if (listed !== found) return
  updateSelectorHealth({ [feature]: { checked: [path], missing: found ? [] : [path] } })
}

/**
 * Sustituye, en cada función, el resultado de los selectores comprobados y conserva el de los demás.
 * @param {Record<string, { checked: string[], missing: string[] }>} results
 */
async function updateSelectorHealth (results) {
  const version = chrome.runtime.getManifest().version
  const issues = await loadSelectorIssues(activeBroker.id)

  Object.entries(results).forEach(([feature, { checked, missing }]) => {
    const kept = (issues[feature] ?? []).filter(path => !checked.includes(path))
    const featureIssues = [...kept, ...missing]

    if (featureIssues.length) issues[feature] = featureIssues
    else delete issues[feature]
  })

  Object.entries(issues).forEach(([feature, paths]) => {
    console.warn(`BrokerTune: "${feature}" no encuentra ${paths.map(path => `${path} (${resolveSelector(selectors, path)})`).join(', ')}`)
  })

  selectorIssues = issues
  renderPanel()
  await chrome.storage.local.set({ [getHealthKey(activeBroker.id)]: { version, issues } })
}
