import type { Metadata } from 'next'
import LegalDoc from '@/components/LegalDoc'

export const metadata: Metadata = {
  title: 'Terms of Service | The Crimson Bench',
  description:
    'The Crimson Bench Terms of Service — the master agreement covering accounts, tokens and AI, payments, warranties, limitation of liability, binding arbitration, class-action waiver, and governing law.',
  alternates: { canonical: '/legal/terms' },
}

export default function TermsPage() {
  return <LegalDoc slug="terms" />
}
