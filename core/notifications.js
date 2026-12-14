const NOTIFICATION_DURATION = 5_000

function createNotificationsContainer () {
  const container = document.createElement('div')
  container.className = 'bt-ui bt-notifications-container'
  container.role = 'status'
  document.body.append(container)

  return container
}

function getNotificationsContainer () {
  return document.querySelector('.bt-notifications-container')
}

function removeNotificationsContainer () {
  getNotificationsContainer()?.remove()
}

/**
 * Avisa de que cambió el porcentaje de pago de un activo.
 * @param {string} assetName
 * @param {number} oldPayout
 * @param {number} newPayout
 */
function notifyPayoutChange (assetName, oldPayout, newPayout) {
  const increased = newPayout > oldPayout

  const notification = document.createElement('div')
  notification.className = `bt-notification ${increased ? 'up' : 'down'}`
  notification.innerHTML = `
    <span class="bt-notification-direction">${createIcon(increased ? 'arrowUp' : 'arrowDown')}</span>
    <span class="bt-notification-asset"></span>
    <span class="bt-notification-old">${oldPayout}%</span>
    ${createIcon('arrowRight')}
    <strong class="bt-notification-new">${newPayout}%</strong>
    <button type="button" class="bt-notification-close" aria-label="Cerrar aviso">${createIcon('close')}</button>
  `
  // El nombre se lee de la página, por eso no se inserta como HTML
  notification.querySelector('.bt-notification-asset').textContent = assetName

  showNotification(notification)
}

/**
 * Muestra un aviso que se cierra solo, salvo mientras el ratón está encima.
 * @param {HTMLElement} notification
 */
function showNotification (notification) {
  const startTimeout = () => setTimeout(() => notification.remove(), NOTIFICATION_DURATION)
  let timeout = startTimeout()

  notification.querySelector('.bt-notification-close').addEventListener('click', () => {
    clearTimeout(timeout)
    notification.remove()
  })
  notification.addEventListener('mouseenter', () => clearTimeout(timeout))
  notification.addEventListener('mouseleave', () => {
    timeout = startTimeout()
  })

  const container = getNotificationsContainer() ?? createNotificationsContainer()
  container.dataset.theme = getUiTheme()
  container.append(notification)
}
