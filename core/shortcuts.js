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
  return key !== '0' && !isNaN(+key)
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
 * Alt + número cambia la temporalidad. Si el menú está cerrado, antes lo abre.
 * @param {KeyboardEvent} ev
 */
async function handleTimeframeShortcut (ev) {
  if (!isIndexKey(ev)) return

  ev.preventDefault()

  const { menuButton, options } = selectors.timeframeHotkeys
  const index = +ev.key - 1
  const timeframe = await findAndClick(options, 1, index)

  if (!timeframe) {
    await findAndClick(menuButton)
    await findAndClick(options, 30, index)
  }
}
