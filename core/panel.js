/**
 * Panel de ajustes dentro de la página. Solo se ve en pantalla completa, donde no se puede abrir el popup.
 */

// Vale para F11 y para el botón de pantalla completa del broker. No se compara con screen.height porque Brave lo falsea
// para evitar el rastreo.
const fullscreenQuery = window.matchMedia('(display-mode: fullscreen)')

/** @type {{ root: HTMLElement, toggle: HTMLButtonElement, controls: ReturnType<typeof createControls> } | undefined} */
let panel

function updatePanelVisibility () {
  // Los iframes de la página también están en pantalla completa, pero el panel solo va en la principal
  if (window !== window.top) return

  if (fullscreenQuery.matches) {
    panel ??= createPanel()
    renderPanel()
    panel.toggle.parentElement.hidden = false
  } else if (panel) {
    panel.toggle.parentElement.hidden = true
    setPanelOpen(false)
  }
}

function createPanel () {
  const root = document.createElement('div')
  root.className = 'bt-ui bt-panel'
  root.hidden = true
  root.innerHTML = `
    <div class="bt-header">
      ${createLogo(26)}
      <div class="bt-title">BrokerTune</div>
      <span class="bt-version">${activeBroker.name}</span>
    </div>
  `

  const controls = createControls(activeBroker, async (changes) => {
    // toggleFeature necesita conocer el estado anterior, por eso featureStates se actualiza después de guardar
    await saveSettings(activeBroker.id, { featureStates: { ...featureStates, ...changes } })
    toggleFeatures(changes)
  })
  root.append(controls.element)
  attachTooltip(root)

  const toggleContainer = document.createElement('div')
  toggleContainer.className = 'bt-ui bt-panel-toggle'
  toggleContainer.innerHTML = `<button type="button" aria-label="BrokerTune">${createLogo(26)}</button>`

  const toggle = toggleContainer.firstElementChild
  toggle.addEventListener('click', () => setPanelOpen(root.hidden))

  document.body.append(root, toggleContainer)

  return { root, toggle, controls }
}

/**
 * @param {boolean} open
 */
function setPanelOpen (open) {
  panel.root.hidden = !open
  panel.toggle.setAttribute('aria-expanded', open)
}

/**
 * Refleja en el panel el estado actual, si ya se ha creado.
 */
function renderPanel () {
  if (!panel) return

  panel.controls.render(featureStates, selectorIssues)
  panel.root.dataset.theme = panel.toggle.parentElement.dataset.theme = getUiTheme()
}

function removePanel () {
  panel?.root.remove()
  panel?.toggle.parentElement.remove()
  panel = undefined
}

/**
 * @param {PointerEvent} ev
 */
function clickEvent (ev) {
  const { target } = ev

  // Cierra el panel al hacer clic fuera. Los clics que simula la extensión en los ajustes del broker no cuentan
  if (ev.isTrusted && panel && !panel.root.contains(target) && !panel.toggle.contains(target)) setPanelOpen(false)

  if (target instanceof Element) contextMenuClick(ev)
}
