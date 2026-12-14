/**
 * Busca un elemento y, si aún no existe, lo reintenta cada 500 ms.
 * @param {string} query
 * @param {number} [attempts]
 * @param {number} [index] Posición entre todos los elementos que coinciden.
 */
async function findElement (query, attempts = 1000, index) {
  for (let count = 0; count < attempts; count++) {
    const element = index ? document.querySelectorAll(query)[index] : document.querySelector(query)

    if (element) return element

    await new Promise(resolve => setTimeout(resolve, 500))
  }
}

/**
 * @param {string} query
 * @param {number} [attempts]
 * @param {number} [index]
 */
async function findAndClick (query, attempts, index) {
  const element = await findElement(query, attempts, index)

  if (element) {
    element.click()
    return element
  }
}

/**
 * Devuelve el propio nodo si coincide con el selector o, si no, su primer descendiente que coincida.
 * @param {HTMLElement} node
 * @param {string} query
 * @returns {HTMLElement | null}
 */
function matchOrFind (node, query) {
  return node.matches(query) ? node : node.querySelector(query)
}

function isFullscreen () {
  return Math.round(window.innerHeight * window.devicePixelRatio) >= screen.height
}
