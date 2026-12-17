/**
 * Vigila los cambios de la página y avisa al broker activo.
 * @param {AbortSignal} signal Detiene todos los observadores
 */
function startObservers (signal) {
  /**
   * @param {Node} target
   * @param {MutationObserverInit} options
   * @param {(mutation: MutationRecord) => void} callback
   */
  const observe = (target, options, callback) => {
    const observer = new MutationObserver(mutations => mutations.forEach(callback))
    observer.observe(target, options)
    signal.addEventListener('abort', () => observer.disconnect())
  }

  if (activeBroker.onNodeAdded || activeBroker.onNodeRemoved) {
    observe(document.body, { childList: true, subtree: true }, ({ addedNodes, removedNodes }) => {
      if (activeBroker.onNodeAdded) {
        addedNodes.forEach(node => {
          if (node instanceof HTMLElement) activeBroker.onNodeAdded(node)
        })
      }

      if (activeBroker.onNodeRemoved) {
        removedNodes.forEach(node => {
          if (node instanceof HTMLElement) activeBroker.onNodeRemoved(node)
        })
      }
    })
  }

  if (activeBroker.onTextChanged) {
    observe(document.body, { characterData: true, subtree: true }, mutation => {
      // Si el nodo ya se quitó de la página, no tiene elemento padre
      if (mutation.target.parentElement) activeBroker.onTextChanged(mutation)
    })
  }

  // El tema del broker está en las clases de <html>
  observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }, () => {
    updateBrokerTheme(document.documentElement.className)
  })
}
