'use client'

import { startCheckout, type CheckoutType } from '@/lib/checkout'

export default function BuyButton({
  type,
  itemId,
  name,
  amount,
  items,
  plan,
  bundleId,
  className,
  children,
}: {
  type: CheckoutType
  itemId?: string
  /** For one-time toolkits: the product name shown at Stripe checkout. */
  name?: string
  /** For one-time toolkits / token packs: exact price in cents. */
  amount?: number
  /** For digital-product bundles: member product ids to grant on purchase. */
  items?: string[]
  /** For subscription plans (all-access tiers): the tier id, e.g. 'pro'. */
  plan?: string
  /** For cross-app stacks: the stack id, e.g. 'founder-stack'. */
  bundleId?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      data-commerce
      onClick={() => startCheckout(type, { itemId, name, amount, items, plan, bundleId, consent: true })}
      className={className}
    >
      {children}
    </button>
  )
}
