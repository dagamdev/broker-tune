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
      options: '.kCc27.e1H9g .Dy2a9'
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
      drawItem: '.zWTva li.djZO1'
    }
  }
})
