import type { Metadata } from 'next'
import LegalDoc from '@/components/LegalDoc'

export const metadata: Metadata = {
  title: 'Privacy Policy | The Crimson Bench',
  description:
    'How The Crimson Bench collects, uses, shares and protects your information, and the choices you have.',
  alternates: { canonical: '/legal/privacy' },
}

export default function PrivacyPage() {
  return <LegalDoc slug="privacy" />
}
