extendBroker('pocket-option', {
  // <html> tiene también otras clases parecidas, como pocket-pass-theme-blue
  parseTheme (className) {
    return className.match(/(?:^|\s)theme-(\S+)/)?.[1] ?? activeBroker.defaultTheme
  },

  isActiveAsset (asset) {
    return asset.classList.contains('assets-favorites-item--active')
  },

  // Se ejecutan al activar o desactivar cada función, y también al cargar la página.
  handlers: {
    // El modo oscuro profundo se apoya en el tema oscuro de Pocket Option
    async deepDarkMode (newState, oldState) {
      if (newState) await selectPocketTheme('dark-blue')
      else if (oldState) await selectPocketTheme(theme)
    },

    payoutChangeAlerts (newState) {
      if (newState) lastPayout = readPocketPayout()
      else removeNotificationsContainer()
    }
  }
})

/**
 * Elige un tema en los ajustes de Pocket Option. Si están cerrados, los abre y los vuelve a cerrar.
 * @param {string} themeName
 */
async function selectPocketTheme (themeName) {
  if (activeBroker.parseTheme(document.documentElement.className) === themeName) return

  const { menuButton, settingsButton, themeButton, themeOptions, closeButton } = selectors.profileMenu
  const themeOption = `${themeOptions}[data-pm-theme="${themeName}"]`

  if (document.querySelector(themeOption)) {
    document.querySelector(themeOption).click()
    return
  }

  for (const button of [menuButton, settingsButton, themeButton, themeOption]) {
    // Si falta un paso se detiene, para no pulsar nada fuera de lugar
    if (!await findAndClick(button, 10)) break
  }

  document.querySelector(closeButton)?.click()
}
