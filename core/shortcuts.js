/**
 * @param {KeyboardEvent} ev
 */
function keydownEvent (ev) {
  if (featureStates.keyboardShortcuts && ev.ctrlKey) handleAssetShortcut(ev)
  if (featureStates.timeframeHotkeys && ev.altKey) handleTimeframeShortcut(ev)
}

/**
 * @param {KeyboardEvent} ev
 */
function isIndexKey ({ key }) {
  return /^[1-9]$/.test(key)
}

/**
 * Ctrl + número abre ese activo; Ctrl + flecha abre el anterior o el siguiente.
 * @param {KeyboardEvent} ev
 */
function handleAssetShortcut (ev) {
  // Las flechas solo sirven en los brokers que indican cuál es el activo abierto
  const step = activeBroker.isActiveAsset && { ArrowLeft: -1, ArrowRight: 1 }[ev.key]
  if (!step && !isIndexKey(ev)) return

  ev.preventDefault()

  const assets = [...document.querySelectorAll(selectors.keyboardShortcuts.openAssets)]

  if (!step) {
    assets[+ev.key - 1]?.click()
    return
  }

  const nextIndex = assets.findIndex(asset => activeBroker.isActiveAsset(asset)) + step

  if (nextIndex < 0) assets.at(-1)?.click()
  else if (nextIndex >= assets.length) assets[0]?.click()
  else assets[nextIndex].click()
}

/**
 * Alt + número cambia la temporalidad; Alt + flecha pasa a la anterior o a la siguiente. Si el menú está cerrado,
 * antes lo abre.
 * @param {KeyboardEvent} ev
 */
async function handleTimeframeShortcut (ev) {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]
  if (!step && !isIndexKey(ev)) return

  // También evita que Alt + flecha vuelva a la página anterior del navegador
  ev.preventDefault()

  const { options, activeOption } = selectors.timeframeHotkeys
  const wasOpen = Boolean(document.querySelector(options))

  if (!wasOpen) {
    const button = await findChecked('timeframeHotkeys.menuButton', { attempts: 4 })
    button?.click()
    if (!button || !await findTimeframeOptions()) return
  }

  const timeframes = [...document.querySelectorAll(options)]
  // Solo la opción o su padre directo: en Quotex el botón del menú, que contiene las opciones, usa la misma clase
  const activeIndex = timeframes.findIndex(option => option.matches(activeOption) || option.parentElement.matches(activeOption))
  reportSelector('timeframeHotkeys', 'timeframeHotkeys.activeOption', activeIndex >= 0)

  // Con flechas, en los extremos se queda donde está
  const index = step ? Math.min(Math.max(activeIndex + step, 0), timeframes.length - 1) : +ev.key - 1
  if (!step || activeIndex >= 0) timeframes[index]?.click()

  if (!wasOpen) await closeTimeframeMenu()
}

/**
 * Espera a que aparezcan las opciones del menú de temporalidades. Si el broker solo las muestra con velas y el gráfico
 * es de línea, no es un fallo y no se anota.
 */
async function findTimeframeOptions () {
  const { options, timeframeLabel } = selectors.timeframeHotkeys
  if (timeframeLabel && !document.querySelector(timeframeLabel)) return findElement(options, 6)

  return findChecked('timeframeHotkeys.options')
}

/**
 * Cierra el menú de temporalidades si sigue abierto. Pocket Option lo cierra al pulsar fuera; Quotex, con su botón.
 */
async function closeTimeframeMenu () {
  const { menuButton, options } = selectors.timeframeHotkeys
  const isOpen = async () => {
    await new Promise(resolve => setTimeout(resolve, 100))
    return Boolean(document.querySelector(options))
  }

  if (!await isOpen()) return
  document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))

  if (await isOpen()) document.querySelector(menuButton)?.click()
}
