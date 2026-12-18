// Trazos sobre una cuadrícula de 24 px
const ICONS = {
  moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z',
  sentiment: 'M6 4v16M18 4v16M6 9h12M6 15h12',
  swap: 'M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  pointer: 'M5 3l14 8-6 2-3 6z',
  hourglass: 'M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  percent: 'M19 5L5 19M9 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM19 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  arrowUp: 'M12 19V6M6 12l6-6 6 6',
  arrowDown: 'M12 5v13M6 12l6 6 6-6',
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  sliders: 'M4 7h9M19 7h1M4 17h1M11 17h9M18 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM10 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  horizontalLine: 'M3 12h18M3 9v6M21 9v6',
  verticalLine: 'M12 3v18M9 3h6M9 21h6',
  trendLine: 'M5 19L19 5M7 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM21 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  ray: 'M4 20L20 4M20 11V4h-7M6 20a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  fibonacci: 'M3 4h18M3 10h18M3 14.5h18M3 20h18',
  eraser: 'M10 20h10M14.5 4.5l5 5L10 19H6l-2.5-2.5zM9 10l5 5',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z',
  warning: 'M12 3.5L2.5 20h19zM12 10v4.5M12 17.5v.01'
}

/**
 * @param {keyof typeof ICONS} name
 */
function createIcon (name) {
  return `<svg class="bt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`
}

/**
 * @param {number} size
 */
function createLogo (size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" rx="3.5" fill="#2fe0a0"/><rect x="3" y="7" width="4" height="6" rx="1" fill="#07251a"/><rect x="9" y="3" width="4" height="8" rx="1" fill="#07251a"/></svg>`
}
