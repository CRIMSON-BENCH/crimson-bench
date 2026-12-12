import { acknowledgementText } from '@crimson-bench/core/legal'
import { APP_NAME } from '@/lib/app'

/** The per-purchase clickwrap acknowledgement shown at a buy surface. Clicking the buy control
 *  accepts these Terms (clickwrap-by-action); the server records a versioned consent before the
 *  Stripe session. Operative copy from @crimson-bench/core/legal — not a placeholder. */
export default function PurchaseTerms({ className = '' }: { className?: string }) {
  const text = acknowledgementText({ appName: APP_NAME, context: 'purchase' })
  return (
    <p className={`text-[11px] leading-snug text-slate-400 dark:text-slate-500 ${className}`}>
      {text}{' '}
      <a href="/legal/terms" className="underline hover:text-slate-600 dark:hover:text-slate-300">Terms</a>
      {' · '}
      <a href="/legal/refund" className="underline hover:text-slate-600 dark:hover:text-slate-300">Refund Policy</a>
      .
    </p>
  )
}
