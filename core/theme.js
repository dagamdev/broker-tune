/**
 * Guarda el tema del broker para recuperarlo al desactivar el modo oscuro profundo.
 * @param {string} className Clases de <html>
 */
function updateBrokerTheme (className) {
  if (!loadedPage || featureStates.deepDarkMode) return

  theme = activeBroker.parseTheme ? activeBroker.parseTheme(className) : className
  chrome.runtime.sendMessage({ action: 'updateTheme', theme })
}

/**
 * Impide cambiar el tema del broker mientras el modo oscuro profundo está activo.
 */
function lockBrokerThemes () {
  document.querySelectorAll(selectors.deepDarkMode.themeOptions).forEach((element, i) => {
    if (i === 2) return
    element.addEventListener('click', e => {
      if (featureStates.deepDarkMode) e.preventDefault()
    })
    element.title = `Desactiva la función "${features.deepDarkMode.name}" para poder cambiar entré los temas del Broker`
  })
}
