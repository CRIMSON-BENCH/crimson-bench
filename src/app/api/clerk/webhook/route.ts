import { NextResponse } from 'next/server'
import { createHmac, timingSafeEqual } from 'crypto'
import { sendAccountWelcome } from '@/lib/email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Clerk webhook → account-welcome on user.created (CB-EMAIL-CATALOG §1.3). The signature is the
// Svix standard (HMAC-SHA256 over `${id}.${timestamp}.${body}`, key = base64 after the whsec_
// prefix), verified here with Node crypto so the route carries no extra dependency. Public +
// signature-gated like the Stripe webhook; not in the middleware's protected set.

/** Verify a Svix/Clerk signature. Returns true on any matching v1 signature within tolerance. */
function verifySvix(
  secret: string,
  parts: { id: string; timestamp: string; signature: string },
  body: string
): boolean {
  if (!parts.id || !parts.timestamp || !parts.signature) return false
  // Replay guard: reject timestamps more than 5 minutes from now.
  const ts = Number(parts.timestamp)
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false

  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64')
  const expected = createHmac('sha256', key)
    .update(`${parts.id}.${parts.timestamp}.${body}`)
    .digest('base64')
  const expectedBuf = Buffer.from(expected)

  // The header may carry several space-separated signatures, each formatted `v1,<base64>`.
  for (const token of parts.signature.split(' ')) {
    const sig = token.includes(',') ? token.split(',')[1] : token
    const sigBuf = Buffer.from(sig)
    if (sigBuf.length === expectedBuf.length && timingSafeEqual(sigBuf, expectedBuf)) return true
  }
  return false
}

/** Returns 200 with reason:not_configured when the signing secret is unset, so pings don't error
 *  before the owner provisions CLERK_WEBHOOK_SIGNING_SECRET. */
export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SIGNING_SECRET
  if (!secret) return NextResponse.json({ received: false, reason: 'not_configured' })

  const body = await req.text()
  const svixId = req.headers.get('svix-id') || ''
  const ok = verifySvix(
    secret,
    {
      id: svixId,
      timestamp: req.headers.get('svix-timestamp') || '',
      signature: req.headers.get('svix-signature') || '',
    },
    body
  )
  if (!ok) return NextResponse.json({ error: 'bad_signature' }, { status: 400 })

  let evt: { type?: string; data?: Record<string, unknown> }
  try {
    evt = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'bad_payload' }, { status: 400 })
  }

  try {
    if (evt.type === 'user.created' && evt.data) {
      const d = evt.data as {
        first_name?: string | null
        primary_email_address_id?: string | null
        email_addresses?: Array<{ id?: string; email_address?: string }>
      }
      const primary =
        d.email_addresses?.find((e) => e.id === d.primary_email_address_id) ||
        d.email_addresses?.[0]
      const email = primary?.email_address || ''
      // Idempotent on the Svix delivery id so a retried webhook never re-sends the welcome.
      if (email) await sendAccountWelcome({ to: email, name: d.first_name || undefined, idempotencyKey: svixId })
    }
  } catch {
    // Swallow so Clerk retries; the send is idempotent on the Svix id.
  }

  return NextResponse.json({ received: true })
}
