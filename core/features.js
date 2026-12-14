async function initialize () {
  const settings = await loadSettings(activeBroker.id)

  featureStates = getKnownFeatureStates(settings)
  if (settings.theme) theme = settings.theme

  featureKeys.forEach(featureKey => {
    const state = featureStates[featureKey]
    toggleFeatureClass(featureKey, state)
    handlers[featureKey]?.(state, false)
  })

  loadedPage = true
  updateBrokerTheme(document.documentElement.className)
}

/**
 * Aplica los cambios hechos en el popup o en otra pestaña.
 */
async function syncSettings () {
  updateBrokerTheme(document.documentElement.className)

  const settings = await loadSettings(activeBroker.id)
  const newStates = getKnownFeatureStates(settings)

  if (settings.theme) theme = settings.theme

  featureKeys.forEach(featureKey => toggleFeature(featureKey, newStates[featureKey]))
}

/**
 * Estado de todas las funciones del broker, también de las que aún no se habían guardado.
 * @param {BrokerSettings} settings
 */
function getKnownFeatureStates (settings) {
  return Object.fromEntries(featureKeys.map(key => [key, Boolean(settings.featureStates[key])]))
}

/**
 * @param {Record<string, boolean>} changes
 */
function toggleFeatures (changes) {
  Object.entries(changes).forEach(([featureName, newState]) => toggleFeature(featureName, newState))
}

/**
 * @param {string} featureName
 * @param {boolean} newState
 */
function toggleFeature (featureName, newState) {
  const oldState = featureStates[featureName]
  if (oldState === newState) return

  toggleFeatureClass(featureName, newState, oldState)
  featureStates[featureName] = newState
  handlers[featureName]?.(newState, oldState)

  renderPanel()
}

/**
 * @param {string} featureName
 * @param {boolean} newState
 * @param {boolean} oldState
 */
function toggleFeatureClass (featureName, newState, oldState = false) {
  if (newState === oldState || !features[featureName].requireClass) return

  document.body.classList.toggle(featureName, Boolean(newState))
}
