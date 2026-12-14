extendBroker('pocket-option', {
  selectors: {
    // Recorrido hasta los temas: menú de usuario > Ajustes > Tema
    deepDarkMode: {
      menuButton: '.js-pm-open',
      settingsButton: '#profile_menu button[data-pm-screen="settings"]',
      themeButton: '#profile_menu button[data-pm-screen="settings:theme"]',
      themeOptions: '#profile_menu .js-pm-theme',
      closeButton: '#profile_menu .js-pm-close'
    },
    keyboardShortcuts: {
      openAssets: '.assets-favorites-list__in .assets-favorites-item'
    },
    timeframeHotkeys: {
      menuButton: '.items__link.items__link--chart-type',
      options: '.time-frames-block .list-links li a'
    }
  }
})
