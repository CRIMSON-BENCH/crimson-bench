import type { Metadata } from 'next'
import LegalDoc from '@/components/LegalDoc'

export const metadata: Metadata = {
  title: 'Acceptable Use Policy | The Crimson Bench',
  description: 'The rules for using The Crimson Bench — prohibited conduct, and the operative rider for this app.',
  alternates: { canonical: '/legal/acceptable-use' },
}

export default function AcceptableUsePage() {
  return <LegalDoc slug="acceptable-use" />
}
