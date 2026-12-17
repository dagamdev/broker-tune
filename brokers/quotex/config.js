registerBroker({
  id: 'quotex',
  name: 'Quotex',
  // Quotex se mudó de qxbroker.com a quotex.com; el antiguo redirige al nuevo.
  hosts: ['quotex.com', 'qxbroker.com'],
  // Temas posibles: 'light', 'dark' y 'black'
  defaultTheme: 'black',
  features: {
    cleanInterface: {
      group: 'view',
      name: 'Limpia',
      description: 'Oculta la barra lateral y el sentimiento del mercado. Puedes seguir operando.',
      requireClass: true
    },
    superCleanMode: {
      group: 'view',
      name: 'Solo gráfico',
      description: 'Deja solo el gráfico y los activos abiertos. Ideal para análisis o backtesting.',
      requireClass: true
    },
    deepDarkMode: {
      group: 'look',
      name: 'Oscuro profundo',
      icon: 'moon',
      description: 'Un tema más oscuro que el del broker, para descansar la vista.',
      requireClass: true
    },
    hideMarketSentiment: {
      group: 'look',
      name: 'Ocultar sentimiento',
      icon: 'sentiment',
      description: 'Oculta la barra con el porcentaje de traders en cada dirección.',
      includedInViews: true,
      requireClass: true
    },
    keyboardShortcuts: {
      group: 'shortcuts',
      name: 'Cambiar de activo',
      icon: 'swap',
      keys: 'Ctrl  1–9  ← →',
      description: 'Ctrl + número abre ese activo. Ctrl + flechas pasa al anterior o al siguiente.'
    },
    timeframeHotkeys: {
      group: 'shortcuts',
      name: 'Cambiar temporalidad',
      icon: 'clock',
      keys: 'Alt  1–9  ← →',
      description: 'Alt + 1 pone 5 segundos, Alt + 2 pone 10 segundos, y así sucesivamente. Alt + flechas pasa a la anterior o a la siguiente.'
    },
    advancedContextMenu: {
      group: 'shortcuts',
      name: 'Menú de clic derecho',
      icon: 'pointer',
      description: 'El clic derecho en el gráfico abre herramientas de dibujo y los ajustes de Quotex.'
    },
    expirationByCandle: {
      group: 'trading',
      name: 'Expirar al cierre de vela',
      icon: 'hourglass',
      description: 'La operación termina cuando cierra la vela de 1 minuto.'
    },
    blockLast30sOfCandle: {
      group: 'trading',
      name: 'Bloquear últimos 30 s',
      icon: 'lock',
      description: 'Desactiva comprar y vender en los últimos 30 segundos de la vela de 1 minuto, para no operar en la siguiente.'
    },
    payoutChangeAlerts: {
      group: 'trading',
      name: 'Avisar cambio de payout',
      icon: 'percent',
      description: 'Te avisa cuando sube o baja el porcentaje de pago del activo abierto.'
    },
    priceNotificationNavigation: {
      group: 'trading',
      name: 'Abrir activo desde avisos',
      icon: 'bell',
      description: 'Haz clic en una notificación de precio para abrir su activo.',
      requireClass: true
    },
    tradeScreenshots: {
      group: 'trading',
      name: 'Capturas de operaciones',
      icon: 'camera',
      description: 'Guarda una imagen del gráfico al cerrar cada operación. Cópiala desde el clic derecho para compartirla. Se borran al recargar la página.'
    }
  }
})
