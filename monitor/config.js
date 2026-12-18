import path from 'node:path'

export const ROOT = path.resolve(import.meta.dirname, '..')

// Chrome instalado en Windows. Se puede cambiar con la variable de entorno CHROME_PATH.
export const CHROME_PATH = process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

// Perfil propio del monitor, para no tocar el Chrome o el Brave de siempre
export const PROFILE_DIR = path.join(import.meta.dirname, '.profile')
export const REPORTS_DIR = path.join(import.meta.dirname, 'reports')

// Espera desde que aparece el gráfico hasta comprobar, igual que core/health.js
export const SETTLE_DELAY = 5000

/**
 * Pasos para abrir un menú, comprobar lo que hay dentro y cerrarlo.
 * - `click`: ruta de `selectors` que se pulsa (con `index` si hay varios iguales).
 * - `check`: rutas que deben aparecer.
 * - `mousedown`: pulsa fuera, que es como Pocket Option cierra sus menús.
 * @typedef {{ click?: string, index?: number, check?: string[], mousedown?: boolean }} ProbeStep
 * @typedef {{ name: string, feature: string, steps: ProbeStep[], requires?: string, requiresHint?: string }} Probe
 * `requires`: ruta que debe existir para poder comprobarlo; si no, se omite y se muestra `requiresHint`.
 */

/**
 * @type {Record<string, {
 *   tradeUrl: string,
 *   auto?: boolean,
 *   isLoggedOut?: (url: string) => boolean,
 *   probes: Probe[],
 *   cssOptional: string[]
 * }>}
 */
export const BROKER_SETTINGS = {
  quotex: {
    // Cloudflare no deja pasar al Chrome automatizado, así que no entra en el recorrido normal: a Quotex lo vigila la
    // propia extensión (core/health.js). Se puede intentar con --broker=quotex.
    auto: false,
    tradeUrl: 'https://quotex.com/en/demo-trade',
    isLoggedOut: url => /sign-in|sign-up/.test(url),
    probes: [
      {
        name: 'Menú de temporalidades',
        feature: 'timeframeHotkeys',
        steps: [
          { click: 'timeframeHotkeys.menuButton' },
          { check: ['timeframeHotkeys.options', 'timeframeHotkeys.activeOption'] },
          { click: 'timeframeHotkeys.menuButton' }
        ]
      },
      {
        name: 'Panel de dibujos',
        feature: 'advancedContextMenu',
        steps: [
          { click: 'advancedContextMenu.drawButton' },
          { check: ['advancedContextMenu.drawItem', 'advancedContextMenu.clearButton'] },
          { click: 'advancedContextMenu.drawButton' }
        ]
      },
      {
        name: 'Ajustes (temas)',
        feature: 'deepDarkMode',
        steps: [
          { click: 'sidebarButtons', index: 2 },
          { check: ['deepDarkMode.themeOptions'] },
          { click: 'sidebarButtons', index: 2 }
        ]
      }
    ],
    // Selectores de styles.css que solo existen a veces (menús abiertos, avisos…): no cuentan como fallo
    cssOptional: []
  },
  'pocket-option': {
    // La demo QT: sin iniciar sesión Pocket Option abre una de invitado que, a diferencia de try-demo, tiene menú de
    // usuario y favoritos
    tradeUrl: 'https://pocketoption.com/en/cabinet/demo-quick-high-low/',
    isLoggedOut: url => /\/(login|register)|try-demo/.test(url),
    probes: [
      {
        name: 'Menú de temporalidades',
        feature: 'timeframeHotkeys',
        requires: 'timeframeHotkeys.timeframeLabel',
        requiresHint: 'el gráfico es de línea; ejecuta pnpm check --keep-open y ponlo en velas',
        steps: [
          { click: 'timeframeHotkeys.menuButton' },
          { check: ['timeframeHotkeys.options', 'timeframeHotkeys.activeOption'] },
          { mousedown: true }
        ]
      },
      {
        name: 'Menú de dibujos',
        feature: 'advancedContextMenu',
        steps: [
          { click: 'advancedContextMenu.drawButton' },
          { check: ['advancedContextMenu.drawMenu', 'advancedContextMenu.drawItem'] },
          { mousedown: true }
        ]
      },
      {
        name: 'Menú de usuario (temas)',
        feature: 'deepDarkMode',
        steps: [
          { click: 'profileMenu.menuButton' },
          { check: ['profileMenu.settingsButton'] },
          { click: 'profileMenu.settingsButton' },
          { check: ['profileMenu.themeButton'] },
          { click: 'profileMenu.themeButton' },
          { check: ['profileMenu.themeOptions', 'profileMenu.closeButton'] },
          { click: 'profileMenu.closeButton' }
        ]
      }
    ],
    cssOptional: []
  }
}
