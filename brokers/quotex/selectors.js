// Las clases de Quotex cambian cuando actualizan su web. Si algo deja de funcionar, empezar por aquí y por styles.css.
extendBroker('quotex', {
  selectors: {
    // Pantalla completa, volver, ajustes y sonido, en ese orden
    sidebarButtons: '.app__sidebar .rR_7n',
    expirationByCandle: {
      input: '.F7y_9 input',
      // Alterna entre duración (00:01:00) y hora de cierre (17:40)
      modeButton: '.F7y_9 .oKKPh'
    },
    deepDarkMode: {
      themeOptions: '.Vd53z .Zxbe5'
    },
    keyboardShortcuts: {
      openAssets: '.dJ15T.vXMlv .ZyIJD'
    },
    timeframeHotkeys: {
      menuButton: '.NDbAT .HgaSf',
      options: '.kCc27.e1H9g .Dy2a9',
      // La opción activa tiene esta clase (el botón del menú abierto también)
      activeOption: '.x666S'
    },
    priceNotificationNavigation: {
      notification: '.JXrnX',
      assetName: '.mAVms',
      closeButton: '.XwI4U',
      openAsset: '.ZyIJD'
    },
    blockLast30sOfCandle: {
      tradeButton: '#trade-button button',
      timer: '.jHgax'
    },
    payoutChangeAlerts: {
      activeAssetName: '.lGE3t .paPcy',
      activeAssetPayout: '.lGE3t .eB25d',
      assetName: '.paPcy',
      payout: '.eB25d'
    },
    advancedContextMenu: {
      drawButton: '.NDbAT .NNEiz',
      drawItem: '.zWTva li.djZO1',
      // "Delete all", al final del panel de dibujos
      clearButton: '.NGn4m button'
    },
    chartInfo: {
      // Contiene los lienzos del gráfico, que es lo que se captura
      chart: '.chart-container',
      // Banderas en SVG del activo abierto, en el panel de operar
      assetIcons: '.lGE3t .I7RYG',
      assetName: '.lGE3t .paPcy',
      payout: '.lGE3t .eB25d',
      timeframe: '.NDbAT .HgaSf',
      // Los dibujos usan otra fila (.BGMCh), así que no se confunden
      indicator: '.udezf .FU1Jc',
      indicatorName: '.jVVxh',
      indicatorParams: '.pELNd'
    },
    tradeScreenshots: {
      // Aviso de operación cerrada: activo y pago
      closeNotice: '.UxUew',
      noticeAsset: '.ujQXb',
      noticePayout: '.GIbOO',
      // Operación de la lista de cerradas. La celda del importe incluye el icono de dirección y el pago.
      closedDeal: '.Woibv',
      dealAsset: '.RxOUE',
      dealAmount: '.Fqtla',
      dealPayout: '.lCITV',
      dealDirectionUp: '.icon-arrow-up-circle'
    }
  },
  // Lo que debe estar siempre en la página de operar. Si falta algo, el popup marca la función (core/health.js) y el
  // monitor avisa. Los menús y avisos no están siempre, así que se comprueban al usarlos.
  checks: {
    deepDarkMode: ['sidebarButtons'],
    keyboardShortcuts: ['keyboardShortcuts.openAssets'],
    timeframeHotkeys: ['timeframeHotkeys.menuButton'],
    advancedContextMenu: ['advancedContextMenu.drawButton', 'chartInfo.chart', 'chartInfo.assetName', 'chartInfo.payout'],
    expirationByCandle: ['expirationByCandle.input', 'expirationByCandle.modeButton'],
    blockLast30sOfCandle: ['blockLast30sOfCandle.tradeButton', 'blockLast30sOfCandle.timer'],
    payoutChangeAlerts: ['payoutChangeAlerts.activeAssetName', 'payoutChangeAlerts.activeAssetPayout'],
    priceNotificationNavigation: ['priceNotificationNavigation.openAsset'],
    tradeScreenshots: ['chartInfo.chart']
  }
})
