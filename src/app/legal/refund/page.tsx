import type { Metadata } from 'next'
import LegalDoc from '@/components/LegalDoc'

export const metadata: Metadata = {
  title: 'Refund Policy | The Crimson Bench',
  description: 'When purchases, subscriptions and token packs are refundable at The Crimson Bench.',
  alternates: { canonical: '/legal/refund' },
}

export default function RefundPage() {
  // The master framework names this page "refunds"; the app's route stays /legal/refund.
  return <LegalDoc slug="refunds" />
}
