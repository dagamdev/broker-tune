import { execFile } from 'node:child_process'
import path from 'node:path'

/**
 * Muestra una notificación de Windows. Si falla, solo lo indica en la consola.
 * @param {string} title
 * @param {string} message
 */
export function notify (title, message) {
  const script = path.join(import.meta.dirname, 'notify.ps1')

  return new Promise(resolve => {
    execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, title, message], error => {
      if (error) console.error(`No se pudo mostrar la notificación: ${error.message}`)
      resolve()
    })
  })
}
