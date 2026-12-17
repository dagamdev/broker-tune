'use strict'

// Sigue el tema del sistema, porque no hay un broker del que tomarlo
const lightQuery = window.matchMedia('(prefers-color-scheme: light)')
const applyTheme = () => {
  document.body.dataset.theme = lightQuery.matches ? 'light' : 'dark'
}

applyTheme()
lightQuery.addEventListener('change', applyTheme)

const { version: installedVersion } = chrome.runtime.getManifest()

markNewsAsSeen()

document.getElementById('releases').innerHTML = RELEASES.map(release => `
  <section class="release ${release.version === installedVersion ? 'current' : ''}">
    <header>
      <h2>Versión ${release.version.replace(/\.0$/, '')}</h2>
      ${release.version === installedVersion ? '<span class="badge">Instalada</span>' : ''}
      <time datetime="${release.date}">${formatDate(release.date)}</time>
    </header>
    <ul>
      ${release.items.map(item => `
        <li>
          <span class="item-icon">${createIcon(item.icon)}</span>
          <div>
            <h3>${item.title}${(item.brokers ?? []).map(broker => `<span class="broker">${broker}</span>`).join('')}</h3>
            <p>${item.description}</p>
          </div>
        </li>
      `).join('')}
    </ul>
  </section>
`).join('')

/**
 * @param {string} date AAAA-MM-DD
 */
function formatDate (date) {
  // Mediodía, para que la zona horaria no cambie el día
  return new Date(`${date}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
}
