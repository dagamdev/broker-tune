import puppeteer from 'puppeteer-core'
import { CHROME_PATH, PROFILE_DIR } from '../config.js'

/**
 * Abre el Chrome instalado con el perfil del monitor.
 * @param {{ show?: boolean }} [options] `show` abre una ventana visible; si no, va en segundo plano.
 */
export function launchBrowser ({ show = true } = {}) {
  return puppeteer.launch({
    executablePath: CHROME_PATH,
    userDataDir: PROFILE_DIR,
    headless: !show,
    defaultViewport: show ? null : { width: 1440, height: 900 },
    args: ['--window-size=1440,900', '--lang=en-US']
  })
}
