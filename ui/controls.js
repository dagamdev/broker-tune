/**
 * Controles de las funciones de un broker. Los comparten el popup y el panel de pantalla completa.
 */

const NORMAL_VIEW = { id: '', name: 'Normal', description: 'La interfaz original del broker.' }

const FEATURE_GROUPS = [
  { id: 'look' },
  { id: 'shortcuts', title: 'Atajos' },
  { id: 'trading', title: 'Operativa' }
]

/**
 * @param {Broker} broker
 * @param {(changes: Record<string, boolean>) => void} onChange Recibe solo las funciones que cambian
 */
function createControls ({ name: brokerName, features }, onChange) {
  const entries = Object.entries(features).map(([id, feature]) => ({ id, ...feature }))
  const views = entries.filter(({ group }) => group === 'view')

  const element = document.createElement('div')
  element.className = 'bt-controls'
  element.innerHTML = `
    <div class="bt-group-title">Vista</div>
    ${createSegment('Vista', [NORMAL_VIEW, ...views], 'view')}
    ${FEATURE_GROUPS.map(({ id, title }) => {
      const groupFeatures = entries.filter(({ group }) => group === id)
      if (!groupFeatures.length) return ''

      return `<div class="bt-group">
        ${title ? `<div class="bt-group-title">${title}</div>` : ''}
        ${groupFeatures.map(createSwitch).join('')}
      </div>`
    }).join('')}
  `

  /** @type {Record<string, boolean>} */
  let states = {}

  element.addEventListener('click', ({ target }) => {
    const button = target.closest('button')
    if (!button) return

    const { view, feature } = button.dataset

    // Las vistas se excluyen entre sí
    if (view !== undefined) onChange(Object.fromEntries(views.map(({ id }) => [id, id === view])))
    if (feature && !isIncludedInView(feature)) onChange({ [feature]: !states[feature] })
  })

  // Si se guardaron dos vistas activas, manda la última, que es la que más oculta
  const getActiveView = () => views.findLast(({ id }) => states[id])?.id ?? NORMAL_VIEW.id

  /** @param {string} id */
  const isIncludedInView = id => Boolean(features[id].includedInViews) && getActiveView() !== NORMAL_VIEW.id

  return {
    element,
    /**
     * @param {Record<string, boolean>} newStates
     * @param {Record<string, string[]>} [issues] Funciones con selectores que faltan (`core/health.js`)
     */
    render (newStates, issues = {}) {
      states = newStates
      const activeView = getActiveView()

      element.querySelectorAll('[data-view]').forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.view === activeView)
      })

      element.querySelectorAll('[data-feature]').forEach(button => {
        const { feature } = button.dataset
        const included = isIncludedInView(feature)

        const broken = Boolean(issues[feature]?.length)
        const warning = `Puede no funcionar: ${brokerName} cambió su página. Se arreglará en una actualización.`

        button.setAttribute('aria-checked', included || Boolean(states[feature]))
        button.setAttribute('aria-disabled', included)
        button.querySelector('.bt-warning').hidden = !broken
        button.dataset.tip = included
          ? 'La vista elegida ya incluye esta función.'
          : broken ? `${warning}\n\n${features[feature].description}` : features[feature].description
      })
    }
  }
}

/**
 * Grupo de botones en el que solo uno está activo.
 * @param {string} label
 * @param {{ id: string, name: string, description?: string }[]} options
 * @param {string} dataName Nombre del atributo `data-*` que guarda el id
 */
function createSegment (label, options, dataName) {
  return `<div class="bt-segment" role="group" aria-label="${label}">
    ${options.map(({ id, name, description }) => (
      `<button type="button" data-${dataName}="${id}"${description ? ` data-tip="${description}"` : ''}>${name}</button>`
    )).join('')}
  </div>`
}

/**
 * @param {Feature & { id: string }} feature
 */
function createSwitch ({ id, name, icon, keys }) {
  return `<button type="button" class="bt-row" role="switch" data-feature="${id}">
    ${createIcon(icon)}
    <span class="bt-row-name">${name}</span>
    <span class="bt-warning" hidden>${createIcon('warning')}</span>
    ${keys ? `<span class="bt-keys">${keys}</span>` : ''}
    <span class="bt-switch"></span>
  </button>`
}
