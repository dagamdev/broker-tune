// Hasta la 2.10.13 solo existía Quotex y sus ajustes se guardaban sin prefijo. Se siguen leyendo si aún no hay nuevos,
// y no se borran por si hay que volver a esa versión.
const LEGACY_BROKER_ID = 'quotex'

/**
 * @typedef {Object} BrokerSettings
 * @property {Record<string, boolean>} featureStates
 * @property {string} [theme]
 * @property {boolean} compactMode Común a todos los brokers
 */

/**
 * Cada ajuste tiene su propia clave para que dos pestañas puedan guardar a la vez sin pisarse.
 * @param {string} brokerId
 */
function getStorageKeys (brokerId) {
  return {
    featureStates: `${brokerId}.featureStates`,
    theme: `${brokerId}.theme`,
    compactMode: 'compactMode'
  }
}

/**
 * @param {string} brokerId
 * @returns {Promise<BrokerSettings>}
 */
async function loadSettings (brokerId) {
  const keys = getStorageKeys(brokerId)
  const data = await chrome.storage.local.get([...Object.values(keys), 'featureStates', 'theme'])
  const legacy = brokerId === LEGACY_BROKER_ID ? data : {}

  return {
    featureStates: data[keys.featureStates] ?? legacy.featureStates ?? {},
    theme: data[keys.theme] ?? legacy.theme,
    compactMode: Boolean(data.compactMode)
  }
}

/**
 * Guarda solo los ajustes indicados.
 * @param {string} brokerId
 * @param {Partial<BrokerSettings>} settings
 */
async function saveSettings (brokerId, settings) {
  const keys = getStorageKeys(brokerId)
  const entries = Object.entries(settings).map(([name, value]) => [keys[name], value])

  await chrome.storage.local.set(Object.fromEntries(entries))
}
