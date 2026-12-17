let activeAssetName = '', activeAssetPayout = 0

extendBroker('quotex', {
  isActiveAsset (asset) {
    return asset.parentElement.id === 'tab-active'
  },

  onNodeAdded (node) {
    if (featureStates.priceNotificationNavigation) {
      const notification = matchOrFind(node, selectors.priceNotificationNavigation.notification)
      if (notification) linkNotificationToAsset(notification)
    }

    if (featureStates.deepDarkMode && matchOrFind(node, selectors.deepDarkMode.themeOptions)) {
      lockQuotexThemes()
    }

    if (featureStates.payoutChangeAlerts) readActivePayout(node)

    if (featureStates.tradeScreenshots) watchClosedTrades(node)
  },

  onTextChanged ({ target }) {
    const element = target.parentElement

    if (featureStates.blockLast30sOfCandle && element.matches(selectors.blockLast30sOfCandle.timer)) {
      toggleTradeButtons(+target.nodeValue.slice(6))
    }

    if (featureStates.payoutChangeAlerts && !featureStates.superCleanMode && element.matches(selectors.payoutChangeAlerts.payout)) {
      checkPayoutChange(element, +target.nodeValue)
    }
  }
})

/**
 * Al hacer clic en una notificación de precio, abre el activo que la generó.
 * @param {HTMLElement} notification
 */
function linkNotificationToAsset (notification) {
  const { assetName, closeButton, openAsset } = selectors.priceNotificationNavigation
  const name = notification.querySelector(assetName).children.item(1).textContent

  notification.addEventListener('click', ({ target }) => {
    if (!featureStates.priceNotificationNavigation || target.closest(closeButton)) return

    document.querySelector(`#${CSS.escape(name)} ${openAsset}`)?.click()
    notification.querySelector(closeButton)?.click()
  })
}

/**
 * Bloquea la compra y la venta en los últimos 30 segundos de la vela de 1m.
 * @param {number} seconds Segundos del reloj de Quotex
 */
function toggleTradeButtons (seconds) {
  const blocked = seconds >= 30 && seconds < 59

  document.querySelectorAll(selectors.blockLast30sOfCandle.tradeButton).forEach(button => {
    if (button.disabled !== blocked) button.disabled = blocked
  })
}

/**
 * Guarda el nombre y el payout del activo abierto, si están dentro de `root`.
 * @param {Document | HTMLElement} root
 */
function readActivePayout (root) {
  const { activeAssetName: nameQuery, activeAssetPayout: payoutQuery } = selectors.payoutChangeAlerts
  const find = query => root instanceof HTMLElement ? matchOrFind(root, query) : root.querySelector(query)
  const name = find(nameQuery)
  const payout = find(payoutQuery)

  if (root instanceof HTMLElement && !(name && payout)) return

  activeAssetName = name?.textContent ?? ''
  activeAssetPayout = Number(payout?.textContent.slice(0, 2) ?? '0')
}

/**
 * @param {HTMLElement} payoutElement
 * @param {number} newPayout
 */
function checkPayoutChange (payoutElement, newPayout) {
  if (newPayout === activeAssetPayout) return

  const name = payoutElement.parentElement.querySelector(selectors.payoutChangeAlerts.assetName)?.textContent

  // Si cambió el activo, el payout es distinto porque es otro mercado y no hay que avisar
  if (name === activeAssetName) notifyPayoutChange(name, activeAssetPayout, newPayout)

  activeAssetName = name
  activeAssetPayout = newPayout
}
