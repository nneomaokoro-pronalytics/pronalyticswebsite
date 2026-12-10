'use client'

import { Button, useAuth, useConfig, useDocumentInfo, useForm, useFormFields } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'
import { useState } from 'react'

import type { Post, User } from '@/payload-types'

type ReviewStatus = Post['reviewStatus']

const isEditor = (user: User | null | undefined) => user?.role === 'editor' || user?.role === 'admin'

// Waits for a field to render (its condition is re-evaluated by the server after a change), then focuses it.
function focusWhenRendered(id: string, tries = 40) {
  const el = document.getElementById(id)
  if (el) return el.focus()
  if (tries > 0) setTimeout(() => focusWhenRendered(id, tries - 1), 50)
}

const note = { margin: 'calc(var(--base) / 2) 0 0', color: 'var(--theme-elevation-650)' }

/**
 * Sidebar buttons that move a post through review. `reviewStatus` is read-only in the form, so this is the only way
 * to change it in the admin; the server hook still decides which moves a writer may make.
 * - Draft, or changes requested (writers): **Submit for review** saves the form as a draft with
 *   `reviewStatus: 'in_review'`. A writer then sees "Waiting for an editor".
 * - In review, for an editor: **Request changes** sets `changes_requested` and focuses the notes, then the editor
 *   writes them and saves. Publishing is Payload's own Publish button.
 */
export function ReviewActions() {
  const { user } = useAuth<User>()
  const { id, collectionSlug, setUnpublishedVersionCount } = useDocumentInfo()
  const {
    config: {
      routes: { api },
    },
  } = useConfig()
  const { dispatchFields, setModified, submit } = useForm()
  const status = useFormFields(([fields]) => fields.reviewStatus?.value as ReviewStatus | undefined) ?? 'draft'
  const [busy, setBusy] = useState(false)

  const setStatus = (value: ReviewStatus) => {
    dispatchFields({ type: 'UPDATE', path: 'reviewStatus', value })
    setModified(true)
  }

  // The new status goes only in the submitted data (the override), never into the form state first: if validation
  // or the save fails, the form is left as it was, and autosave has no `in_review` to store unvalidated.
  async function submitForReview() {
    setBusy(true)
    try {
      // Same request as Payload's Save draft button.
      const result = await submit({
        action: formatAdminURL({
          apiRoute: api,
          path: `/${collectionSlug}${id ? `/${id}` : ''}?depth=0&fallback-locale=null&draft=true`,
        }),
        method: id ? 'PATCH' : 'POST',
        overrides: { _status: 'draft', reviewStatus: 'in_review' },
      })
      if (!result?.res?.ok) return
      setUnpublishedVersionCount((count) => count + 1)
      // Show what the server stored (its hook has the last word), without marking the form modified.
      const saved = id
        ? await fetch(formatAdminURL({ apiRoute: api, path: `/${collectionSlug}/${id}?draft=true&depth=0` }), {
            credentials: 'include',
          })
            .then((res) => (res.ok ? (res.json() as Promise<{ reviewStatus?: ReviewStatus }>) : null))
            .catch(() => null)
        : null
      dispatchFields({ type: 'UPDATE', path: 'reviewStatus', value: saved?.reviewStatus ?? 'in_review' })
    } finally {
      setBusy(false)
    }
  }

  function requestChanges() {
    setStatus('changes_requested')
    focusWhenRendered('field-reviewNotes')
  }

  const editor = isEditor(user)
  // Editors may submit a draft too (anyone may), but a post sent back with changes is the writer's to resubmit.
  const canSubmit = status === 'draft' || (status === 'changes_requested' && !editor)

  return (
    <div className="field-type" style={{ marginBottom: 'var(--base)' }}>
      {status === 'in_review' && editor && (
        <>
          <Button buttonStyle="secondary" margin={false} onClick={requestChanges} size="medium">
            Request changes
          </Button>
          <p style={note}>Write the notes, then save. Or publish it as it is.</p>
        </>
      )}
      {status === 'in_review' && !editor && <p style={{ margin: 0 }}>Waiting for an editor.</p>}
      {canSubmit && (
        <Button buttonStyle="primary" disabled={busy} margin={false} onClick={submitForReview} size="medium">
          Submit for review
        </Button>
      )}
      {status === 'changes_requested' && (
        <p style={note}>
          {editor ? 'Changes requested. Waiting for the writer.' : 'An editor asked for changes: see the notes below.'}
        </p>
      )}
    </div>
  )
}
