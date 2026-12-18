import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { ROOT } from '../config.js'

/**
 * Carga los brokers de la extensión (configuración, selectores y `checks`) igual que el navegador: los scripts
 * comparten un mismo ámbito global. Así el monitor usa siempre los mismos selectores que la extensión.
 */
export function loadBrokers () {
  const context = vm.createContext({ console })
  const run = file => vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), context, { filename: file })

  run('brokers/registry.js')

  for (const id of fs.readdirSync(path.join(ROOT, 'brokers'))) {
    const folder = path.join('brokers', id)
    if (!fs.statSync(path.join(ROOT, folder)).isDirectory()) continue

    run(path.join(folder, 'config.js'))
    run(path.join(folder, 'selectors.js'))
  }

  /** @type {{ BROKERS: Record<string, any>, resolveSelector: (selectors: object, path: string) => string | undefined }} */
  return vm.runInContext('({ BROKERS, resolveSelector })', context)
}

/**
 * @param {string} brokerId
 */
export function readBrokerCss (brokerId) {
  return fs.readFileSync(path.join(ROOT, 'brokers', brokerId, 'styles.css'), 'utf8')
}
