// Hasta la 2.10.13 solo existía Quotex y sus ajustes se guardaban sin prefijo. Se siguen leyendo si aún no hay nuevos,
// y no se borran por si hay que volver a esa versión.
const LEGACY_BROKER_ID = 'quotex'

/**
 * @typedef {Object} BrokerSettings
 * @property {Record<string, boolean>} featureStates
 * @property {string} [theme]
 */

/**
 * Cada ajuste tiene su propia clave para que dos pestañas puedan guardar a la vez sin pisarse.
 * @param {string} brokerId
 */
function getStorageKeys (brokerId) {
  return {
    featureStates: `${brokerId}.featureStates`,
    theme: `${brokerId}.theme`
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
    theme: data[keys.theme] ?? legacy.theme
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

/**
 * Selectores que no se encontraron en la página, por función. Se guardan con la versión de la extensión: al actualizar
 * se descartan, porque la nueva versión puede traer el arreglo.
 * @typedef {Object} SelectorHealth
 * @property {string} version
 * @property {Record<string, string[]>} issues Rutas de `selectors` (o selectores) que faltan, por función.
 */

/**
 * @param {string} brokerId
 */
function getHealthKey (brokerId) {
  return `${brokerId}.health`
}

/**
 * Funciones del broker con algún selector que falta, según la última comprobación de esta versión.
 * @param {string} brokerId
 * @returns {Promise<Record<string, string[]>>}
 */
async function loadSelectorIssues (brokerId) {
  const key = getHealthKey(brokerId)
  const { [key]: health } = await chrome.storage.local.get(key)

  return health?.version === chrome.runtime.getManifest().version ? health.issues : {}
}
