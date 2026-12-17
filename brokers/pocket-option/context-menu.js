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
      return useDrawingsMenu(`${selectors.advancedContextMenu.drawItem}[data-type="${id}"]`)
    },

    clearDrawings () {
      return useDrawingsMenu(selectors.advancedContextMenu.clearButton)
    },

    async openSettings () {
      const { menuButton, settingsButton } = selectors.profileMenu
      if (await findAndClick(menuButton, 10)) await findAndClick(settingsButton, 10)
    }
  }
})

/**
 * Pulsa una opción del menú de dibujos. Si estaba cerrado, lo abre y lo vuelve a cerrar.
 * @param {string} optionQuery
 */
async function useDrawingsMenu (optionQuery) {
  const { drawButton, drawMenu } = selectors.advancedContextMenu
  const wasOpen = Boolean(document.querySelector(drawMenu))

  if (!wasOpen) await findAndClick(drawButton, 10)

  // Borrar dibujos no aparece si no hay ninguno
  await findAndClick(optionQuery, 4)

  // Pocket Option cierra sus menús al pulsar fuera de ellos, no con su propio botón
  if (!wasOpen) document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
}
