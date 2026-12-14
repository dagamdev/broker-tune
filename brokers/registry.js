/**
 * @typedef {Object} Feature
 * @property {string} name
 * @property {string} description
 * @property {boolean} [inDevelopment]
 * @property {boolean} [requireClass] Si es true, la clase con el nombre de la función se añade al body.
 */

/**
 * Datos que se usan tanto en el popup como en la página (`config.js` de cada broker).
 * @typedef {Object} BrokerConfig
 * @property {string} id
 * @property {string} name
 * @property {string[]} hosts Dominios del broker, sin protocolo ni subdominio.
 * @property {string} defaultTheme
 * @property {Record<string, Feature>} features
 */

/**
 * Partes que solo se cargan en la página del broker. Todas son opcionales menos `selectors`.
 * @typedef {Object} BrokerContent
 * @property {Record<string, any>} selectors
 * @property {Record<string, (newState: boolean, oldState: boolean) => void | Promise<void>>} [handlers]
 * @property {(className: string) => string} [parseTheme] Obtiene el tema a partir de las clases de <html>.
 * @property {(asset: Element) => boolean} [isActiveAsset] Necesario para cambiar de activo con las flechas.
 * @property {(node: HTMLElement) => void} [onNodeAdded]
 * @property {(mutation: MutationRecord) => void} [onTextChanged]
 * @property {(ev: PointerEvent) => void | Promise<void>} [onClick]
 * @property {(ev: PointerEvent) => void} [onContextMenu]
 */

/** @typedef {BrokerConfig & BrokerContent} Broker */

/** @type {Record<string, Broker>} */
const BROKERS = {}

/**
 * @param {BrokerConfig} config
 */
function registerBroker (config) {
  BROKERS[config.id] = config
}

/**
 * Añade a un broker ya registrado las partes que solo se usan en la página.
 * @param {string} brokerId
 * @param {Partial<BrokerContent>} content
 */
function extendBroker (brokerId, content) {
  Object.assign(BROKERS[brokerId], content)
}

/**
 * @param {string} hostname
 * @returns {Broker | undefined}
 */
function getBrokerByHostname (hostname) {
  return Object.values(BROKERS).find(({ hosts }) => (
    hosts.some(host => hostname === host || hostname.endsWith(`.${host}`))
  ))
}

/**
 * Patrones de URL para buscar las pestañas abiertas de un broker.
 * @param {Broker} broker
 */
function getBrokerTabPatterns (broker) {
  return broker.hosts.map(host => `*://*.${host}/*`)
}
