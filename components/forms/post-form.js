// Posts a site form to its /forms/<name> handler. Plain JS so the ported page scripts can import it as well as React.

const UTM = ['utm_source', 'utm_medium', 'utm_campaign']

/**
 * The page path and each UTM value the page URL carries, as form fields.
 * @param {string} href
 * @returns {[string, string][]}
 */
export function contextFields(href) {
  const url = new URL(href)
  /** @type {[string, string][]} */
  const fields = [['source_path', url.pathname]]
  for (const key of UTM) {
    const value = url.searchParams.get(key)
    if (value) fields.push([key, value])
  }
  return fields
}

/**
 * Sends the form with the page's context fields. Never rejects: a network error or an unreadable reply is `{ ok: false }`.
 * On any failure the form's Turnstile widget is reset, because its token can be used only once.
 * @param {HTMLFormElement} form
 * @param {string} url
 * @returns {Promise<{ ok: boolean, errors?: Record<string, string> }>}
 */
export async function postForm(form, url) {
  const body = new FormData(form)
  for (const [key, value] of contextFields(location.href)) body.set(key, value)

  /** @type {{ ok: boolean, errors?: Record<string, string> }} */
  let result = { ok: false }
  try {
    const res = await fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body })
    const data = await res.json()
    result = { ok: res.ok && data?.ok === true }
    if (data?.errors && typeof data.errors === 'object') result.errors = data.errors
  } catch {
    // Offline, or a reply that is not JSON: result stays { ok: false }.
  }

  if (!result.ok) {
    const id = form.querySelector('.px-turnstile')?.getAttribute('data-widget-id')
    if (id) window.turnstile?.reset(id)
  }
  return result
}
