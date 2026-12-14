/**
 * Guarda el tema del broker para recuperarlo al desactivar el modo oscuro profundo.
 * @param {string} className Clases de <html>
 */
function updateBrokerTheme (className) {
  if (!loadedPage || featureStates.deepDarkMode) return

  const newTheme = activeBroker.parseTheme ? activeBroker.parseTheme(className) : className
  if (newTheme === theme) return

  theme = newTheme
  saveSettings(activeBroker.id, { theme })
}

/**
 * Tema de la interfaz de la extensión dentro de la página.
 */
function getUiTheme () {
  return theme === 'light' && !featureStates.deepDarkMode ? 'light' : 'dark'
}
