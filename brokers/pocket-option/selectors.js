extendBroker('pocket-option', {
  selectors: {
    // Recorrido hasta los temas: menú de usuario > Ajustes > Tema
    profileMenu: {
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
      options: '.time-frames-block .list-links li a',
      // El padre de la opción activa
      activeOption: 'li.active',
      // Temporalidad junto al botón. Solo existe con velas: con el gráfico de línea, el menú no tiene temporalidades
      timeframeLabel: '.items__link--chart-type .counter'
    },
    payoutChangeAlerts: {
      assetName: '.current-symbol',
      // El número, sin el símbolo %, es un texto que Pocket Option cambia sin rehacer el elemento
      payout: '.block--payout .value__val-start'
    },
    advancedContextMenu: {
      // Página de operar, donde el clic derecho abre el menú
      tradeRoom: '.page.traderoom',
      drawButton: '.items__link--drawings',
      drawMenu: '.drop-down-modal--drawings-list',
      drawItem: '.drawings-list .list-item',
      clearButton: '.drop-down-modal--drawings-list .remove-all'
    },
    chartInfo: {
      // Cada gráfico (puede haber varios a la vez) con sus datos
      scope: '.chart-item',
      // Contiene los lienzos del gráfico, que es lo que se captura
      chart: '.chart-container',
      assetIcons: '.pair-number-wrap .asset-icon-flag-wrapper',
      assetName: '.current-symbol',
      // Solo existe con velas; en el gráfico de línea no hay temporalidad
      timeframe: '.items__link--chart-type .counter',
      payout: '.block--payout .value__val-start',
      // Los que van sobre el gráfico traen todo en el texto; los de panel propio, nombre y parámetros aparte
      indicator: '.chart-indicator-info, .bottom-indicator-info',
      indicatorName: '.indicator-name',
      indicatorParams: '.indicator-settings'
    },
    tradeScreenshots: {
      // Avisos al abrir y al cerrar. Si cierran varias a la vez, el de cierre las junta y no trae activo
      openNotice: '.deals-noty--open-success',
      closeNotice: '[class*="deals-noty--close"]',
      noticeTitle: '.deals-noty__title',
      noticeAsset: '.deals-noty__symbol-title',
      noticeDirectionIcon: '.deals-noty__type-icon',
      noticeValue: '.deals-noty__value',
      // Una operación de la lista de abiertas o de cerradas (solo existe con el panel de operaciones abierto)
      deal: '.deals-list__item',
      closedDeal: '.deals-list__item-short',
      dealAsset: ':scope > div > a',
      dealDirectionUp: '.fa-arrow-up'
    }
  },
  // Lo que debe estar siempre en la página de operar. Si falta algo, el popup marca la función (core/health.js) y el
  // monitor avisa. Los menús y avisos no están siempre, así que se comprueban al usarlos.
  // La demo sin cuenta (try-demo) no tiene menú de usuario ni favoritos, así que ahí no se comprueba
  isCheckedPage: () => !location.pathname.includes('try-demo'),
  checks: {
    deepDarkMode: ['profileMenu.menuButton'],
    // La barra de favoritos, porque puede no tener ningún activo
    keyboardShortcuts: ['.assets-favorites-list__in'],
    timeframeHotkeys: ['timeframeHotkeys.menuButton'],
    advancedContextMenu: [
      'advancedContextMenu.tradeRoom', 'advancedContextMenu.drawButton', 'chartInfo.scope', 'chartInfo.chart',
      'chartInfo.assetName', 'chartInfo.payout'
    ],
    payoutChangeAlerts: ['payoutChangeAlerts.assetName', 'payoutChangeAlerts.payout'],
    tradeScreenshots: ['chartInfo.chart']
  }
})
