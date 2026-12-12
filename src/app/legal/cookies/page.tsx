import type { Metadata } from 'next'
import LegalDoc from '@/components/LegalDoc'

export const metadata: Metadata = {
  title: 'Cookie Policy | The Crimson Bench',
  description: 'How and why The Crimson Bench uses cookies and similar technologies, and how to control them.',
  alternates: { canonical: '/legal/cookies' },
}

export default function CookiesPage() {
  return <LegalDoc slug="cookies" />
}
