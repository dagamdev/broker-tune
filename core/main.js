'use strict'

console.log(`BrokerTune: ${activeBroker.name}`)

const STOP_EVENT = 'brokertune:stop'

// Al actualizar la extensión sin recargar la página, la copia anterior sigue en ella: se detiene antes de empezar
document.dispatchEvent(new Event(STOP_EVENT))

const stopController = new AbortController()
const { signal } = stopController

document.addEventListener(STOP_EVENT, stop, { once: true })

// Si la extensión se instala con la página ya abierta, el evento load ya ocurrió
if (document.readyState === 'complete') start()
else window.addEventListener('load', start, { once: true, signal })

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') syncSettings()
}, { signal })

fullscreenQuery.addEventListener('change', updatePanelVisibility, { signal })
document.addEventListener('click', clickEvent, { signal })

if (activeBroker.contextMenu) {
  document.addEventListener('contextmenu', contextMenuEvent, { signal })
}

// Cambios hechos desde el popup
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'UPDATE_FEATURES') toggleFeatures(msg.changes)
})

function start () {
  // Al recargar en pantalla completa no hay ningún cambio que avise
  initialize().then(updatePanelVisibility)
  startObservers(signal)
  startHealthCheck()
  document.addEventListener('keydown', keydownEvent, { signal })
}

/**
 * Deja la página como si la extensión no estuviera, para que otra copia pueda empezar de cero.
 */
function stop () {
  stopController.abort()
  featureStates = {}
  document.body.classList.remove(...featureKeys)
  removePanel()
  document.querySelectorAll('.bt-notifications-container, #bt-context-menu').forEach(element => element.remove())
}
