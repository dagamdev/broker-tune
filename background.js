importScripts('news/releases.js')

// Chrome solo carga los content scripts en las páginas que se abren después de instalar la extensión
chrome.runtime.onInstalled.addListener(({ reason, previousVersion }) => {
  if (reason === 'install' || reason === 'update') activateOpenTabs()
  if (reason !== 'update') return

  // Quien tenía Quotex tools (hasta la 2.x) verá una vez en el popup el aviso del cambio de nombre, que ya cuenta lo nuevo
  if (parseInt(previousVersion) < 3) {
    chrome.storage.local.set({ 'popup.showRename': true })
    return
  }

  const release = getCurrentRelease()
  if (release && release.version !== previousVersion) {
    chrome.storage.local.set({ [UNSEEN_NEWS_KEY]: release.version })
    markIcon()
  }
})

// Si un broker cambió su página y alguna función ya no encuentra lo que necesita (core/health.js), el icono lleva un "!"
// para que se note sin abrir el popup. Se revisa cada vez que arranca el service worker y cuando cambia.
updateHealthBadge()
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && Object.keys(changes).some(key => key.endsWith('.health'))) updateHealthBadge()
})

// El icono cambiado no se guarda al cerrar el navegador
chrome.runtime.onStartup.addListener(async () => {
  const { [UNSEEN_NEWS_KEY]: unseenVersion } = await chrome.storage.local.get(UNSEEN_NEWS_KEY)
  if (unseenVersion) markIcon()
})

/**
 * Añade un punto en la esquina del icono. Es más discreto que el texto del badge, que en 16 px tapa casi todo el icono.
 */
async function markIcon () {
  const imageData = {}

  for (const size of [16, 32]) {
    const response = await fetch(chrome.runtime.getURL(`icons/icon-${size}.png`))
    const bitmap = await createImageBitmap(await response.blob())
    const canvas = new OffscreenCanvas(size, size)
    const context = canvas.getContext('2d')
    const radius = size * 0.22
    const center = size - radius - size * 0.02

    context.drawImage(bitmap, 0, 0, size, size)

    // Borde del color de las velas para que el punto se distinga sobre el fondo menta
    context.beginPath()
    context.arc(center, size - center, radius + size * 0.07, 0, Math.PI * 2)
    context.fillStyle = '#07251a'
    context.fill()

    context.beginPath()
    context.arc(center, size - center, radius, 0, Math.PI * 2)
    context.fillStyle = '#ff5b45'
    context.fill()

    imageData[size] = context.getImageData(0, 0, size, size)
  }

  await chrome.action.setIcon({ imageData })
}

/**
 * Pone o quita el "!" del icono según los selectores que faltan en cada broker. Solo cuenta lo comprobado con esta
 * versión: al actualizar puede venir el arreglo.
 */
async function updateHealthBadge () {
  const version = chrome.runtime.getManifest().version
  const data = await chrome.storage.local.get(null)
  const broken = Object.entries(data).some(([key, health]) => (
    key.endsWith('.health') && health?.version === version && Object.keys(health.issues ?? {}).length > 0
  ))

  await chrome.action.setBadgeText({ text: broken ? '!' : '' })
  await chrome.action.setTitle({ title: broken ? 'BrokerTune: alguna función puede no funcionar. Abre el popup para ver cuál.' : '' })

  if (broken) {
    await chrome.action.setBadgeBackgroundColor({ color: '#ffbf47' })
    await chrome.action.setBadgeTextColor({ color: '#13161d' })
  }
}

/**
 * Activa la extensión en las pestañas del broker que ya estaban abiertas, sin recargarlas.
 */
async function activateOpenTabs () {
  for (const contentScript of chrome.runtime.getManifest().content_scripts) {
    const tabs = await chrome.tabs.query({ url: contentScript.matches })

    for (const tab of tabs) {
      // Las pestañas suspendidas se cargan de nuevo al abrirlas y no hace falta activarlas
      if (tab.discarded) continue

      await activateTab(tab.id, contentScript).catch(error => {
        console.warn('No se pudo activar la pestaña', error)
      })
    }
  }
}

/**
 * @param {number} tabId
 * @param {{ js: string[], css: string[], all_frames?: boolean }} contentScript
 */
async function activateTab (tabId, { js, css, all_frames: allFrames = false }) {
  const frames = await chrome.scripting.executeScript({
    target: { tabId, allFrames },
    func: () => location.protocol === 'https:' && typeof BROKERS === 'undefined'
  })
  // Descarta los iframes vacíos y las páginas abiertas justo durante la instalación, que ya la tienen cargada
  const frameIds = frames.filter(({ result }) => result).map(({ frameId }) => frameId)
  if (!frameIds.length) return

  const target = { tabId, frameIds }
  await chrome.scripting.insertCSS({ target, files: css })
  await chrome.scripting.executeScript({ target, files: js })
}
