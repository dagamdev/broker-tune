/**
 * @typedef {Object} Feature
 * @property {'view' | 'look' | 'shortcuts' | 'trading'} group Las del grupo `view` se excluyen entre sí, de menos a más.
 * @property {string} name
 * @property {string} description
 * @property {string} [icon] Nombre en `ui/icons.js`. Las vistas no llevan icono.
 * @property {string} [keys] Teclas que se muestran junto al nombre.
 * @property {boolean} [includedInViews] Si es true, cualquier vista distinta de la normal ya hace lo mismo.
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
 * @property {Record<string, string[]>} [checks] Por función, los selectores que deben existir siempre en la página de
 * operar (ver `resolveSelector`). Los de menús y avisos no van aquí: se comprueban al usarlos.
 * @property {() => boolean} [isCheckedPage] Si en esta página se comprueban los `checks`. Por defecto, en todas las que
 * tienen gráfico.
 * @property {Record<string, (newState: boolean, oldState: boolean) => void | Promise<void>>} [handlers]
 * @property {(className: string) => string} [parseTheme] Obtiene el tema a partir de las clases de <html>.
 * @property {(asset: Element) => boolean} [isActiveAsset] Necesario para cambiar de activo con las flechas.
 * @property {(node: HTMLElement) => void} [onNodeAdded]
 * @property {(node: HTMLElement) => void} [onNodeRemoved]
 * @property {(mutation: MutationRecord) => void} [onTextChanged]
 * @property {ContextMenu} [contextMenu] Necesario para `advancedContextMenu` y `tradeScreenshots`.
 */

/**
 * Opciones del menú del clic derecho (`core/context-menu.js`).
 * @typedef {Object} ContextMenu
 * @property {(target: Element) => boolean} isTarget Si el clic derecho en ese elemento abre el menú.
 * @property {{ icon: string, name: string, id: string }[]} drawTools
 * @property {(id: string) => void | Promise<void>} selectDrawTool
 * @property {() => void | Promise<void>} [clearDrawings]
 * @property {() => void | Promise<void>} openSettings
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

/**
 * Convierte una entrada de `checks` en un selector CSS. Puede ser una ruta dentro de `selectors`
 * (`timeframeHotkeys.menuButton`) o, si empieza por `.`, `#` o `[`, un selector escrito tal cual.
 * @param {Record<string, any>} selectors
 * @param {string} path
 * @returns {string | undefined}
 */
function resolveSelector (selectors, path) {
  if (/^[.#[]/.test(path)) return path

  const value = path.split('.').reduce((node, key) => node?.[key], selectors)
  return typeof value === 'string' ? value : undefined
}
