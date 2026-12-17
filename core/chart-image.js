/**
 * Imagen del gráfico con una cabecera: iconos y nombre del activo, temporalidad, payout, indicadores y hora. La usan
 * "Copiar gráfico" del menú y las capturas de operaciones.
 *
 * Solo se copian los lienzos del gráfico, así que lo que la página pone encima en HTML (etiquetas, avisos, menús) no
 * sale. Los nombres de los indicadores son HTML: se leen de la página y van en la cabecera.
 *
 * @typedef {Object} ChartInfo
 * @property {string} asset
 * @property {string} timeframe
 * @property {string} payout
 * @property {string[]} indicators
 * @property {HTMLCanvasElement} [icons] Iconos del activo ya dibujados, a la escala de la pantalla.
 */

const IMAGE_FONT = 'system-ui, "Segoe UI", sans-serif'

// Medidas de la cabecera, en píxeles CSS
const HEADER = { padding: 16, top: 14, titleRow: 26, row: 20, bottom: 10, iconHeight: 22 }

/**
 * Contenedor del gráfico que hay en ese punto de la ventana. Se mira por posición y no por el elemento pulsado, porque
 * encima del gráfico suele haber etiquetas y líneas en HTML.
 * @param {number} x
 * @param {number} y
 * @returns {Element | undefined}
 */
function findChartAt (x, y) {
  return [...document.querySelectorAll(selectors.chartInfo.chart)].find(chart => {
    const { left, right, top, bottom } = chart.getBoundingClientRect()
    return x >= left && x <= right && y >= top && y <= bottom
  })
}

/**
 * Captura un gráfico y le añade la cabecera.
 * @param {Element} [container] Sin él, el primer gráfico de la página.
 * @param {ClosedTrade} [trade] Si es la captura de una operación, sus datos.
 * @returns {Promise<Blob>}
 */
async function createChartImage (container = document.querySelector(selectors.chartInfo.chart), trade) {
  const chart = container && await captureChart(container)
  if (!chart) throw new Error('No se pudo capturar el gráfico')

  return composeChartImage(chart, await readChartInfo(container), Date.now(), trade)
}

/**
 * Copia el gráfico tal como se ve, con todos sus lienzos.
 *
 * Los gráficos WebGL (los de los dos brokers) borran su imagen después de mostrarla, así que hay que leerla dentro de
 * requestAnimationFrame, justo después de que la página la dibuje. Si aún sale vacía, se reintenta en el siguiente.
 * @param {Element} container
 * @returns {Promise<HTMLCanvasElement | undefined>}
 */
async function captureChart (container) {
  // En una pestaña oculta requestAnimationFrame no se ejecuta
  if (document.hidden) return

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
 * Datos del gráfico. Se buscan primero dentro de su `scope` (en Pocket Option puede haber varios gráficos) y si no, en
 * toda la página.
 * @param {Element} container
 * @returns {Promise<ChartInfo>}
 */
async function readChartInfo (container) {
  const { scope, assetIcons, assetName, timeframe, payout, indicator, indicatorName, indicatorParams } = selectors.chartInfo
  const root = (scope && container.closest(scope)) || document
  const find = query => root.querySelector(query) ?? document.querySelector(query)
  const text = query => find(query)?.textContent.trim() ?? ''

  const indicators = [...root.querySelectorAll(indicator)].map(element => {
    const name = (indicatorName && element.querySelector(indicatorName)?.textContent.trim()) || element.textContent.trim()
    const params = indicatorParams ? [...element.querySelectorAll(indicatorParams)].map(param => param.textContent.trim()) : []
    return [name, ...params].join(' ')
  })

  return {
    asset: text(assetName),
    timeframe: text(timeframe),
    // Sin signo: '+92%' → '92%'
    payout: text(payout).replace(/^\+/, ''),
    indicators: [...new Set(indicators.filter(Boolean))],
    icons: await renderAssetIcons(find(assetIcons))
  }
}

/**
 * Dibuja los iconos del activo tal como se ven en la página. Admite SVG en línea (Quotex), sprites con background-image
 * (Pocket Option) e imágenes. Las imágenes de otro dominio se omiten, porque impedirían exportar la captura.
 * @param {Element | null} wrapper
 * @returns {Promise<HTMLCanvasElement | undefined>}
 */
async function renderAssetIcons (wrapper) {
  const box = wrapper?.getBoundingClientRect()
  // Oculto, por ejemplo en la vista Solo gráfico de Quotex, que esconde el panel donde están
  if (!box?.width || !box.height) return

  const scale = window.devicePixelRatio
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(box.width * scale)
  canvas.height = Math.round(box.height * scale)

  const context = canvas.getContext('2d')
  context.scale(scale, scale)

  for (const element of [wrapper, ...wrapper.querySelectorAll('*')]) {
    // Las partes de un SVG se dibujan con él
    if (element.ownerSVGElement) continue

    const rect = element.getBoundingClientRect()
    if (!rect.width || !rect.height) continue

    const area = { x: rect.left - box.left, y: rect.top - box.top, width: rect.width, height: rect.height }

    try {
      if (element instanceof SVGSVGElement) await drawSvg(context, element, area)
      else if (element instanceof HTMLImageElement) drawSameOriginImage(context, element, element.currentSrc, area)
      else await drawBackground(context, element, area)
    } catch (error) {
      console.warn('BrokerTune: no se pudo dibujar un icono del activo', error)
    }
  }

  return canvas
}

/**
 * @param {CanvasRenderingContext2D} context
 * @param {SVGSVGElement} svg
 * @param {{ x: number, y: number, width: number, height: number }} area
 */
async function drawSvg (context, svg, area) {
  const copy = /** @type {SVGSVGElement} */ (svg.cloneNode(true))
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', String(area.width))
  copy.setAttribute('height', String(area.height))

  // Un SVG convertido en imagen no puede leer otros archivos: los <use> se sustituyen por lo que enlazan
  for (const use of copy.querySelectorAll('use')) {
    const target = await findSvgSymbol(use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '')
    if (!target) continue

    const inline = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const viewBox = target.getAttribute('viewBox')
    if (viewBox) inline.setAttribute('viewBox', viewBox)
    inline.innerHTML = target.innerHTML
    use.replaceWith(inline)
  }

  // Sin viewBox, el contenido no se escala al tamaño del icono
  if (!copy.getAttribute('viewBox') && copy.children.length === 1 && copy.firstElementChild.getAttribute('viewBox')) {
    copy.setAttribute('viewBox', copy.firstElementChild.getAttribute('viewBox'))
  }

  const image = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`)
  context.drawImage(image, area.x, area.y, area.width, area.height)
}

/** Archivos de sprites SVG ya descargados, por URL. @type {Map<string, Promise<Document | undefined>>} */
const svgSprites = new Map()

/**
 * Elemento al que apunta un `<use>`: de la propia página (`#id`) o de un archivo de sprites del mismo dominio, como
 * `/profile/images/flags.svg#flag-chf` en Quotex. Al venir de la caché del navegador, la descarga es inmediata.
 * @param {string} href
 * @returns {Promise<Element | null | undefined>}
 */
async function findSvgSymbol (href) {
  const [path, id] = href.split('#')
  if (!id) return
  if (!path) return document.getElementById(id)
  if (!isSameOrigin(path)) return

  const url = new URL(path, location.href).href
  if (!svgSprites.has(url)) {
    svgSprites.set(url, fetch(url)
      .then(response => response.text())
      .then(text => new DOMParser().parseFromString(text, 'image/svg+xml'))
      .catch(() => undefined))
  }

  return (await svgSprites.get(url))?.getElementById(id)
}

/**
 * Dibuja el fondo de un elemento, que puede ser un trozo de un sprite.
 * @param {CanvasRenderingContext2D} context
 * @param {Element} element
 * @param {{ x: number, y: number, width: number, height: number }} area
 */
async function drawBackground (context, element, area) {
  const style = getComputedStyle(element)
  const url = style.backgroundImage.match(/url\("?(.+?)"?\)/)?.[1]
  if (!url || !isSameOrigin(url)) return

  const image = await loadImage(url)
  const [width, height] = getBackgroundSize(style.backgroundSize, image, area)
  const [x, y] = style.backgroundPosition.split(' ').map((value, i) => {
    const free = i ? area.height - height : area.width - width
    return value.endsWith('%') ? free * parseFloat(value) / 100 : parseFloat(value) || 0
  })

  context.save()
  context.beginPath()
  context.roundRect(area.x, area.y, area.width, area.height, parseFloat(style.borderRadius) || 0)
  context.clip()
  context.drawImage(image, area.x + x, area.y + (y ?? 0), width, height)
  context.restore()
}

/**
 * @param {string} size Valor calculado de background-size.
 * @param {HTMLImageElement} image
 * @param {{ width: number, height: number }} area
 * @returns {[number, number]}
 */
function getBackgroundSize (size, image, area) {
  const ratio = image.naturalWidth / image.naturalHeight

  if (size === 'cover' || size === 'contain') {
    const fitWidth = (size === 'cover') === (area.width / area.height > ratio)
    return fitWidth ? [area.width, area.width / ratio] : [area.height * ratio, area.height]
  }

  const [width, height = 'auto'] = size.split(' ')
  const toPixels = (value, total) => value.endsWith('%') ? total * parseFloat(value) / 100 : parseFloat(value)
  const w = width === 'auto' ? undefined : toPixels(width, area.width)
  const h = height === 'auto' ? undefined : toPixels(height, area.height)

  return [w ?? (h ? h * ratio : image.naturalWidth), h ?? (w ? w / ratio : image.naturalHeight)]
}

/**
 * @param {CanvasRenderingContext2D} context
 * @param {CanvasImageSource} image
 * @param {string} url
 * @param {{ x: number, y: number, width: number, height: number }} area
 */
function drawSameOriginImage (context, image, url, area) {
  if (isSameOrigin(url)) context.drawImage(image, area.x, area.y, area.width, area.height)
}

/**
 * @param {string} url
 */
function isSameOrigin (url) {
  const { origin, protocol } = new URL(url, location.href)
  return origin === location.origin || protocol === 'data:'
}

/**
 * @param {string} url
 * @returns {Promise<HTMLImageElement>}
 */
async function loadImage (url) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

/**
 * Une la cabecera y el gráfico.
 *
 * Fila 1: iconos, activo, temporalidad y payout; a la derecha, el resultado de la operación o la hora.
 * Fila 2 (operaciones): dirección e importe; a la derecha, la hora.
 * Fila 3: indicadores, si hay.
 * @param {HTMLCanvasElement} chart
 * @param {ChartInfo} info
 * @param {number} timestamp
 * @param {ClosedTrade} [trade]
 * @returns {Promise<Blob>}
 */
function composeChartImage (chart, info, timestamp, trade) {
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

  const { padding } = HEADER
  const width = chart.width / scale
  const headerHeight = HEADER.top + HEADER.titleRow + (trade ? HEADER.row : 0) + (info.indicators.length ? HEADER.row : 0) + HEADER.bottom

  const canvas = document.createElement('canvas')
  canvas.width = chart.width
  canvas.height = chart.height + Math.round(headerHeight * scale)

  const context = canvas.getContext('2d')
  context.drawImage(chart, 0, Math.round(headerHeight * scale))

  // A partir de aquí se dibuja en píxeles CSS
  context.scale(scale, scale)
  context.fillStyle = colors.bg
  context.fillRect(0, 0, width, headerHeight)
  context.fillStyle = colors.border
  context.fillRect(0, headerHeight - 1, width, 1)

  const time = new Date(timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' })
  const right = trade ? trade.profit : time
  let y = HEADER.top + HEADER.titleRow - 8

  // Derecha de la fila 1, primero, para saber cuánto sitio queda a la izquierda
  context.textAlign = 'right'
  context.font = trade ? `700 17px ${IMAGE_FONT}` : `13px ${IMAGE_FONT}`
  context.fillStyle = trade ? { win: colors.up, loss: colors.down, draw: colors.soft }[trade.result] : colors.soft
  context.fillText(right, width - padding, y)
  const leftLimit = width - padding * 2 - context.measureText(right).width - 12

  // Iconos
  context.textAlign = 'left'
  let x = padding
  if (info.icons) {
    const iconWidth = info.icons.width / info.icons.height * HEADER.iconHeight
    context.drawImage(info.icons, x, HEADER.top + (HEADER.titleRow - HEADER.iconHeight) / 2 - 1, iconWidth, HEADER.iconHeight)
    x += iconWidth + 9
  }

  // Activo, temporalidad y payout
  context.font = `600 15px ${IMAGE_FONT}`
  context.fillStyle = colors.text
  const asset = fitText(context, info.asset || trade?.asset || '', leftLimit - x)
  context.fillText(asset, x, y)
  x += context.measureText(asset).width

  const details = [info.timeframe, info.payout].filter(Boolean).map(value => ` · ${value}`).join('')
  context.font = `13px ${IMAGE_FONT}`
  context.fillStyle = colors.soft
  context.fillText(fitText(context, details, leftLimit - x), x, y)

  if (trade) {
    y += HEADER.row
    drawTradeRow(context, trade, info, colors, y)

    context.textAlign = 'right'
    context.font = `13px ${IMAGE_FONT}`
    context.fillStyle = colors.soft
    context.fillText(time, width - padding, y)
    context.textAlign = 'left'
  }

  if (info.indicators.length) {
    y += HEADER.row
    context.font = `12px ${IMAGE_FONT}`
    context.fillStyle = colors.soft
    context.fillText(fitText(context, info.indicators.join(' · '), width - padding * 2), padding, y)
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No se pudo crear la imagen')), 'image/png')
  })
}

/**
 * Dirección e importe. Si la operación es de otro activo que el del gráfico (o un resumen de varias), también su nombre.
 * @param {CanvasRenderingContext2D} context
 * @param {ClosedTrade} trade
 * @param {ChartInfo} info
 * @param {Record<string, string>} colors
 * @param {number} y
 */
function drawTradeRow (context, trade, info, colors, y) {
  const parts = []

  if (trade.asset !== info.asset) parts.push([trade.asset, colors.text])
  if (trade.direction) parts.push([trade.direction === 'up' ? '▲ Compra' : '▼ Venta', trade.direction === 'up' ? colors.up : colors.down])
  if (trade.amount) parts.push([trade.direction ? trade.amount : `Invertido ${trade.amount}`, colors.soft])

  context.font = `13px ${IMAGE_FONT}`
  let x = HEADER.padding

  parts.forEach(([text, color], i) => {
    const piece = i ? ` · ${text}` : text
    context.fillStyle = color
    context.fillText(piece, x, y)
    x += context.measureText(piece).width
  })
}

/**
 * Recorta un texto con puntos suspensivos para que quepa.
 * @param {CanvasRenderingContext2D} context
 * @param {string} text
 * @param {number} maxWidth
 */
function fitText (context, text, maxWidth) {
  if (context.measureText(text).width <= maxWidth) return text

  let end = text.length
  while (end > 0 && context.measureText(`${text.slice(0, end)}…`).width > maxWidth) end--
  return end ? `${text.slice(0, end)}…` : ''
}

/**
 * Copia el gráfico al portapapeles. Se llama desde el clic en el menú: la escritura empieza en ese momento, aunque la
 * imagen llegue después, para que el navegador la permita.
 * @param {Element} container
 */
function copyChartImage (container) {
  const image = createChartImage(container)

  navigator.clipboard.write([new ClipboardItem({ 'image/png': image })])
    .then(() => notifyMessage('Gráfico copiado', 'up'))
    .catch(error => {
      console.warn('BrokerTune: no se pudo copiar el gráfico', error)
      notifyMessage('No se pudo copiar el gráfico', 'down')
    })
}
