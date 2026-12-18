/**
 * Comprobaciones que se ejecutan dentro de la página del broker. Cada función se pasa a `page.evaluate`, así que no
 * puede usar nada de fuera de ella.
 */

/**
 * @param {string[]} queries
 * @returns {boolean[]} Si cada selector encuentra algo
 */
export function queryAll (queries) {
  return queries.map(query => {
    try {
      return Boolean(document.querySelector(query))
    } catch {
      return false
    }
  })
}

/**
 * Pulsa el elemento número `index` del selector.
 * @param {string} query
 * @param {number} index
 */
export function clickElement (query, index) {
  const element = document.querySelectorAll(query)[index]
  element?.click()
  return Boolean(element)
}

export function pressOutside () {
  document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
}

/**
 * Busca en la página cada selector de una hoja de estilos de la extensión. Los anidados con `&` dependen de un estado
 * del elemento padre y se omiten, igual que las clases de las funciones, que pone la extensión en el body.
 * @param {string} css
 * @param {string[]} featureClasses
 * @returns {{ selector: string, found: boolean, invalid?: boolean }[]}
 */
export function checkCssSelectors (css, featureClasses) {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(css)

  /** @param {string} text */
  const splitList = text => {
    const parts = []
    let depth = 0, current = ''

    for (const char of text) {
      if (char === '(') depth++
      if (char === ')') depth--
      if (char === ',' && depth === 0) {
        parts.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }

    return [...parts, current.trim()]
  }

  const featureClass = new RegExp(`\\.(${featureClasses.join('|')})(?![\\w-])`, 'g')
  const compoundFeature = new RegExp(`\\.(${featureClasses.join('|')})[.#\\[:]`)
  const results = new Map()

  /** @param {CSSRuleList} rules */
  const walk = rules => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        for (const selector of splitList(rule.selectorText)) {
          // Con `&`, o pegado a la clase de una función (`.deepDarkMode[class*=…]`), depende del estado del padre o del
          // body. Los de `.bt-` son de la propia extensión.
          if (selector.includes('&') || compoundFeature.test(selector) || selector.includes('.bt-') || results.has(selector)) continue

          // Sin las clases de las funciones ni los estados (:hover, ::after…), que no se pueden buscar
          const query = selector.replace(featureClass, '').replace(/::?[\w-]+(\([^()]*\))?/g, '').trim()
          if (!query) continue

          try {
            results.set(selector, { selector, found: Boolean(document.querySelector(query)) })
          } catch {
            results.set(selector, { selector, found: false, invalid: true })
          }
        }
      }

      if (rule.cssRules) walk(rule.cssRules)
    }
  }

  walk(sheet.cssRules)
  return [...results.values()]
}
