import 'server-only'
import { APP_ID } from '@/lib/app'

// Crediting the shared token wallet on a token-pack purchase. The wallet service
// (CB_TOKEN_WALLET_URL) owns balances; cb-core's WalletClient covers debit/settle/refund,
// so top-ups go through this thin server-to-server call. No-op (and never throws) when the
// wallet isn't configured — the purchase is still recorded, and the owner's wallet service
// reconciles. Contract the wallet service honors: POST /credit { userId, tokens, appId, ref }.

export async function creditWallet(args: {
  userId: string
  tokens: number
  ref: string
}): Promise<{ credited: boolean; reason?: string }> {
  const baseUrl = process.env.CB_TOKEN_WALLET_URL
  const serviceToken = process.env.CB_WALLET_SERVICE_TOKEN
  if (!baseUrl || !serviceToken) return { credited: false, reason: 'not_configured' }
  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/credit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${serviceToken}`,
      },
      body: JSON.stringify({ userId: args.userId, tokens: args.tokens, appId: APP_ID, ref: args.ref }),
    })
    if (!res.ok) return { credited: false, reason: `status_${res.status}` }
    return { credited: true }
  } catch (e) {
    return { credited: false, reason: (e as Error).message }
  }
}
