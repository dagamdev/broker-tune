/**
 * Estado compartido por todos los archivos de la página. El broker se elige una sola vez, según el dominio.
 */
const activeBroker = getBrokerByHostname(location.hostname)

const { features, selectors, handlers = {} } = activeBroker

const featureKeys = Object.keys(features)

/** @type {Record<string, boolean>} */
let featureStates = Object.fromEntries(featureKeys.map(key => [key, false]))

let theme = activeBroker.defaultTheme, loadedPage = false, compactMode = false
