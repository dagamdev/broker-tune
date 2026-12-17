/**
 * Capturas del gráfico al cerrar cada operación. Solo se guardan en memoria: al recargar la página se pierden.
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

// Franja con los datos de la operación, debajo del gráfico (en píxeles CSS)
const FOOTER_HEIGHT = 58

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
  const chart = await captureChart()
  const trades = await readTrades()
  if (!chart || !trades.length) return

  const closedAt = Date.now()

  for (const trade of trades) {
    const blob = await composeScreenshot(chart, trade, closedAt)
    if (blob) tradeScreenshots.push({ ...trade, id: nextScreenshotId++, closedAt, blob })
  }

  tradeScreenshots.splice(0, Math.max(0, tradeScreenshots.length - MAX_TRADE_SCREENSHOTS))
}

/**
 * Copia el gráfico tal como se ve, con todos sus lienzos.
 *
 * Los gráficos WebGL (como el de Pocket Option) borran su imagen después de mostrarla, así que hay que leerla dentro de
 * requestAnimationFrame, justo después de que la página la dibuje. Si aún sale vacía, se reintenta en el siguiente.
 * @returns {Promise<HTMLCanvasElement | undefined>}
 */
async function captureChart () {
  const container = document.querySelector(selectors.tradeScreenshots.chart)

  // En una pestaña oculta requestAnimationFrame no se ejecuta
  if (!container || document.hidden) return

  for (let attempt = 0; attempt < 5; attempt++) {
    const copy = await new Promise(resolve => {
      const timeout = setTimeout(resolve, 1000)

      requestAnimationFrame(() => {
        clearTimeout(timeout)
        resolve(copyChart(container))
      })
    })

    if (copy?.hasContent) return copy.canvas
  }
}

/**
 * @param {Element} container
 */
function copyChart (container) {
  const scale = window.devicePixelRatio
  const box = container.getBoundingClientRect()
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(box.width * scale)
  canvas.height = Math.round(box.height * scale)
  if (!canvas.width || !canvas.height) return

  const context = canvas.getContext('2d')
  let hasContent = false

  context.fillStyle = getChartBackground(container)
  context.fillRect(0, 0, canvas.width, canvas.height)

  container.querySelectorAll('canvas').forEach(layer => {
    const rect = layer.getBoundingClientRect()
    if (!layer.width || !layer.height || !rect.width) return

    hasContent ||= isCanvasPainted(layer)
    context.drawImage(layer, (rect.left - box.left) * scale, (rect.top - box.top) * scale, rect.width * scale, rect.height * scale)
  })

  return { canvas, hasContent }
}

/**
 * Comprueba en una muestra de píxeles si el lienzo tiene algo dibujado.
 * @param {HTMLCanvasElement} layer
 */
function isCanvasPainted (layer) {
  const sample = document.createElement('canvas')
  sample.width = 64
  sample.height = 64

  const context = sample.getContext('2d', { willReadFrequently: true })
  context.drawImage(layer, 0, 0, sample.width, sample.height)

  const { data } = context.getImageData(0, 0, sample.width, sample.height)
  for (let i = 3; i < data.length; i += 4) {
    if (data[i]) return true
  }
  return false
}

/**
 * El gráfico suele ser transparente: se usa el primer fondo que haya detrás. Si es un degradado (como en Quotex), su
 * primer color.
 * @param {Element} element
 */
function getChartBackground (element) {
  for (let current = element; current; current = current.parentElement) {
    const { backgroundColor, backgroundImage } = getComputedStyle(current)
    const gradientColor = backgroundImage.includes('gradient') && backgroundImage.match(/rgba?\([^)]+\)|#[\da-f]{3,8}/i)?.[0]

    if (gradientColor) return gradientColor
    if (backgroundColor && !/transparent|rgba\(.*,\s*0\)$/.test(backgroundColor)) return backgroundColor
  }

  return getUiTheme() === 'light' ? '#ffffff' : '#13161d'
}

/**
 * Une el gráfico y una franja con los datos de la operación.
 * @param {HTMLCanvasElement} chart
 * @param {ClosedTrade} trade
 * @param {number} closedAt
 * @returns {Promise<Blob | null>}
 */
function composeScreenshot (chart, trade, closedAt) {
  const scale = window.devicePixelRatio
  const light = getUiTheme() === 'light'
  const colors = {
    bg: light ? '#f8f9fb' : '#13161d',
    border: light ? '#d3d8e0' : '#2b313d',
    text: light ? '#151922' : '#eef1f5',
    soft: light ? '#525c6c' : '#a3adbc',
    up: light ? '#0b7a52' : '#2fe0a0',
    down: light ? '#b5391c' : '#ff8f75'
  }
  const resultColor = { win: colors.up, loss: colors.down, draw: colors.soft }[trade.result]
  const directionColor = trade.direction === 'up' ? colors.up : colors.down

  const canvas = document.createElement('canvas')
  canvas.width = chart.width
  canvas.height = chart.height + Math.round(FOOTER_HEIGHT * scale)

  const context = canvas.getContext('2d')
  context.drawImage(chart, 0, 0)

  // A partir de aquí se dibuja en píxeles CSS
  context.scale(scale, scale)
  const width = chart.width / scale
  const top = chart.height / scale
  const padding = 16
  const font = 'system-ui, "Segoe UI", sans-serif'

  context.fillStyle = colors.bg
  context.fillRect(0, top, width, FOOTER_HEIGHT)
  context.fillStyle = colors.border
  context.fillRect(0, top, width, 1)

  context.textBaseline = 'alphabetic'

  // Izquierda: activo y dirección con importe
  context.textAlign = 'left'
  context.fillStyle = colors.text
  context.font = `600 15px ${font}`
  context.fillText(trade.asset, padding, top + 25)

  context.font = `13px ${font}`
  if (trade.direction) {
    const direction = trade.direction === 'up' ? '▲ Compra' : '▼ Venta'
    context.fillStyle = directionColor
    context.fillText(direction, padding, top + 45)
    context.fillStyle = colors.soft
    if (trade.amount) context.fillText(` · ${trade.amount}`, padding + context.measureText(direction).width, top + 45)
  } else if (trade.amount) {
    context.fillStyle = colors.soft
    context.fillText(`Invertido ${trade.amount}`, padding, top + 45)
  }

  // Derecha: resultado y hora de cierre
  context.textAlign = 'right'
  context.fillStyle = resultColor
  context.font = `700 17px ${font}`
  context.fillText(trade.profit, width - padding, top + 26)

  context.fillStyle = colors.soft
  context.font = `13px ${font}`
  context.fillText(new Date(closedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' }), width - padding, top + 45)

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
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
