'use strict'

// De momento el popup solo gestiona Quotex; más adelante detectará el broker de la pestaña abierta
const broker = BROKERS.quotex
const { features } = broker
const featureKeys = Object.keys(features)

/** @type {Record<string, boolean>} */
let featureStates = Object.fromEntries(featureKeys.map(key => [key, false]))

let theme = broker.defaultTheme, compactMode = false

document.addEventListener('DOMContentLoaded', () => {
  const { name, version } = chrome.runtime.getManifest()
  document.title = name
  document.getElementById('title').textContent = name
  document.getElementById('version').textContent = 'v' + version

  localStorageGet(null, (result) => {
    if (result.featureStates) featureStates = result.featureStates
    if (result.theme) theme = result.theme
    if (result.compactMode) compactMode = result.compactMode

    updatePopupTheme()
    updateCompactMode()
    updateActiveFeaturesCount()

    document.querySelector('.container').innerHTML = featureKeys.map(createFeature).join('')
    document.body.classList.remove('hiden')
  })
})

document.addEventListener('change', ({ target }) => {
  if (!(target instanceof HTMLInputElement) || !featureKeys.includes(target.id)) return

  const { id, checked } = target
  featureStates[id] = checked

  if (id === 'deepDarkMode') updatePopupTheme()
  updateActiveFeaturesCount()

  localStorageSet({ featureStates }, () => {
    sendToBrokerTabs({ type: 'UPDATE_FEATURE', featureName: id, newState: checked })
  })
})

document.addEventListener('click', ({ target }) => {
  if (target.id !== 'toggleCompactMode') return

  compactMode = !compactMode
  updateCompactMode()

  localStorageSet({ compactMode }, () => {
    sendToBrokerTabs({ type: 'UPDATE_COMPACTMODE', newState: compactMode })
  })
})

/**
 * @param {string} featureName
 */
function createFeature (featureName) {
  const { name, description, inDevelopment } = features[featureName]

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
  document.body.classList.remove('deepDarkMode', broker.defaultTheme, theme)
  document.body.classList.add(featureStates.deepDarkMode ? 'deepDarkMode' : theme)
}

function updateCompactMode () {
  document.body.classList.toggle('compact', compactMode)
  document.getElementById('toggleCompactMode').textContent = compactMode ? 'Expandir' : 'Compactar'
}

function updateActiveFeaturesCount () {
  const active = Object.values(featureStates).filter(Boolean).length

  document.getElementById('activeFeaturesCount').textContent = `${active} / ${featureKeys.length} funciones activas`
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
