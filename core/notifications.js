function createNotificationsContainer () {
  document.body.insertAdjacentHTML('beforeend', '<div class="bt-notifications-container"></div>')
}

function removeNotificationsContainer () {
  document.querySelector('.bt-notifications-container')?.remove()
}

/**
 * Avisa de que cambió el porcentaje de pago de un activo.
 * @param {string} assetName
 * @param {number} oldPayout
 * @param {number} newPayout
 */
function notifyPayoutChange (assetName, oldPayout, newPayout) {
  const increased = newPayout > oldPayout

  showNotification({
    type: increased ? 'success' : 'danger',
    icon: increased ? '🟢' : '🔴',
    title: `${assetName} ${increased ? 'subió' : 'bajó'} de ${oldPayout}% a ${newPayout}%`,
    description: increased ? 'Mejor condición de pago' : 'Condición menos favorable'
  })
}

/**
 * @param {{ type: 'success' | 'danger', icon: string, title: string, description: string }} options
 */
function showNotification ({ type, icon, title, description }) {
  if (!document.querySelector('.bt-notifications-container')) createNotificationsContainer()

  const notification = document.createElement('div')
  notification.className = `bt-notification ${type}`
  notification.innerHTML = `
    <div class="bt-content">
      <span class="bt-icon">${icon}</span>
      <div class="bt-text">
        <div class="bt-title"></div>
        <div class="bt-desc"></div>
      </div>
    </div>
    <button class="bt-close">✕</button>
  `
  // El título incluye texto leído de la página, por eso no se inserta como HTML
  notification.querySelector('.bt-title').textContent = title
  notification.querySelector('.bt-desc').textContent = description

  const delay = 5_000
  const startTimeout = () => setTimeout(() => notification.remove(), delay)
  let timeout = startTimeout()

  notification.querySelector('.bt-close').addEventListener('click', () => {
    clearTimeout(timeout)
    notification.remove()
  })

  // No se cierra mientras el ratón está encima
  notification.addEventListener('mouseenter', () => clearTimeout(timeout))
  notification.addEventListener('mouseleave', () => {
    timeout = startTimeout()
  })

  document.querySelector('.bt-notifications-container').appendChild(notification)
}
