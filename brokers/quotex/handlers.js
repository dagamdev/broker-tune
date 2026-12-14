// Se ejecutan al activar o desactivar cada función, y también al cargar la página.
extendBroker('quotex', {
  handlers: {
    async expirationByCandle (newState) {
      if (!newState) return

      const { input, modeButton } = selectors.expirationByCandle
      const button = await findElement(modeButton)
      const usesClosingTime = /^\d+:\d+$/.test(document.querySelector(input)?.value)

      // El botón alterna entre los dos modos: si ya está en hora de cierre, pulsarlo lo quitaría
      if (!usesClosingTime) button?.click()
    },

    async deepDarkMode (newState, oldState) {
      // Posición de cada tema en los ajustes de Quotex
      const themePositions = { light: 0, dark: 1, black: 2 }

      if (newState) {
        const wasMenuOpen = await selectQuotexTheme(themePositions.black)
        if (wasMenuOpen) lockQuotexThemes()
      } else if (newState === false && oldState) {
        const position = themePositions[theme] ?? themePositions.black
        if (position !== themePositions.black) await selectQuotexTheme(position)
      }
    },

    blockLast30sOfCandle (newState, oldState) {
      if (newState || newState === oldState) return

      document.querySelectorAll(selectors.blockLast30sOfCandle.tradeButton).forEach(button => {
        button.disabled = false
      })
    },

    payoutChangeAlerts (newState) {
      if (newState) {
        createNotificationsContainer()
        readActivePayout(document)
      } else {
        removeNotificationsContainer()
      }
    },

    advancedContextMenu (newState) {
      if (newState) {
        createContextMenu()
      } else {
        // TODO(fase 6): debería quitar el menú y no las notificaciones. Se mantiene como en la 2.10.13.
        removeNotificationsContainer()
      }
    }
  }
})

/**
 * Elige un tema en los ajustes de Quotex. Si están cerrados, los abre y los vuelve a cerrar.
 * @param {number} position
 * @returns {Promise<boolean>} Si los ajustes ya estaban abiertos
 */
async function selectQuotexTheme (position) {
  const { themeOptions } = selectors.deepDarkMode

  if (await findAndClick(themeOptions, 1, position)) return true

  const button = await toggleQuotexSettings()
  await findAndClick(themeOptions, undefined, position)
  button?.click()

  return false
}

/**
 * Abre o cierra el panel de ajustes de Quotex.
 * @param {number} [attempts]
 */
function toggleQuotexSettings (attempts) {
  return findAndClick(selectors.sidebarButtons, attempts, 2)
}

/**
 * Impide cambiar de tema en Quotex mientras el modo oscuro profundo está activo.
 */
function lockQuotexThemes () {
  document.querySelectorAll(selectors.deepDarkMode.themeOptions).forEach((element, i) => {
    if (i === 2) return
    element.addEventListener('click', e => {
      if (featureStates.deepDarkMode) e.preventDefault()
    })
    element.title = `Desactiva la función "${features.deepDarkMode.name}" para poder cambiar entre los temas del broker`
  })
}
