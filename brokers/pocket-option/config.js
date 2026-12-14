registerBroker({
  id: 'pocket-option',
  name: 'Pocket Option',
  hosts: ['pocketoption.com'],
  // Temas posibles: 'light' y 'dark-blue'
  defaultTheme: 'dark-blue',
  features: {
    cleanInterface: {
      name: '🧹 Modo interfaz limpia',
      description: 'Oculta algunos paneles y elementos del broker para dejar el gráfico más limpio.',
      requireClass: true
    },
    keyboardShortcuts: {
      name: '⌨️ Atajos de teclado para activos',
      description: 'Permite cambiar entre los activos abiertos usando atajos de teclado. Usa <b>Ctrl + 1</b> para ir al primer activo y <b>Ctrl + 2</b> para el segundo etc.'
    },
    superCleanMode: {
      name: '🧪 Modo super limpio (Backtesting)',
      description: 'Oculta casi todos los paneles del broker dejando solo el gráfico y los activos abiertos. Ideal para análisis o backtesting visual.',
      requireClass: true
    },
    deepDarkMode: {
      name: '🌙 Modo oscuro profundo',
      description: 'Aplica un tema aún más oscuro al broker para reducir el brillo y mejorar la concentración durante el trading.',
      requireClass: true
    },
    hideMarketSentiment: {
      name: '📉 Ocultar sentimiento del mercado',
      description: 'Oculta la barra vertical que muestra el porcentaje de traders en cada dirección.',
      requireClass: true
    },
    timeframeHotkeys: {
      name: '⏳ Atajos para temporalidades',
      description: 'Permite cambiar la temporalidad del gráfico usando atajos de teclado. Usa <b>Alt + 1</b> para ir a 5s <b>Alt + 2</b> para 10s, etc.'
    }
  }
})
