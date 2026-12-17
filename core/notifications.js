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
 * Aviso breve con un texto, como la confirmación de que se copió una captura.
 * @param {string} text
 * @param {'up' | 'down'} kind `up` para lo que salió bien y `down` para los errores.
 */
function notifyMessage (text, kind) {
  const notification = document.createElement('div')
  notification.className = `bt-notification ${kind}`
  notification.innerHTML = `
    <span class="bt-notification-direction">${createIcon(kind === 'up' ? 'check' : 'close')}</span>
    <span class="bt-notification-text"></span>
    <button type="button" class="bt-notification-close" aria-label="Cerrar aviso">${createIcon('close')}</button>
  `
  notification.querySelector('.bt-notification-text').textContent = text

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
