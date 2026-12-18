/**
 * Abre cada broker y comprueba que siguen existiendo los selectores de la extensión: los fijos (`checks`), los de los
 * menús (`BROKER_SETTINGS.probes`) y los de `styles.css`. Si falta algo, muestra una notificación de Windows.
 *
 * Por defecto revisa los brokers sin `auto: false` en config.js. Quotex no entra: Cloudflare bloquea el Chrome
 * automatizado, y no se intenta saltar.
 *
 * Opciones:
 *   --headless             Sin ventana.
 *   --broker=<id>          Solo ese broker (quotex, pocket-option), aunque tenga `auto: false`.
 *   --keep-open            Deja la ventana abierta al terminar (por ejemplo, para cambiar el gráfico a velas).
 *   --break=<id>:<ruta>    Cambia un selector por uno que no existe, para probar el aviso.
 *   --no-notify            No muestra la notificación.
 */
import fs from 'node:fs'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { BROKER_SETTINGS, REPORTS_DIR, SETTLE_DELAY } from './config.js'
import { launchBrowser } from './lib/browser.js'
import { loadBrokers, readBrokerCss } from './lib/extension.js'
import { notify } from './lib/notify.js'
import { checkCssSelectors, clickElement, pressOutside, queryAll } from './lib/page.js'

const args = process.argv.slice(2)
const getArg = name => args.find(arg => arg.startsWith(`--${name}=`))?.split('=').slice(1).join('=')

const { BROKERS, resolveSelector } = loadBrokers()
const onlyBroker = getArg('broker')
const brokerIds = Object.keys(BROKER_SETTINGS).filter(id => onlyBroker ? id === onlyBroker : BROKER_SETTINGS[id].auto !== false)

breakSelector(getArg('break'))

/**
 * @typedef {Object} BrokerReport
 * @property {string} broker
 * @property {string} [error] La página de operar no llegó a cargar
 * @property {boolean} [loggedOut]
 * @property {boolean} [challenged] Cloudflare pidió comprobar que no es un robot
 * @property {{ feature: string, path: string, selector: string }[]} missing Selectores de la extensión que faltan
 * @property {string[]} skipped Menús que no se pudieron comprobar del todo
 * @property {{ selector: string, invalid?: boolean }[]} missingCss
 */

const browser = await launchBrowser({ show: !args.includes('--headless') })
/** @type {BrokerReport[]} */
const reports = []

try {
  for (const id of brokerIds) reports.push(await checkBroker(id))
} finally {
  if (args.includes('--keep-open') && browser.connected) {
    const page = await browser.newPage()
    await page.goto(BROKER_SETTINGS[brokerIds[0]].tradeUrl).catch(() => {})
    console.log('\nLa ventana sigue abierta. Ciérrala cuando termines.')
    await new Promise(resolve => browser.on('disconnected', resolve))
  } else {
    await browser.close()
  }
}

const failed = reports.filter(hasProblems)
printReports(reports)
saveReport(reports)

if (failed.length && !args.includes('--no-notify')) {
  await notify('BrokerTune: un broker cambió su página', failed.map(summarize).join('\n'))
}

process.exitCode = failed.length ? 1 : 0

/**
 * @param {string} brokerId
 * @returns {Promise<BrokerReport>}
 */
async function checkBroker (brokerId) {
  const broker = BROKERS[brokerId]
  const settings = BROKER_SETTINGS[brokerId]
  const report = { broker: broker.name, missing: [], skipped: [], missingCss: [] }
  const page = await browser.newPage()
  const query = path => resolveSelector(broker.selectors, path)

  console.log(`\n${broker.name}: abriendo ${settings.tradeUrl}`)

  try {
    await page.goto(settings.tradeUrl, { waitUntil: 'domcontentloaded', timeout: 60_000 })
    await page.waitForSelector(query('chartInfo.chart'), { timeout: 60_000 })
  } catch {
    if (settings.isLoggedOut?.(page.url())) {
      report.loggedOut = true
    } else if (await isChallenge(page)) {
      // No se intenta saltar
      report.challenged = true
    } else {
      report.error = `No apareció el gráfico (${page.url()})`
      await saveScreenshot(page, brokerId)
    }

    await page.close()
    return report
  }

  await sleep(SETTLE_DELAY)

  // Selectores fijos
  for (const [feature, paths] of Object.entries(broker.checks ?? {})) {
    const found = await page.evaluate(queryAll, paths.map(path => query(path) ?? ':not(*)'))
    paths.forEach((path, i) => {
      if (!found[i]) report.missing.push({ feature, path, selector: query(path) })
    })
  }

  // Menús: se abren, se comprueba lo que hay dentro y se cierran
  for (const probe of settings.probes) {
    if (probe.requires && !(await page.evaluate(queryAll, [query(probe.requires)]))[0]) {
      report.skipped.push(`${probe.name} (${probe.requiresHint})`)
      continue
    }

    for (const step of probe.steps) {
      if (step.click) {
        const clicked = await page.evaluate(clickElement, query(step.click) ?? ':not(*)', step.index ?? 0)

        if (!clicked) {
          report.missing.push({ feature: probe.feature, path: step.click, selector: query(step.click) })
          report.skipped.push(`${probe.name} (no se pudo abrir)`)
          break
        }

        await sleep(700)
      }

      for (const path of step.check ?? []) {
        try {
          await page.waitForSelector(query(path) ?? ':not(*)', { timeout: 3000 })
        } catch {
          report.missing.push({ feature: probe.feature, path, selector: query(path) })
        }
      }

      if (step.mousedown) {
        await page.evaluate(pressOutside)
        await sleep(400)
      }
    }
  }

  // Selectores de styles.css (vistas, oscuro profundo…)
  const css = await page.evaluate(checkCssSelectors, readBrokerCss(brokerId), Object.keys(broker.features))
  report.missingCss = css
    .filter(({ found, selector }) => !found && !settings.cssOptional.includes(selector))
    .map(({ selector, invalid }) => (invalid ? { selector, invalid } : { selector }))

  // Repetidos (un mismo selector en varias funciones) solo cuentan una vez
  report.missing = report.missing.filter((item, i, list) => list.findIndex(other => other.path === item.path && other.feature === item.feature) === i)

  await page.close()
  return report
}

/**
 * @param {BrokerReport} report
 */
function hasProblems (report) {
  return Boolean(report.error || report.loggedOut || report.challenged || report.missing.length || report.missingCss.length)
}

/**
 * Si la página es la verificación de Cloudflare en lugar del broker.
 * @param {import('puppeteer-core').Page} page
 */
async function isChallenge (page) {
  const text = await page.evaluate(() => `${document.title} ${document.body?.innerText.slice(0, 500)}`).catch(() => '')
  return /just a moment|security verification|verify you are human/i.test(text)
}

/**
 * Una línea por broker para la notificación.
 * @param {BrokerReport} report
 */
function summarize (report) {
  if (report.loggedOut) return `${report.broker}: pidió iniciar sesión`
  if (report.challenged) return `${report.broker}: Cloudflare bloqueó el Chrome automatizado`
  if (report.error) return `${report.broker}: ${report.error}`

  const parts = []
  if (report.missing.length) parts.push(`${report.missing.length} selector(es): ${report.missing.slice(0, 2).map(({ path }) => path).join(', ')}`)
  if (report.missingCss.length) parts.push(`${report.missingCss.length} de styles.css`)

  return `${report.broker}: ${parts.join(' · ')}`
}

/**
 * @param {BrokerReport[]} list
 */
function printReports (list) {
  for (const report of list) {
    console.log(`\n=== ${report.broker} ===`)

    if (report.skipped.length) console.log(`Sin comprobar: ${report.skipped.join('; ')}`)

    if (!hasProblems(report)) {
      console.log('Todo en orden.')
      continue
    }

    if (report.loggedOut) console.log('Pidió iniciar sesión, así que no se pudo comprobar. Revisa tradeUrl en config.js.')
    if (report.challenged) console.log('Cloudflare bloqueó el Chrome automatizado. Revisa este broker con el ⚠️ de la extensión.')
    if (report.error) console.log(report.error)

    if (report.missing.length) {
      console.log('Selectores de la extensión que faltan:')
      console.table(report.missing)
    }


    if (report.missingCss.length) {
      console.log('Selectores de styles.css que no encuentran nada (si solo existen a veces, añádelos a cssOptional):')
      report.missingCss.forEach(({ selector, invalid }) => console.log(`  ${selector}${invalid ? '  (no válido)' : ''}`))
    }
  }
}

/**
 * @param {BrokerReport[]} list
 */
function saveReport (list) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true })

  const file = path.join(REPORTS_DIR, `${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`)
  fs.writeFileSync(file, JSON.stringify(list, null, 2))
  console.log(`\nInforme: ${path.relative(process.cwd(), file)}`)
}

/**
 * Guarda cómo se veía la página cuando no cargó, para saber si fue un bloqueo, un aviso o un cambio.
 * @param {import('puppeteer-core').Page} page
 * @param {string} brokerId
 */
async function saveScreenshot (page, brokerId) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true })
  const file = path.join(REPORTS_DIR, `${brokerId}-error.png`)

  await page.screenshot({ path: file }).catch(() => {})
  console.log(`Captura: ${path.relative(process.cwd(), file)}`)
}

/**
 * Para probar el aviso: `--break=quotex:timeframeHotkeys.menuButton`.
 * @param {string | undefined} value
 */
function breakSelector (value) {
  if (!value) return

  const [brokerId, selectorPath] = value.split(':')
  const keys = selectorPath.split('.')
  const parent = keys.slice(0, -1).reduce((node, key) => node[key], BROKERS[brokerId].selectors)

  parent[keys.at(-1)] = '.brokertune-selector-roto'
  console.log(`Selector roto a propósito: ${brokerId} ${selectorPath}`)
}
