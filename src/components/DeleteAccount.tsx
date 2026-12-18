'use client'

import { useState } from 'react'
import { useClerk } from '@clerk/nextjs'

/**
 * In-app account deletion (Apple App Store Guideline 5.1.1(v)). Rendered on /account as the
 * "Account → Delete Account" path named in the App Review notes. The whole flow runs inside the
 * iOS WebView: a typed confirmation, a POST to /api/account/delete (deletes the shared Clerk
 * identity + erases this user's data rows), then Clerk sign-out and a hard redirect home — no
 * native bridge, no external hand-off.
 */
type Status = 'idle' | 'confirming' | 'deleting' | 'done' | 'error'

export default function DeleteAccount() {
  const { signOut } = useClerk()
  const [status, setStatus] = useState<Status>('idle')
  const [confirmText, setConfirmText] = useState('')
  const [error, setError] = useState('')

  const canDelete = confirmText.trim().toUpperCase() === 'DELETE' && status !== 'deleting'

  async function handleDelete() {
    if (confirmText.trim().toUpperCase() !== 'DELETE') return
    setStatus('deleting')
    setError('')
    try {
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string }
        throw new Error(data?.message || 'We could not delete your account. Please try again.')
      }
      setStatus('done')
      // The account is gone; clear the (now-invalid) Clerk session and return home. A hard
      // navigation is used so it works reliably inside the iOS WebView.
      window.setTimeout(() => {
        void signOut().catch(() => {})
        window.location.href = '/?account_deleted=1'
      }, 2200)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <div
        className="border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-6"
        role="status"
        aria-live="polite"
      >
        <h3 className="font-serif text-xl text-slate-900 dark:text-white">Your account has been deleted</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
          Your Crimson Bench account and its data have been permanently removed. Signing you out…
        </p>
      </div>
    )
  }

  return (
    <div className="border border-[#B01C24]/40 bg-[#B01C24]/[0.03] dark:bg-[#B01C24]/[0.06] p-6">
      <p className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24] mb-2">Danger zone</p>
      <h3 className="font-serif text-xl text-slate-900 dark:text-white">Delete account</h3>
      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
        Permanently deletes your Crimson Bench account. Because one sign-in works across the whole
        Crimson Bench suite, this removes your access to every app, and erases your saved data —
        your plan and entitlements, purchases, API keys, and usage history. This cannot be undone.
      </p>

      {status !== 'confirming' && status !== 'deleting' && status !== 'error' && (
        <button
          type="button"
          onClick={() => setStatus('confirming')}
          className="mt-5 inline-flex items-center border border-[#B01C24] text-[#B01C24] hover:bg-[#B01C24] hover:text-white px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B01C24]"
        >
          Delete account
        </button>
      )}

      {(status === 'confirming' || status === 'deleting' || status === 'error') && (
        <div className="mt-5 border-t border-[#B01C24]/20 pt-5">
          <label htmlFor="delete-confirm" className="block text-sm text-slate-700 dark:text-slate-200">
            To confirm, type <span className="font-mono font-semibold text-[#B01C24]">DELETE</span> below.
          </label>
          <input
            id="delete-confirm"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={confirmText}
            disabled={status === 'deleting'}
            onChange={(e) => setConfirmText(e.target.value)}
            className="mt-2 w-full max-w-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#B01C24] focus:outline-none disabled:opacity-60"
            placeholder="DELETE"
          />

          {status === 'error' && (
            <p className="mt-3 text-sm text-[#B01C24]" role="alert" aria-live="assertive">
              {error}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDelete}
              disabled={!canDelete}
              className="inline-flex items-center bg-[#B01C24] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#8e161d] disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B01C24]"
            >
              {status === 'deleting' ? 'Deleting…' : 'Permanently delete my account'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStatus('idle')
                setConfirmText('')
                setError('')
              }}
              disabled={status === 'deleting'}
              className="inline-flex items-center text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-40"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
