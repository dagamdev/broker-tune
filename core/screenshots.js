/**
 * Capturas del gráfico al cerrar cada operación (la imagen la crea `chart-image.js`). Solo se guardan en memoria: al
 * recargar la página se pierden.
 *
 * @typedef {Object} ClosedTrade Los importes van como los muestra el broker, con su moneda.
 * Si cierran varias a la vez y el broker no da el detalle, se guarda una sola con el total y sin dirección ni importe.
 * @property {string} asset
 * @property {'up' | 'down'} [direction]
 * @property {string} [amount]
 * @property {string} profit Con signo, como '+$9.20' o '-$10'.
 * @property {'win' | 'loss' | 'draw'} result
 *
 * @typedef {ClosedTrade & { id: number, closedAt: number, blob: Blob }} TradeScreenshot
 */

// Límite para no llenar la memoria en sesiones largas. Cada captura ocupa unos 100-300 KB.
const MAX_TRADE_SCREENSHOTS = 50

/** @type {TradeScreenshot[]} */
const tradeScreenshots = []

let nextScreenshotId = 1

// Al desactivar la función se liberan las capturas
if (features.tradeScreenshots) {
  const brokerHandler = handlers.tradeScreenshots

  handlers.tradeScreenshots = (newState, oldState) => {
    if (!newState) tradeScreenshots.length = 0
    return brokerHandler?.(newState, oldState)
  }
}

/**
 * @param {number} id
 */
function findTradeScreenshot (id) {
  return tradeScreenshots.find(screenshot => screenshot.id === id)
}

/**
 * Captura el gráfico y guarda una imagen por cada operación cerrada. Las que cierran a la vez comparten gráfico.
 * @param {() => ClosedTrade[] | Promise<ClosedTrade[]>} readTrades Se llama después de capturar, cuando la página ya
 * tiene todos los datos.
 */
async function saveTradeScreenshots (readTrades) {
  const container = document.querySelector(selectors.chartInfo.chart)
  const chart = container && await captureChart(container)
  const trades = await readTrades()
  if (!chart || !trades.length) return

  const info = await readChartInfo(container)
  const closedAt = Date.now()

  for (const trade of trades) {
    const blob = await composeChartImage(chart, info, closedAt, trade).catch(error => {
      console.warn('BrokerTune: no se pudo crear la captura', error)
    })
    if (blob) tradeScreenshots.push({ ...trade, id: nextScreenshotId++, closedAt, blob })
  }

  tradeScreenshots.splice(0, Math.max(0, tradeScreenshots.length - MAX_TRADE_SCREENSHOTS))
}

/**
 * Copia una captura al portapapeles. Se llama desde el clic en el menú, que permite usar el portapapeles.
 * @param {number} id
 */
async function copyTradeScreenshot (id) {
  const screenshot = findTradeScreenshot(id)
  if (!screenshot) return

  try {
    await navigator.clipboard.write([new ClipboardItem({ [screenshot.blob.type]: screenshot.blob })])
    notifyMessage('Captura copiada', 'up')
  } catch (error) {
    console.warn('BrokerTune: no se pudo copiar la captura', error)
    notifyMessage('No se pudo copiar la captura', 'down')
  }
}

/**
 * Convierte un importe del broker en número, como '$1,250.50' → 1250.5.
 * @param {string} text
 */
function parseMoney (text) {
  return Number(text.replace(/[^\d.]/g, '')) || 0
}

/**
 * Cambia la cifra de un importe del broker manteniendo su moneda y sin signo, como ('+1.50 $', 0.5) → '0.50 $'.
 * @param {string} text
 * @param {number} value
 */
function formatMoney (text, value) {
  const number = Number.isInteger(value) ? String(value) : value.toFixed(2)
  return text.replace(/^[+-]\s*/, '').replace(/[\d.,]+/, number)
}

/**
 * @param {number} amount
 * @param {number} payout Lo que devuelve el broker al cerrar, con el importe incluido.
 * @returns {ClosedTrade['result']}
 */
function getTradeResult (amount, payout) {
  if (payout > amount) return 'win'
  return payout === amount ? 'draw' : 'loss'
}
