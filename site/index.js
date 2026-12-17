'use strict'

// Ficha de la extensión en la Chrome Web Store
const STORE_URL = 'https://chromewebstore.google.com/detail/jophffdeefecjngkabpjenckgjkjohdd'

// Textos más largos que los del popup, pensados para quien aún no la tiene. Si una función no está aquí, se usa la
// descripción de su `config.js`.
const FEATURE_TEXTS = {
  cleanInterface: 'Oculta la barra lateral y el sentimiento del mercado para dejar más espacio al gráfico. Puedes seguir operando.',
  superCleanMode: 'Deja solo el gráfico y los activos abiertos. Ideal para analizar o hacer backtesting visual.',
  deepDarkMode: 'Un tema más oscuro que el del broker, para descansar la vista. Vuelve al tuyo al desactivarlo.',
  keyboardShortcuts: 'Ctrl + número abre ese activo de la lista. Ctrl + flechas pasa al anterior o al siguiente.',
  timeframeHotkeys: 'Alt + 1 pone 5 segundos, Alt + 2 pone 10 segundos, y así hasta 10 minutos. Alt + flechas pasa a la anterior o a la siguiente.',
  advancedContextMenu: 'Clic derecho para copiar el gráfico como imagen, usar las herramientas de dibujo, borrar todos los dibujos y abrir los ajustes del broker.',
  expirationByCandle: 'Pone la expiración en hora de cierre para que la operación termine con la vela de 1 minuto.',
  tradeScreenshots: 'Guarda una imagen del gráfico al cerrar cada operación, con el activo, la dirección y el resultado, lista para copiar y compartir.'
}

// Funciones que no se activan desde el popup, pero que conviene contar
const EXTRA_FEATURES = [
  {
    id: 'fullscreenPanel',
    name: 'Panel en pantalla completa',
    icon: 'sliders',
    description: 'En pantalla completa aparece un botón que abre los mismos controles del popup.'
  }
]

const lightQuery = window.matchMedia('(prefers-color-scheme: light)')
const applyTheme = () => {
  document.body.dataset.theme = lightQuery.matches ? 'light' : 'dark'
}

applyTheme()
lightQuery.addEventListener('change', applyTheme)

document.querySelectorAll('[data-store-link]').forEach(link => {
  link.href = STORE_URL
})

detectBrowser().then(showInstallOption)

document.querySelectorAll('[data-icon]').forEach(element => {
  element.outerHTML = createIcon(element.dataset.icon)
})

renderDemo()
renderFeatures()
renderReleases()
showVersion()

/**
 * @typedef {Object} BrowserInfo
 * @property {'chrome' | 'brave' | 'edge' | 'opera' | 'chromium' | 'mobile' | 'other'} id `chromium` es uno basado en
 * Chromium que no se reconoce (Vivaldi, Arc…): puede instalarla, pero no se sabe su nombre.
 * @property {string} [name]
 */

/**
 * Identifica el navegador para adaptar el botón de instalar. Por defecto lee el del usuario; se le puede pasar otro
 * `navigator` para probarlo.
 * @param {Navigator} [nav]
 * @returns {Promise<BrowserInfo>}
 */
async function detectBrowser (nav = navigator) {
  const userAgent = nav.userAgent
  const brands = (nav.userAgentData?.brands ?? []).map(({ brand }) => brand)

  // En móvil ningún navegador instala extensiones de la Chrome Web Store
  if (nav.userAgentData?.mobile ?? /Android|iPhone|iPad|Mobile/.test(userAgent)) return { id: 'mobile' }

  // Brave se presenta como Chrome; solo lo delata su propia API
  if (await nav.brave?.isBrave?.().catch(() => false)) return { id: 'brave', name: 'Brave' }
  if (brands.includes('Microsoft Edge') || /Edg\//.test(userAgent)) return { id: 'edge', name: 'Edge' }
  if (brands.some(brand => brand.startsWith('Opera')) || /OPR\//.test(userAgent)) return { id: 'opera', name: 'Opera' }
  if (brands.includes('Google Chrome')) return { id: 'chrome', name: 'Chrome' }

  // userAgentData solo existe en navegadores basados en Chromium (Firefox y Safari no lo tienen)
  if (brands.includes('Chromium')) return { id: 'chromium' }
  if (!nav.userAgentData && /Chrome\//.test(userAgent) && !/Firefox\/|FxiOS/.test(userAgent)) return { id: 'chrome', name: 'Chrome' }

  return { id: 'other' }
}

/**
 * Cambia el texto de los botones de instalar y, si hace falta, añade un aviso debajo.
 * @param {BrowserInfo} browser
 */
function showInstallOption ({ id, name }) {
  const notes = {
    edge: 'Edge te pedirá permitir extensiones de otras tiendas: acéptalo para poder instalarla.',
    opera: 'En Opera, instala antes <a href="https://addons.opera.com/extensions/details/install-chrome-extensions/">Install Chrome Extensions</a>.',
    mobile: 'Las extensiones solo funcionan en el ordenador. Ábrela en Chrome, Brave, Edge u Opera.',
    other: 'Tu navegador no admite extensiones de la Chrome Web Store. Ábrela en Chrome, Brave, Edge u Opera.'
  }

  // Sin poder instalarla, el botón lleva a la ficha igualmente, para guardarla o compartirla
  const label = name
    ? `Añadir a ${name}`
    : id === 'chromium' ? 'Añadir al navegador' : 'Ver en la Chrome Web Store'

  document.querySelectorAll('[data-store-link]').forEach(link => {
    link.textContent = label
  })

  document.querySelectorAll('[data-install-note]').forEach(note => {
    note.innerHTML = notes[id] ?? ''
    note.hidden = !notes[id]
  })
}

/**
 * Popup de demostración, con los controles reales y los ajustes guardados solo en memoria.
 */
function renderDemo () {
  const demo = document.getElementById('demo')
  const brokerSegment = document.getElementById('demo-brokers')
  const controlsContainer = document.getElementById('demo-controls')

  /** @type {Record<string, Record<string, boolean>>} */
  const statesByBroker = {
    quotex: { superCleanMode: true, deepDarkMode: true, keyboardShortcuts: true, timeframeHotkeys: true },
    'pocket-option': { cleanInterface: true, deepDarkMode: true, keyboardShortcuts: true }
  }

  /** @param {Broker} broker */
  const showBroker = broker => {
    const states = statesByBroker[broker.id] ??= {}
    const controls = createControls(broker, changes => {
      Object.assign(states, changes)
      controls.render(states)
    })

    controls.render(states)
    controlsContainer.replaceChildren(controls.element)
    brokerSegment.querySelectorAll('[data-broker]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.broker === broker.id)
    })
  }

  brokerSegment.innerHTML = createSegment('Broker', Object.values(BROKERS), 'broker')
  brokerSegment.addEventListener('click', ({ target }) => {
    const { broker } = target.dataset
    if (broker) showBroker(BROKERS[broker])
  })

  attachTooltip(demo)
  showBroker(BROKERS.quotex)
}

/**
 * Tarjetas de funciones, a partir de la configuración de cada broker.
 */
function renderFeatures () {
  const brokers = Object.values(BROKERS)

  /** @type {Map<string, { id: string, name: string, icon?: string, description: string, brokers: string[] }>} */
  const features = new Map()

  for (const broker of brokers) {
    for (const [id, feature] of Object.entries(broker.features)) {
      const entry = features.get(id) ?? {
        id,
        name: feature.group === 'view' ? `Vista ${feature.name}` : feature.name,
        icon: feature.icon ?? 'sliders',
        description: FEATURE_TEXTS[id] ?? feature.description,
        brokers: []
      }

      entry.brokers.push(broker.name)
      features.set(id, entry)
    }
  }

  const items = [...features.values(), ...EXTRA_FEATURES]

  document.getElementById('features').innerHTML = items.map(({ name, icon, description, brokers: featureBrokers }) => {
    // Solo se marca el broker cuando la función no está en todos
    const onlyIn = featureBrokers && featureBrokers.length < brokers.length ? featureBrokers : []

    return `<article class="card feature">
      <span class="item-icon">${createIcon(icon)}</span>
      <h3>${name}${onlyIn.map(broker => `<span class="broker">Solo ${broker}</span>`).join('')}</h3>
      <p>${description}</p>
    </article>`
  }).join('')
}

/**
 * Novedades de cada versión, con el mismo formato que la página de novedades de la extensión.
 */
function renderReleases () {
  document.getElementById('releases').innerHTML = RELEASES.map((release, index) => `
    <section class="card release ${index === 0 ? 'current' : ''}">
      <header>
        <h3>Versión ${release.version.replace(/\.0$/, '')}</h3>
        ${index === 0 ? '<span class="badge">Última</span>' : ''}
        <time datetime="${release.date}">${formatDate(release.date)}</time>
      </header>
      <ul>
        ${release.items.map(item => `
          <li>
            <span class="item-icon">${createIcon(item.icon)}</span>
            <div>
              <h4>${item.title}${(item.brokers ?? []).map(broker => `<span class="broker">${broker}</span>`).join('')}</h4>
              <p>${item.description}</p>
            </div>
          </li>
        `).join('')}
      </ul>
    </section>
  `).join('')
}

/**
 * Versión del manifest en la demo. Si no se puede leer, usa la de las últimas novedades.
 */
async function showVersion () {
  const element = document.getElementById('version')
  element.textContent = `v${RELEASES[0].version}`

  try {
    const manifestPath = document.querySelector('meta[name="bt-manifest"]').content
    const { version } = await fetch(manifestPath).then(response => response.json())
    element.textContent = `v${version}`
  } catch (error) {
    console.warn('BrokerTune: no se pudo leer la versión del manifest', error)
  }
}

/**
 * @param {string} date AAAA-MM-DD
 */
function formatDate (date) {
  // Mediodía, para que la zona horaria no cambie el día
  return new Date(`${date}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
}
