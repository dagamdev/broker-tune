/**
 * Herramientas de dibujo del menú. `id` es su `data-type` en el menú de dibujos de Pocket Option, que no depende del
 * idioma. Al elegir una, Pocket Option la dibuja en el precio actual y luego se puede arrastrar.
 */
const DRAW_TOOLS = [
  { icon: 'horizontalLine', name: 'Línea horizontal', id: '0' },
  { icon: 'verticalLine', name: 'Línea vertical', id: '1' },
  { icon: 'trendLine', name: 'Línea de tendencia', id: '5' },
  { icon: 'ray', name: 'Rayo', id: '2' },
  { icon: 'fibonacci', name: 'Retroceso de Fibonacci', id: '3' }
]

extendBroker('pocket-option', {
  contextMenu: {
    // Como en Quotex, se abre en cualquier parte de la sala de operaciones
    isTarget: target => Boolean(target.closest(selectors.advancedContextMenu.tradeRoom)),
    drawTools: DRAW_TOOLS,

    selectDrawTool (id) {
      return useDrawingsMenu(`${selectors.advancedContextMenu.drawItem}[data-type="${id}"]`, 'advancedContextMenu.drawItem')
    },

    clearDrawings () {
      return useDrawingsMenu(selectors.advancedContextMenu.clearButton)
    },

    async openSettings () {
      const options = { feature: 'advancedContextMenu', attempts: 10 }
      const menuButton = await findChecked('profileMenu.menuButton', options)
      menuButton?.click()
      if (menuButton) (await findChecked('profileMenu.settingsButton', options))?.click()
    }
  }
})

/**
 * Pulsa una opción del menú de dibujos. Si estaba cerrado, lo abre y lo vuelve a cerrar.
 * @param {string} optionQuery
 * @param {string} [checkedPath] Ruta de `selectors` que se anota si la opción no aparece
 */
async function useDrawingsMenu (optionQuery, checkedPath) {
  const { drawMenu } = selectors.advancedContextMenu
  const wasOpen = Boolean(document.querySelector(drawMenu))

  if (!wasOpen) (await findChecked('advancedContextMenu.drawButton', { attempts: 4 }))?.click()

  // Borrar dibujos no aparece si no hay ninguno, así que no se anota
  const option = await findElement(optionQuery, 4)
  option?.click()
  if (checkedPath) reportSelector('advancedContextMenu', checkedPath, Boolean(option))

  // Pocket Option cierra sus menús al pulsar fuera de ellos, no con su propio botón
  if (!wasOpen) document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
}
