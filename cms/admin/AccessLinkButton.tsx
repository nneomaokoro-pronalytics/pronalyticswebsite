'use client'

import { Button, useAuth, useConfig, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'

import type { User } from '@/payload-types'

type LinkState = { url: string; copied: boolean } | { error: string } | null

// Sidebar button on a user's page: asks the server for a fresh invite or reset link (admins only) and
// copies it, so the admin can send it through any channel.
export function AccessLinkButton() {
  const { user } = useAuth<User>()
  const { id } = useDocumentInfo()
  const {
    config: {
      routes: { api },
      serverURL,
    },
  } = useConfig()
  const hasLoggedIn = useFormFields(([fields]) => Boolean(fields.hasLoggedIn?.value))
  const [state, setState] = useState<LinkState>(null)
  const [busy, setBusy] = useState(false)

  // Only admins may issue links, and a user that hasn't been saved yet has no id to issue one for.
  if (user?.role !== 'admin' || !id) return null

  const label = hasLoggedIn ? 'Copy reset link' : 'Copy invite link'

  async function issue() {
    setBusy(true)
    try {
      const res = await fetch(`${serverURL}${api}/users/${id}/access-link`, {
        method: 'POST',
        credentials: 'include',
      })
      const body = (await res.json().catch(() => null)) as { url?: string; errors?: { message: string }[] } | null
      if (!res.ok || !body?.url) {
        setState({ error: body?.errors?.[0]?.message ?? `Could not create a link (${res.status}).` })
        return
      }
      let copied = false
      try {
        await navigator.clipboard.writeText(body.url)
        copied = true
      } catch {
        // The clipboard can be unavailable (e.g. not a secure context); the link is still shown below.
      }
      setState({ url: body.url, copied })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="field-type" style={{ marginBottom: 'var(--base)' }}>
      <Button buttonStyle="secondary" disabled={busy} margin={false} onClick={issue} size="medium">
        {label}
      </Button>
      {state && 'url' in state && (
        <div style={{ marginTop: 'calc(var(--base) / 2)' }}>
          <input
            aria-label="Access link"
            onFocus={(e) => e.currentTarget.select()}
            readOnly
            style={{ width: '100%' }}
            type="text"
            value={state.url}
          />
          <p style={{ margin: 'calc(var(--base) / 4) 0 0' }}>
            {state.copied ? 'Copied. ' : ''}Expires in 48 hours. Generating a new link replaces this one.
          </p>
        </div>
      )}
      {state && 'error' in state && (
        <p role="alert" style={{ color: 'var(--theme-error-500)', margin: 'calc(var(--base) / 4) 0 0' }}>
          {state.error}
        </p>
      )}
    </div>
  )
}
