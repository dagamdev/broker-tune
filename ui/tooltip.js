const TOOLTIP_DELAY = 350

/**
 * Muestra el texto de `data-tip` encima de cada elemento de `root` al pasar el ratón o al enfocarlo con el teclado.
 * @param {HTMLElement} root Debe tener `position` distinta de `static`
 */
function attachTooltip (root) {
  const tooltip = document.createElement('div')
  tooltip.className = 'bt-tooltip'
  tooltip.id = 'bt-tooltip'
  tooltip.role = 'tooltip'
  tooltip.hidden = true
  root.append(tooltip)

  /** @type {HTMLElement | null} */
  let target = null
  let timer

  const hide = () => {
    clearTimeout(timer)
    target?.removeAttribute('aria-describedby')
    target = null
    tooltip.hidden = true
  }

  const show = () => {
    tooltip.textContent = target.dataset.tip
    tooltip.hidden = false
    target.setAttribute('aria-describedby', tooltip.id)

    const rootRect = root.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()
    // La flecha apunta al icono o, si no tiene, al centro
    const anchorRect = (target.querySelector('.bt-icon') ?? target).getBoundingClientRect()
    const pointer = anchorRect.left + anchorRect.width / 2 - rootRect.left
    const margin = 8
    const left = Math.min(Math.max(pointer - tooltip.offsetWidth / 2, margin), root.clientWidth - tooltip.offsetWidth - margin)

    tooltip.style.left = `${left}px`
    tooltip.style.top = `${targetRect.top - rootRect.top - root.clientTop - tooltip.offsetHeight - 7}px`
    tooltip.style.setProperty('--bt-arrow', `${pointer - left}px`)
  }

  /**
   * @param {EventTarget} eventTarget
   * @param {number} delay
   */
  const schedule = (eventTarget, delay) => {
    const newTarget = eventTarget.closest('[data-tip]')
    if (newTarget === target) return

    hide()
    if (!newTarget) return

    target = newTarget
    timer = setTimeout(show, delay)
  }

  root.addEventListener('mouseover', ev => schedule(ev.target, TOOLTIP_DELAY))
  root.addEventListener('mouseleave', hide)
  root.addEventListener('focusin', ev => {
    if (ev.target.matches(':focus-visible')) schedule(ev.target, 0)
  })
  root.addEventListener('focusout', hide)
}
