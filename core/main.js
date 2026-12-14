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

window.addEventListener('resize', resizeEvent, { signal })
document.addEventListener('click', clickEvent, { signal })
document.addEventListener('change', changeEvent, { signal })

if (activeBroker.onContextMenu) {
  document.addEventListener('contextmenu', activeBroker.onContextMenu, { signal })
}

// Cambios hechos desde el popup
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'UPDATE_FEATURE') toggleFeature(msg.featureName, msg.newState)
  if (msg.type === 'UPDATE_COMPACTMODE') setCompactMode(msg.newState)
})

function start () {
  initialize()
  startObservers(signal)
  document.addEventListener('keydown', keydownEvent, { signal })
}

/**
 * Deja la página como si la extensión no estuviera, para que otra copia pueda empezar de cero.
 */
function stop () {
  stopController.abort()
  featureStates = {}
  document.body.classList.remove(...featureKeys)
  document.querySelectorAll('.toggle-modal-bt, .modal-panel-bt, .bt-notifications-container, #bt-context-menu')
    .forEach(element => element.remove())
}
