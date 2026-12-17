/**
 * Detecta las operaciones que cierran, para guardar su captura.
 *
 * Al cerrar, Quotex muestra un aviso y pasa la operación a la lista de cerradas, con su dirección, importe y pago. El
 * aviso es la señal para capturar, pero si cierran varias a la vez solo sale uno, así que los datos se leen de la lista.
 * La lista también se rellena de golpe al cargar el historial: por eso solo cuenta junto a un aviso.
 */

// Las operaciones de la lista añadidas hace menos que esto cuentan como recién cerradas
const CLOSED_DEAL_WINDOW = 1_500

// Espera tras capturar, por si alguna operación llega a la lista un poco después que el aviso
const CLOSED_DEAL_DELAY = 400

/** @type {{ deal: HTMLElement, addedAt: number }[]} */
let recentDeals = []

/** @type {HTMLElement[] | undefined} */
let pendingNotices

/**
 * Se llama desde onNodeAdded (page-events.js) con cada nodo nuevo.
 * @param {HTMLElement} node
 */
function watchClosedTrades (node) {
  const { closeNotice, closedDeal } = selectors.tradeScreenshots
  const now = Date.now()

  recentDeals = recentDeals.filter(({ addedAt }) => now - addedAt < CLOSED_DEAL_WINDOW)
  ;(node.matches(closedDeal) ? [node] : node.querySelectorAll(closedDeal)).forEach(deal => {
    recentDeals.push({ deal, addedAt: now })
  })

  const notice = matchOrFind(node, closeNotice)
  if (notice) queueCloseNotice(notice)
}

/**
 * Los avisos que llegan a la vez comparten captura.
 * @param {HTMLElement} notice
 */
function queueCloseNotice (notice) {
  if (pendingNotices) {
    pendingNotices.push(notice)
    return
  }

  pendingNotices = [notice]

  saveTradeScreenshots(async () => {
    await new Promise(resolve => setTimeout(resolve, CLOSED_DEAL_DELAY))

    const notices = pendingNotices
    const deals = recentDeals.map(({ deal }) => deal)
    pendingNotices = undefined
    recentDeals = []

    return deals.length ? deals.map(readClosedDeal) : notices.map(readCloseNotice)
  })
}

/**
 * @param {HTMLElement} deal
 * @returns {ClosedTrade}
 */
function readClosedDeal (deal) {
  const { dealAsset, dealAmount, dealPayout, dealDirectionUp } = selectors.tradeScreenshots
  const payoutText = deal.querySelector(dealPayout)?.textContent.trim() ?? ''
  // La celda del importe también contiene el pago
  const amountText = (deal.querySelector(dealAmount)?.textContent ?? '').replace(payoutText, '').trim()
  const amount = parseMoney(amountText)
  const payout = parseMoney(payoutText)
  const result = getTradeResult(amount, payout)

  return {
    asset: deal.querySelector(dealAsset)?.textContent.trim() ?? '',
    direction: deal.querySelector(dealDirectionUp) ? 'up' : 'down',
    amount: amountText,
    profit: { win: '+', loss: '-', draw: '' }[result] + formatMoney(payoutText, Math.abs(payout - amount)),
    result
  }
}

/**
 * Si la lista de cerradas no está (por ejemplo, con el historial en otra pestaña), solo hay activo y pago.
 * @param {HTMLElement} notice
 * @returns {ClosedTrade}
 */
function readCloseNotice (notice) {
  const { noticeAsset, noticePayout } = selectors.tradeScreenshots
  const payoutText = notice.querySelector(noticePayout)?.textContent.trim() ?? ''

  return {
    asset: notice.querySelector(noticeAsset)?.textContent.trim() ?? '',
    profit: payoutText,
    result: parseMoney(payoutText) ? 'win' : 'loss'
  }
}
