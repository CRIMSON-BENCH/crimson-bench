import 'server-only'
import { getWallet } from '@crimson-bench/core/wallet'
import { APP_ID } from '@/lib/app'

// Credit the shared token wallet on a token-pack purchase — the top-up half of the wallet.
// Uses cb-core's WalletClient.credit() (the same client used for debit/settle/refund), which
// talks to the wallet service at CB_TOKEN_WALLET_URL with CB_WALLET_SERVICE_TOKEN. Idempotent on
// `ref` (pass the Stripe payment-intent id): a retried webhook never double-credits. No-op (and
// never throws) when the wallet isn't configured — the purchase is still recorded, and the
// owner's wallet service reconciles once the env is set.
export async function creditWallet(args: {
  userId: string
  tokens: number
  ref: string
}): Promise<{ credited: boolean; duplicate?: boolean; balanceAfter?: number; reason?: string }> {
  const wallet = getWallet(APP_ID)
  if (!wallet.configured) return { credited: false, reason: 'not_configured' }
  try {
    const res = await wallet.credit({
      userId: args.userId,
      tokens: args.tokens,
      ref: args.ref,
      reason: 'token-pack',
    })
    return { credited: true, duplicate: res.duplicate, balanceAfter: res.balanceAfter }
  } catch (e) {
    return { credited: false, reason: e instanceof Error ? e.message : 'credit_failed' }
  }
}
