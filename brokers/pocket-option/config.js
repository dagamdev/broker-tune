registerBroker({
  id: 'pocket-option',
  name: 'Pocket Option',
  hosts: ['pocketoption.com'],
  // Temas posibles: 'light' y 'dark-blue'
  defaultTheme: 'dark-blue',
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
      keys: 'Ctrl  1–9',
      description: 'Ctrl + número abre ese activo de la barra superior.'
    },
    timeframeHotkeys: {
      group: 'shortcuts',
      name: 'Cambiar temporalidad',
      icon: 'clock',
      keys: 'Alt  1–9',
      description: 'Alt + 1 pone 5 segundos, Alt + 2 pone 10 segundos, y así sucesivamente.'
    },
    advancedContextMenu: {
      group: 'shortcuts',
      name: 'Menú de clic derecho',
      icon: 'pointer',
      description: 'El clic derecho en el gráfico abre herramientas de dibujo y los ajustes de Pocket Option.'
    },
    tradeScreenshots: {
      group: 'trading',
      name: 'Capturas de operaciones',
      icon: 'camera',
      description: 'Guarda una imagen del gráfico al cerrar cada operación. Cópiala desde el clic derecho para compartirla. Se borran al recargar la página.'
    }
  }
})
