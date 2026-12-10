'use client'

import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { postForm } from '@/components/forms/post-form'

/** Reveals [data-rv] blocks as they scroll in, counts up [data-count] numbers, and marks [data-track] as seen. */
export function LandingFx() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.documentElement.classList.add('lp-ready')

    const count = (el: HTMLElement) => {
      const to = Number(el.dataset.count)
      const fmt = (n: number) =>
        (el.dataset.prefix ?? '') + Math.round(n).toLocaleString('en-NG') + (el.dataset.suffix ?? '')
      if (reduce) return void (el.textContent = fmt(to))
      const t0 = performance.now()
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400)
        el.textContent = fmt(to * (1 - Math.pow(1 - p, 4)))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          const el = e.target as HTMLElement
          el.classList.add('in')
          el.querySelectorAll<HTMLElement>('[data-count]').forEach(count)
          io.unobserve(el)
        }),
      { rootMargin: '0px 0px -12% 0px' },
    )
    document.querySelectorAll('[data-rv]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return null
}

type LeadState = 'idle' | 'sending' | 'sent' | 'error'

const GENERIC_ERROR = 'Something went wrong. Please try again or email info@pronalytics.ng.'

// The copy for a 400 whose errors name only these fields; any other field, or no errors at all, gets GENERIC_ERROR.
const FIELD_ERRORS: Record<string, string> = {
  name: 'Check your name and try again.',
  email: 'Check your email address and try again.',
}

function errorMessage(errors?: Record<string, string>): string {
  const keys = Object.keys(errors ?? {})
  if (!keys.length || keys.some((key) => !(key in FIELD_ERRORS))) return GENERIC_ERROR
  if (keys.length > 1) return 'Check your name and email address and try again.'
  return FIELD_ERRORS[keys[0]]
}

const LeadContext = createContext<{ state: LeadState; error: string }>({ state: 'idle', error: '' })

/** Lead form. Posts to the CMS; shows `sent` in place of the fields once it is saved. */
export function LeadForm({ children, sent }: { children: ReactNode; sent: ReactNode }) {
  const [state, setState] = useState<LeadState>('idle')
  const [error, setError] = useState('')

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state === 'sending') return
    const form = e.currentTarget
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'))
    setState('sending')
    const result = await postForm(form, '/forms/e-invoicing')
    if (result.ok) return setState('sent')

    // The server's errors are keyed by input name: mark those inputs and move focus to the first.
    const invalid = Object.keys(result.errors ?? {})
      .map((key) => form.querySelector<HTMLInputElement>(`input[name="${CSS.escape(key)}"]:not([type=hidden])`))
      .filter((el): el is HTMLInputElement => el !== null)
    invalid.forEach((el) => el.setAttribute('aria-invalid', 'true'))
    invalid[0]?.focus()
    setError(errorMessage(result.errors))
    setState('error')
  }

  // A plain POST to the endpoint before hydration, rather than a GET that would put the fields in the URL.
  return (
    <form id="form" className="lp-form" method="post" action="/forms/e-invoicing" onSubmit={onSubmit}>
      <LeadContext.Provider value={{ state, error }}>{state === 'sent' ? sent : children}</LeadContext.Provider>
    </form>
  )
}

export function LeadFormSubmit({ children }: { children: ReactNode }) {
  const { state } = useContext(LeadContext)
  return (
    <button type="submit" className="lp-btn lp-btn-ink lp-btn-block" disabled={state === 'sending'}>
      {children}
    </button>
  )
}

export function LeadFormError() {
  const { state, error } = useContext(LeadContext)
  if (state !== 'error') return null
  return (
    <p className="lp-form-error" role="alert">
      {error}
    </p>
  )
}

/** The site's dropdown: a button that opens a white menu card, instead of the browser's own select. */
export function TurnoverSelect({
  options,
  placeholder,
  labelledBy,
}: {
  options: string[]
  placeholder: string
  labelledBy: string
}) {
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const pick = (v: string) => {
    setValue(v)
    setOpen(false)
    btn.current?.focus()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') return setOpen(false)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) {
        setOpen(true)
        setActive(Math.max(0, options.indexOf(value)))
        return
      }
      setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length)
    }
    if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault()
      pick(options[active])
    }
  }

  return (
    <div className={`lp-dd${open ? ' is-open' : ''}`} ref={box}>
      <input type="hidden" name="turnover" value={value} />
      <button
        ref={btn}
        type="button"
        className={`lp-dd-btn${value ? '' : ' is-empty'}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelledBy}
        aria-controls={id}
        onClick={() => {
          setOpen((o) => !o)
          setActive(Math.max(0, options.indexOf(value)))
        }}
        onKeyDown={onKey}
      >
        <span>{value || placeholder}</span>
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <ul className="lp-dd-menu" role="listbox" id={id} aria-labelledby={labelledBy}>
        {options.map((o, i) => (
          <li
            key={o}
            role="option"
            aria-selected={o === value}
            className={i === active ? 'is-active' : undefined}
            onPointerEnter={() => setActive(i)}
            onClick={() => pick(o)}
          >
            {o}
            {o === value && (
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12l5 5L20 7" />
              </svg>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
