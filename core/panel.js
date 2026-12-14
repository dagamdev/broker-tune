/**
 * Panel de ajustes dentro de la página. Solo se ve en pantalla completa, donde no se puede abrir el popup.
 */

const SETTINGS_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-settings-icon lucide-settings"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/></svg>'

function getPanel () {
  return document.querySelector('.modal-panel-bt')
}

function getPanelToggle () {
  return document.querySelector('.toggle-modal-bt')
}

function getActiveFeaturesText () {
  const active = Object.values(featureStates).filter(Boolean).length

  return `${active} / ${featureKeys.length} funciones activas`
}

function resizeEvent () {
  if (!isFullscreen()) {
    getPanelToggle()?.classList.remove('show-bt')
    getPanel()?.classList.remove('show-bt')
    return
  }

  if (!getPanel()) createPanel()
  getPanelToggle().classList.add('show-bt')
}

function createPanel () {
  const toggle = document.createElement('div')
  toggle.className = 'toggle-modal-bt'
  toggle.innerHTML = SETTINGS_ICON

  const panel = document.createElement('div')
  panel.className = 'modal-panel-bt'
  panel.classList.toggle('compact-bt', compactMode)
  panel.innerHTML = `
    <div class="header-footer-bt">
      <div id="activeFeaturesCount" class="feature-count-bt">${getActiveFeaturesText()}</div>
      <button id="toggleCompactMode" class="compact-btn-bt">
        ${getCompactButtonText()}
      </button>
    </div>
    <section class="container-bt">
      ${featureKeys.map(createPanelFeature).join('')}
    </section>
  `

  toggle.onclick = (ev) => {
    panel.classList.toggle('show-bt')
    ev.stopPropagation()
  }

  document.body.append(toggle, panel)
}

/**
 * @param {string} featureName
 */
function createPanelFeature (featureName) {
  const { name, description, inDevelopment } = features[featureName]

  return `<article class="feature-bt${inDevelopment ? ' disabled-bt' : ''}"${inDevelopment ? ' title="En desarrollo"' : ''}>
    <div class="feature-info-bt">
      <div class="feature-title-bt">${name}</div>
      <div class="feature-desc-bt">
        ${description}
      </div>
    </div>

    <label class="switch-bt">
      <input type="checkbox" id="${featureName}"${featureStates[featureName] ? ' checked="true"' : ''}>
      <span class="slider-bt"></span>
    </label>
  </article>`
}

/**
 * @param {string} featureName
 * @param {boolean} state
 */
function updatePanelFeature (featureName, state) {
  const featureInput = document.getElementById(featureName)
  if (featureInput) featureInput.checked = state

  const featuresCount = document.getElementById('activeFeaturesCount')
  if (featuresCount) featuresCount.textContent = getActiveFeaturesText()
}

/**
 * @param {boolean} newState
 */
function setCompactMode (newState) {
  compactMode = newState

  const panel = getPanel()
  if (!panel) return

  panel.classList.toggle('compact-bt', newState)
  panel.querySelector('#toggleCompactMode').textContent = getCompactButtonText()
}

function getCompactButtonText () {
  return compactMode ? 'Expandir' : 'Compactar'
}

/**
 * @param {Event} ev
 */
function changeEvent ({ target }) {
  if (!(target instanceof HTMLInputElement) || !featureKeys.includes(target.id)) return

  const { id, checked } = target

  // featureStates se actualiza en toggleFeature, que necesita conocer el estado anterior
  saveSettings(activeBroker.id, { featureStates: { ...featureStates, [id]: checked } }).then(() => {
    toggleFeature(id, checked)
  })
}

/**
 * @param {PointerEvent} ev
 */
function clickEvent (ev) {
  const { target } = ev
  if (!(target instanceof HTMLElement)) return

  // Cierra el panel al hacer clic fuera
  const panel = getPanel()
  if (panel && !panel.contains(target)) panel.classList.remove('show-bt')

  if (target.id === 'toggleCompactMode') {
    setCompactMode(!compactMode)
    saveSettings(activeBroker.id, { compactMode })
  }

  activeBroker.onClick?.(ev)
}
