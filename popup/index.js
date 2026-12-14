'use strict'

const LAST_BROKER_KEY = 'popup.lastBroker'
const SHOW_RENAME_KEY = 'popup.showRename'

const RENAME_NEWS = [
  ['Funciona en quotex.com', 'El nuevo dominio de Quotex.'],
  ['También en Pocket Option', 'Elige el broker arriba del popup.'],
  ['Todo más ordenado', 'Las funciones, agrupadas y a la vista.']
]

const settingsView = document.getElementById('settings')
const renameView = document.getElementById('rename')
const brokerSegment = document.getElementById('brokers')

init()

async function init () {
  document.getElementById('version').textContent = `v${chrome.runtime.getManifest().version}`
  brokerSegment.innerHTML = createSegment('Broker', Object.values(BROKERS), 'broker')
  brokerSegment.addEventListener('click', ({ target }) => {
    const { broker } = target.dataset
    if (!broker) return

    showBroker(BROKERS[broker])
    chrome.storage.local.set({ [LAST_BROKER_KEY]: broker })
  })
  attachTooltip(document.body)

  const [broker, { [SHOW_RENAME_KEY]: showRename }] = await Promise.all([
    getInitialBroker(),
    chrome.storage.local.get(SHOW_RENAME_KEY)
  ])

  await showBroker(broker)

  if (showRename) showRenameNotice()
  else settingsView.hidden = false
}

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
 * @param {Broker} broker
 */
async function showBroker (broker) {
  const settings = await loadSettings(broker.id)
  const theme = settings.theme ?? broker.defaultTheme
  let featureStates = settings.featureStates

  const render = () => {
    controls.render(featureStates)
    document.body.dataset.theme = theme === 'light' && !featureStates.deepDarkMode ? 'light' : 'dark'
  }

  const controls = createControls(broker, async (changes) => {
    featureStates = { ...featureStates, ...changes }
    render()

    await saveSettings(broker.id, { featureStates })
    sendToBrokerTabs(broker, { type: 'UPDATE_FEATURES', changes })
  })

  render()
  document.getElementById('controls').replaceChildren(controls.element)
  brokerSegment.querySelectorAll('[data-broker]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.broker === broker.id)
  })
}

/**
 * Aviso del cambio de nombre para quien venía de Quotex tools. Sale hasta que se cierra con el botón.
 */
function showRenameNotice () {
  renameView.querySelector('ul').innerHTML = RENAME_NEWS.map(([title, description]) => (
    `<li>${createIcon('check')}<div><strong>${title}</strong><small>${description}</small></div></li>`
  )).join('')
  renameView.hidden = false

  document.getElementById('closeRename').addEventListener('click', () => {
    chrome.storage.local.remove(SHOW_RENAME_KEY)
    renameView.hidden = true
    settingsView.hidden = false
  })
}

/**
 * @param {Broker} broker
 * @param {{ type: string } & Record<string, any>} message
 */
async function sendToBrokerTabs (broker, message) {
  const tabs = await chrome.tabs.query({ url: getBrokerTabPatterns(broker) })

  tabs.forEach(tab => {
    // Falla si la extensión no está activa en esa pestaña; no afecta a las demás
    chrome.tabs.sendMessage(tab.id, message).catch(() => {})
  })
}
