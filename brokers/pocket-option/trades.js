/**
 * Detecta las operaciones que cierran, para guardar su captura.
 *
 * La señal principal es el aviso de cierre de Pocket Option, que aparece aunque el panel de operaciones esté cerrado.
 * Si cierran varias a la vez, el aviso las junta y solo da totales; en ese caso, si el panel está abierto, se usan los
 * datos de cada operación de la lista de abiertas, que es de donde salen al cerrar.
 *
 * Los textos de los avisos dependen del idioma, así que la dirección se lee del color de su icono.
 */

// Avisos de apertura aún sin cerrar, para saber el importe de las que se pierden
const MAX_OPEN_TRADES = 100

/** @type {{ asset: string, direction: 'up' | 'down', amount: string }[]} */
const openTrades = []

/** @type {{ notices: HTMLElement[], deals: ClosedTrade[] } | undefined} */
let pendingClose

// Un aviso puede llegar dos veces: al añadirse él y al añadirse el contenedor que lo trae dentro
const seenNotices = new WeakSet()

extendBroker('pocket-option', {
  onNodeAdded (node) {
    if (!featureStates.tradeScreenshots) return

    const { openNotice, closeNotice } = selectors.tradeScreenshots

    findNotices(node, openNotice).forEach(rememberOpenTrade)
    findNotices(node, closeNotice).forEach(notice => queueClose().notices.push(notice))
  },

  onNodeRemoved (node) {
    if (!featureStates.tradeScreenshots || !node.matches(selectors.tradeScreenshots.deal)) return

    const trade = readClosedDeal(node)
    if (trade) queueClose().deals.push(trade)
  }
})

/**
 * Reúne todo lo que cierra a la vez (avisos y operaciones de la lista) en una sola captura.
 */
function queueClose () {
  if (pendingClose) return pendingClose

  pendingClose = { notices: [], deals: [] }

  saveTradeScreenshots(() => {
    const { notices, deals } = pendingClose
    pendingClose = undefined

    if (deals.length) {
      deals.forEach(deal => takeOpenTrade(deal.asset, deal.direction))
      return deals
    }

    return notices.map(readCloseNotice).filter(Boolean)
  })

  return pendingClose
}

/**
 * Avisos nuevos dentro de un nodo añadido, o el propio nodo.
 * @param {HTMLElement} node
 * @param {string} query
 */
function findNotices (node, query) {
  const notices = node.matches(query) ? [node] : [...node.querySelectorAll(query)]

  return notices.filter(notice => {
    if (seenNotices.has(notice)) return false
    seenNotices.add(notice)
    return true
  })
}

/**
 * @param {HTMLElement} notice
 */
function rememberOpenTrade (notice) {
  const { noticeAsset, noticeValue } = selectors.tradeScreenshots
  const values = notice.querySelectorAll(noticeValue)

  openTrades.push({
    asset: notice.querySelector(noticeAsset)?.textContent.trim() ?? '',
    direction: readNoticeDirection(notice),
    // Valores: dirección e importe
    amount: values[1]?.textContent.trim() ?? ''
  })

  openTrades.splice(0, Math.max(0, openTrades.length - MAX_OPEN_TRADES))
}

/**
 * Saca de la lista de abiertas la más antigua que coincida.
 * @param {string} asset
 * @param {'up' | 'down'} [direction]
 */
function takeOpenTrade (asset, direction) {
  const index = openTrades.findIndex(trade => trade.asset === asset && (!direction || trade.direction === direction))
  if (index >= 0) return openTrades.splice(index, 1)[0]
}

/**
 * @param {HTMLElement} notice
 * @returns {ClosedTrade | undefined}
 */
function readCloseNotice (notice) {
  const { noticeAsset, noticeValue, noticeTitle } = selectors.tradeScreenshots
  const [payoutText = '', profitText = ''] = [...notice.querySelectorAll(noticeValue)].map(value => value.textContent.trim())
  const asset = notice.querySelector(noticeAsset)?.textContent.trim()

  // Varias a la vez: el aviso solo dice cuántas y el pago total. Se supone que son las más antiguas que se vieron abrir.
  if (!asset) {
    const count = Number(notice.querySelector(noticeTitle)?.textContent.match(/\d+/)?.[0]) || 2
    return summarizeTrades(openTrades.splice(0, count), count, payoutText)
  }

  const direction = readNoticeDirection(notice)
  const payout = parseMoney(payoutText)
  const profit = parseMoney(profitText)
  const open = takeOpenTrade(asset, direction)

  // Si no se vio abrirse (por ejemplo, se abrió antes de cargar la página), el importe sale del pago
  const amountText = open?.amount || (payout ? formatMoney(payoutText, payout - profit) : '')
  const result = getTradeResult(parseMoney(amountText), payout)

  return {
    asset,
    direction,
    amount: amountText,
    // Pocket Option pone 0 de beneficio cuando se pierde: se muestra lo perdido
    profit: result === 'loss' ? (amountText ? `-${amountText}` : profitText) : result === 'win' ? `+${profitText}` : profitText,
    result
  }
}

/**
 * Una sola captura para varias operaciones que cerraron juntas.
 * @param {typeof openTrades} trades Las que se vieron abrir; pueden faltar algunas.
 * @param {number} count
 * @param {string} payoutText
 * @returns {ClosedTrade}
 */
function summarizeTrades (trades, count, payoutText) {
  const assets = new Set(trades.map(trade => trade.asset))
  const asset = assets.size === 1 ? `${[...assets][0]} · ${count} operaciones` : `${count} operaciones`

  // Sin todos los importes no se puede saber el resultado neto
  if (trades.length < count) return { asset, profit: `Pago ${payoutText}`, result: 'draw' }

  const amount = trades.reduce((sum, trade) => sum + parseMoney(trade.amount), 0)
  const payout = parseMoney(payoutText)
  const result = getTradeResult(amount, payout)
  const sign = { win: '+', loss: '-', draw: '' }[result]

  return {
    asset,
    amount: formatMoney(payoutText, amount),
    profit: sign + formatMoney(payoutText, Math.abs(payout - amount)),
    result
  }
}

/**
 * El icono del activo es verde en las compras y rojo en las ventas.
 * @param {HTMLElement} notice
 * @returns {'up' | 'down'}
 */
function readNoticeDirection (notice) {
  const fill = notice.querySelector(`${selectors.tradeScreenshots.noticeDirectionIcon} [fill^="#"]`)?.getAttribute('fill') ?? ''
  const [red, green] = [fill.slice(1, 3), fill.slice(3, 5)].map(hex => parseInt(hex, 16))

  return green > red ? 'up' : 'down'
}

/**
 * Lee una operación que acaba de salir de la lista de abiertas, si es porque terminó.
 * @param {HTMLElement} deal
 * @returns {ClosedTrade | undefined}
 */
function readClosedDeal (deal) {
  const { closedDeal, dealAsset, dealDirectionUp } = selectors.tradeScreenshots

  // Las de la pestaña de cerradas tienen otra estructura y muestran la hora en vez del tiempo restante
  if (deal.querySelector(closedDeal)) return

  const [header, values] = deal.querySelectorAll('.item-row')
  if (!header || !values) return

  // También salen de la lista al cambiar a la pestaña de cerradas, pero entonces aún les queda tiempo
  const timeLeft = header.lastElementChild?.textContent.trim() ?? ''
  if (!/^00:0[0-2]$/.test(timeLeft)) return

  const [amountCell, payoutCell, profitCell] = values.children
  const amountText = amountCell?.textContent.trim() ?? ''
  const result = getTradeResult(parseMoney(amountText), parseMoney(payoutCell?.textContent ?? ''))

  return {
    asset: header.querySelector(dealAsset)?.textContent.trim() ?? '',
    direction: values.querySelector(dealDirectionUp) ? 'up' : 'down',
    amount: amountText,
    profit: result === 'loss' ? `-${amountText}` : profitCell?.textContent.trim() ?? '',
    result
  }
}
