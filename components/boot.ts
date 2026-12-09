import runSite from './site-script'

const loaded = new Map<string, Promise<void>>()

function loadScript(src: string) {
  if (!loaded.has(src)) {
    loaded.set(
      src,
      new Promise((resolve, reject) => {
        const el = document.createElement('script')
        el.src = src
        el.onload = () => resolve()
        el.onerror = () => reject(new Error(`Could not load ${src}`))
        document.body.appendChild(el)
      }),
    )
  }
  return loaded.get(src)!
}

/** Small behaviours the static pages wrote as inline attributes. */
function wireAttributes() {
  document.querySelectorAll<HTMLImageElement>('img[data-remove-on-error]').forEach((img) => {
    if (img.complete && !img.naturalWidth) img.remove()
    else img.addEventListener('error', () => img.remove())
  })
  document
    .querySelectorAll<HTMLFormElement>('form[data-no-submit]')
    .forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()))
}

/**
 * Runs a page's scripts in the same order the static site did:
 * vendor files one after another, then the page's own script, then the shared header script.
 */
export function boot(run: () => void, vendor: string[] = []) {
  let cancelled = false
  ;(async () => {
    for (const src of vendor) await loadScript(src)
    if (cancelled) return
    wireAttributes()
    run()
    runSite()
  })()
  return () => {
    cancelled = true
  }
}
