'use client'

import Script from 'next/script'
import { useEffect, useRef } from 'react'

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

/**
 * The spam guard every site form carries: a honeypot field and, when a site key is set, a Turnstile widget.
 * The widget is rendered explicitly, because implicit rendering misses widgets added after a client-side navigation.
 * Its id is kept in the box's data-widget-id, where postForm finds it to reset the widget after a failed post.
 */
export default function FormGuard() {
  const box = useRef<HTMLDivElement>(null)

  // Called from several places, and draws the widget only once: on mount (script already there), from onReady (first
  // load, and every mount once next/script has the script) and from onLoad. onLoad is what catches a form that mounts
  // while the script is still loading after a client-side navigation: next/script then chains only onLoad, and the
  // onReady it calls on load belongs to the first, unmounted form.
  const render = () => {
    const el = box.current
    if (!SITE_KEY || !el || !window.turnstile || el.dataset.widgetId) return
    const id = window.turnstile.render(el, { sitekey: SITE_KEY, appearance: 'interaction-only' })
    if (id) el.dataset.widgetId = id
  }

  useEffect(() => {
    const el = box.current
    render()
    return () => {
      const id = el?.dataset.widgetId
      if (!el || !id) return
      window.turnstile?.remove(id)
      delete el.dataset.widgetId
    }
  }, [])

  return (
    <>
      <input name="website" className="px-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {SITE_KEY && (
        <>
          <div ref={box} className="px-turnstile" />
          <Script src={TURNSTILE_SRC} onReady={render} onLoad={render} />
        </>
      )}
    </>
  )
}
