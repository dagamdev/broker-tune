'use strict'

/** @type {Broker} */
let broker

/** @type {Record<string, boolean>} */
let featureStates = {}

let theme, compactMode = false

document.addEventListener('DOMContentLoaded', async () => {
  const { name, version } = chrome.runtime.getManifest()
  document.title = name
  document.getElementById('title').textContent = name
  document.getElementById('version').textContent = 'v' + version

  broker = await getActiveTabBroker()
  document.getElementById('broker').textContent = broker.name

  const settings = await loadSettings(broker.id)
  featureStates = Object.fromEntries(Object.keys(broker.features).map(key => [key, Boolean(settings.featureStates[key])]))
  theme = settings.theme ?? broker.defaultTheme
  compactMode = settings.compactMode

  updatePopupTheme()
  updateCompactMode()
  updateActiveFeaturesCount()

  document.querySelector('.container').innerHTML = Object.keys(broker.features).map(createFeature).join('')
  document.body.classList.remove('hiden')
})

/**
 * Broker de la pestaña abierta o, si no es la de ningún broker, Quotex.
 */
async function getActiveTabBroker () {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

  return (tab?.url && getBrokerByHostname(new URL(tab.url).hostname)) || BROKERS.quotex
}

document.addEventListener('change', ({ target }) => {
  if (!(target instanceof HTMLInputElement) || !(target.id in featureStates)) return

  const { id, checked } = target
  featureStates[id] = checked

  if (id === 'deepDarkMode') updatePopupTheme()
  updateActiveFeaturesCount()

  saveSettings(broker.id, { featureStates }).then(() => {
    sendToBrokerTabs({ type: 'UPDATE_FEATURE', featureName: id, newState: checked })
  })
})

document.addEventListener('click', ({ target }) => {
  if (target.id !== 'toggleCompactMode') return

  compactMode = !compactMode
  updateCompactMode()

  saveSettings(broker.id, { compactMode }).then(() => {
    sendToBrokerTabs({ type: 'UPDATE_COMPACTMODE', newState: compactMode })
  })
})

/**
 * @param {string} featureName
 */
function createFeature (featureName) {
  const { name, description, inDevelopment } = broker.features[featureName]

  return `<article class="feature${inDevelopment ? ' disabled' : ''}"${inDevelopment ? ' title="En desarrollo"' : ''}>
    <div class="feature-info">
      <div class="feature-title">${name}</div>
      <div class="feature-desc">
        ${description}
      </div>
    </div>

    <label class="switch">
      <input type="checkbox" id="${featureName}"${featureStates[featureName] ? ' checked="true"' : ''}>
      <span class="slider"></span>
    </label>
  </article>`
}

function updatePopupTheme () {
  document.body.classList.remove('deepDarkMode', theme)
  document.body.classList.add(featureStates.deepDarkMode ? 'deepDarkMode' : theme)
}

function updateCompactMode () {
  document.body.classList.toggle('compact', compactMode)
  document.getElementById('toggleCompactMode').textContent = compactMode ? 'Expandir' : 'Compactar'
}

function updateActiveFeaturesCount () {
  const active = Object.values(featureStates).filter(Boolean).length

  document.getElementById('activeFeaturesCount').textContent = `${active} / ${Object.keys(broker.features).length} funciones activas`
}

/**
 * @param {{ type: string } & Record<string, any>} message
 */
function sendToBrokerTabs (message) {
  chrome.tabs.query({ url: getBrokerTabPatterns(broker) }, (tabs) => {
    tabs.forEach(tab => {
      // Falla si la extensión no está activa en esa pestaña; no afecta a las demás
      chrome.tabs.sendMessage(tab.id, message).catch(() => {})
    })
  })
}
