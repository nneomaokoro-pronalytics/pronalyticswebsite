'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

// The search box. Typing updates `?q=` 300 ms after it stops, keeping the category and tag and dropping the page.
export default function BlogSearch({ initialQ }: { initialQ: string }) {
  const router = useRouter()
  const [value, setValue] = useState(initialQ)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const apply = (text: string) => {
    const params = new URLSearchParams(window.location.search)
    params.delete('page')
    const q = text.trim()
    if (q) params.set('q', q)
    else params.delete('q')
    const qs = params.toString()
    router.replace(qs ? `/blog?${qs}` : '/blog', { scroll: false })
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <form
      className="search"
      role="search"
      method="get"
      action="/blog"
      onSubmit={(e) => {
        e.preventDefault()
        clearTimeout(timer.current)
        apply(value)
      }}
    >
      {' '}
      <label className="search-box">
        {' '}
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>{' '}
        <input
          id="q"
          name="q"
          type="search"
          placeholder="Search articles on compliance, tax and e-invoicing (try a deadline, a form name or a tax type)"
          aria-label="Search articles"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            clearTimeout(timer.current)
            timer.current = setTimeout(() => apply(e.target.value), 300)
          }}
        />{' '}
      </label>{' '}
    </form>
  )
}
