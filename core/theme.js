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
