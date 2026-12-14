// Chrome solo carga los content scripts en las páginas que se abren después de instalar la extensión
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install' || reason === 'update') activateOpenTabs()
})

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  if (message.action === 'getData') {
    chrome.storage.local.get(null, (result) => {
      sendResponse(result)
    })

    return true
  }

  if (message.action === 'updateTheme') {
    chrome.storage.local.get([`theme`], ({theme}) => {
      if (theme !== message.theme) {
        chrome.storage.local.set({['theme']: message.theme})
      }
    })

    return true
  }

  if (message.action === 'updateData') {
    chrome.storage.local.set(message.data, sendResponse)

    return true
  }
})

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
