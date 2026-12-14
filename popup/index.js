'use strict'

const LAST_BROKER_KEY = 'popup.lastBroker'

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

  await showBroker(await getInitialBroker())
  document.body.classList.remove('hiden')
})

/**
 * Broker de la pestaña abierta o, si no es la de ninguno, el último que se usó en el popup.
 */
async function getInitialBroker () {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  // Sin el permiso tabs, la URL solo está disponible en las páginas de los brokers
  const tabBroker = tab?.url && getBrokerByHostname(new URL(tab.url).hostname)
  if (tabBroker) return tabBroker

  const { [LAST_BROKER_KEY]: lastBrokerId } = await chrome.storage.local.get(LAST_BROKER_KEY)

  return BROKERS[lastBrokerId] ?? BROKERS.quotex
}

/**
 * @param {Broker} newBroker
 */
async function showBroker (newBroker) {
  const settings = await loadSettings(newBroker.id)
  const oldTheme = theme

  broker = newBroker
  featureStates = Object.fromEntries(Object.keys(broker.features).map(key => [key, Boolean(settings.featureStates[key])]))
  theme = settings.theme ?? broker.defaultTheme
  compactMode = settings.compactMode

  if (oldTheme) document.body.classList.remove(oldTheme)
  updatePopupTheme()
  updateCompactMode()
  updateActiveFeaturesCount()

  document.querySelector('.broker-tabs').innerHTML = Object.values(BROKERS).map(createBrokerTab).join('')
  document.querySelector('.container').innerHTML = Object.keys(broker.features).map(createFeature).join('')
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
  const { brokerId } = target.dataset

  if (brokerId && brokerId !== broker.id) {
    showBroker(BROKERS[brokerId])
    chrome.storage.local.set({ [LAST_BROKER_KEY]: brokerId })
  }

  if (target.id !== 'toggleCompactMode') return

  compactMode = !compactMode
  updateCompactMode()

  saveSettings(broker.id, { compactMode }).then(() => {
    sendToBrokerTabs({ type: 'UPDATE_COMPACTMODE', newState: compactMode })
  })
})

/**
 * @param {Broker} tabBroker
 */
function createBrokerTab ({ id, name }) {
  return `<button class="broker-tab" data-broker-id="${id}" aria-pressed="${id === broker.id}">${name}</button>`
}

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
