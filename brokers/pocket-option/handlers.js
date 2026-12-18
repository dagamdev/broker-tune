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

  const { themeOptions, closeButton } = selectors.profileMenu
  const themeOption = `${themeOptions}[data-pm-theme="${themeName}"]`

  if (document.querySelector(themeOption)) {
    document.querySelector(themeOption).click()
    return
  }

  const steps = ['profileMenu.menuButton', 'profileMenu.settingsButton', 'profileMenu.themeButton', 'profileMenu.themeOptions']

  for (const step of steps) {
    // Si falta un paso se detiene, para no pulsar nada fuera de lugar
    const element = await findChecked(step, { feature: 'deepDarkMode', attempts: 10 })
    if (!element) break

    if (step === 'profileMenu.themeOptions') document.querySelector(themeOption)?.click()
    else element.click()
  }

  document.querySelector(closeButton)?.click()
}
