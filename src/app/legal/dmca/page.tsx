import type { Metadata } from 'next'
import LegalDoc from '@/components/LegalDoc'

export const metadata: Metadata = {
  title: 'DMCA Policy | The Crimson Bench',
  description: 'How to report claimed copyright infringement to The Crimson Bench and our takedown process.',
  alternates: { canonical: '/legal/dmca' },
}

export default function DmcaPage() {
  return <LegalDoc slug="dmca" />
}
