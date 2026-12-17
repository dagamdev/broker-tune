/**
 * Novedades de cada versión, de la más nueva a la más antigua. Las usan la página de novedades, el aviso del popup y
 * `background.js`, que marca el icono al actualizar.
 *
 * Solo las versiones que aparecen aquí avisan al usuario: las que solo arreglan algo no se añaden. La primera entrada
 * debe coincidir con `version` de `manifest.json` para que avise.
 *
 * @typedef {Object} Release
 * @property {string} version
 * @property {string} date AAAA-MM-DD
 * @property {{ icon: string, title: string, description: string, brokers?: string[] }[]} items
 * `icon` es un nombre de `ui/icons.js`. Sin `brokers`, vale para todos.
 */

// Versión cuyas novedades el usuario aún no ha visto. La pone background.js al actualizar.
const UNSEEN_NEWS_KEY = 'news.unseenVersion'

/** @type {Release[]} */
const RELEASES = [
  {
    version: '3.1.0',
    date: '2026-12-17',
    items: [
      {
        icon: 'camera',
        title: 'Copiar gráfico',
        description: 'Clic derecho en el gráfico para copiarlo como imagen, con sus indicadores, el activo y la temporalidad, y sin nada de lo que el broker pone encima.'
      },
      {
        icon: 'camera',
        title: 'Capturas de operaciones',
        description: 'Al cerrar cada operación se guarda una imagen del gráfico con el activo, la dirección y el resultado. Cópiala desde el clic derecho para compartirla.'
      },
      {
        icon: 'pointer',
        title: 'Menú de clic derecho',
        description: 'Herramientas de dibujo, borrar dibujos y los ajustes del broker, en cualquier parte de la página de operar.',
        brokers: ['Pocket Option']
      },
      {
        icon: 'percent',
        title: 'Avisar cambio de payout',
        description: 'Te avisa cuando sube o baja el porcentaje de pago del activo abierto.',
        brokers: ['Pocket Option']
      },
      {
        icon: 'clock',
        title: 'Alt + flechas',
        description: 'Pasa a la temporalidad anterior o a la siguiente.'
      },
      {
        icon: 'swap',
        title: 'Ctrl + flechas',
        description: 'Pasa al activo anterior o al siguiente de la barra de favoritos.',
        brokers: ['Pocket Option']
      },
      {
        icon: 'eraser',
        title: 'Borrar todos los dibujos',
        description: 'Nueva opción del menú de clic derecho.',
        brokers: ['Quotex']
      }
    ]
  },
  {
    version: '3.0.0',
    date: '2026-12-14',
    items: [
      {
        icon: 'check',
        title: 'Quotex tools ahora es BrokerTune',
        description: 'La misma extensión con otro nombre, y tus ajustes como los dejaste.'
      },
      {
        icon: 'swap',
        title: 'También en Pocket Option',
        description: 'Vistas limpias, oscuro profundo, ocultar sentimiento y atajos. Elige el broker arriba del popup.'
      },
      {
        icon: 'check',
        title: 'Funciona en quotex.com',
        description: 'El nuevo dominio de Quotex.',
        brokers: ['Quotex']
      }
    ]
  }
]

/**
 * Novedades de la versión instalada, si las tiene.
 */
function getCurrentRelease () {
  const { version } = chrome.runtime.getManifest()
  return RELEASES.find(release => release.version === version)
}

/**
 * Quita el aviso del popup y el punto del icono.
 */
async function markNewsAsSeen () {
  await chrome.storage.local.remove(UNSEEN_NEWS_KEY)

  // Las rutas del manifest son relativas a la raíz de la extensión, pero desde una página se resolverían desde su
  // carpeta: por eso van como URL completas
  const icons = Object.entries(chrome.runtime.getManifest().icons)
    .map(([size, path]) => [size, chrome.runtime.getURL(path)])

  await chrome.action.setIcon({ path: Object.fromEntries(icons) }).catch(error => {
    console.warn('BrokerTune: no se pudo quitar la marca del icono', error)
  })
}
