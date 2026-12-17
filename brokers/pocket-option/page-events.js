/** @type {{ asset: string, payout: number }} */
let lastPayout = { asset: '', payout: 0 }

extendBroker('pocket-option', {
  onTextChanged ({ target }) {
    if (!featureStates.payoutChangeAlerts || !target.parentElement.matches(selectors.payoutChangeAlerts.payout)) return

    const current = readPocketPayout()

    // Al cambiar de activo el payout es otro mercado: no se avisa. El nombre del activo cambia antes que el payout.
    if (current.asset === lastPayout.asset && lastPayout.payout && current.payout !== lastPayout.payout) {
      notifyPayoutChange(current.asset, lastPayout.payout, current.payout)
    }

    lastPayout = current
  }
})

/**
 * Activo abierto y su payout, como 'EUR/USD' y 92.
 */
function readPocketPayout () {
  const { assetName, payout } = selectors.payoutChangeAlerts

  return {
    asset: document.querySelector(assetName)?.textContent.trim() ?? '',
    payout: parseInt(document.querySelector(payout)?.textContent ?? '', 10) || 0
  }
}
