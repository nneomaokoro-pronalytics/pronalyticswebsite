'use client'

import { useEffect, useRef, useState } from 'react'

const iconProps = {
  viewBox: '0 0 24 24',
  width: 18,
  height: 18,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

// Copies with the Clipboard API, or (over plain HTTP, or in older browsers) a selected textarea.
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    if (!ok) throw new Error('copy failed')
  }
}

/** LinkedIn and WhatsApp share links, and a Copy link button that confirms for 2 s. */
export default function ShareLinks({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const linkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
  const whatsApp = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`

  const onCopy = async () => {
    clearTimeout(timer.current)
    try {
      await copy(url)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
    timer.current = setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <div className="share">
      <span className="share-label">Share</span>
      <a className="share-btn" href={linkedIn} target="_blank" rel="noopener noreferrer">
        <svg {...iconProps}>
          <path d="M4 9h3.5v11H4z M5.75 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M10 9h3.4v1.6c.6-1 1.9-1.9 3.6-1.9 3.2 0 4 2 4 4.8V20h-3.5v-5.6c0-1.4-.3-2.6-1.8-2.6s-2.2 1-2.2 2.6V20H10z" />
        </svg>
        LinkedIn
      </a>
      <a className="share-btn" href={whatsApp} target="_blank" rel="noopener noreferrer">
        <svg {...iconProps}>
          <path d="M4 20l1.2-3.8A8 8 0 1 1 8 19z M9 8.5c0 3.5 2.6 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1.2-.5-2.3-1.6-2.8-2.8l.9-1-1-2z" />
        </svg>
        WhatsApp
      </a>
      <button className="share-btn" type="button" onClick={onCopy}>
        <svg {...iconProps}>
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
        <span aria-live="polite">
          {status === 'copied' ? 'Link copied' : status === 'failed' ? 'Copy failed' : 'Copy link'}
        </span>
      </button>
    </div>
  )
}
