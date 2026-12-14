function initialize () {
  chrome.runtime.sendMessage({ action: 'getData' }, (response) => {
    if (response.featureStates) featureStates = response.featureStates
    if (response.theme) theme = response.theme
    if (response.compactMode) compactMode = response.compactMode

    featureKeys.forEach(featureKey => {
      const state = featureStates[featureKey]
      toggleFeatureClass(featureKey, state)
      handlers[featureKey]?.(state, false)
    })

    loadedPage = true
  })
}

/**
 * Aplica los cambios hechos en el popup o en otra pestaña.
 */
function updateData () {
  chrome.runtime.sendMessage({ action: 'getData' }, (response) => {
    if (response.theme) theme = response.theme
    if (response.compactMode) compactMode = response.compactMode

    if (response.featureStates) {
      featureKeys.forEach(featureKey => {
        toggleFeature(featureKey, response.featureStates[featureKey])
      })
    }
  })

  updateBrokerTheme(document.documentElement.className)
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

  updatePanelFeature(featureName, newState)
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
