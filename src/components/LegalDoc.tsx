import { notFound } from 'next/navigation'
import { legalPage } from '@/lib/legal-pages'
import LegalMarkdown from '@/components/LegalMarkdown'

/** Renders a canonical master legal page by slug (terms | privacy | cookies | acceptable-use |
 *  refunds | dmca) from the shared Delaware framework (@/lib/legal-pages). The markdown carries
 *  its own H1 + effective/version line, so no extra heading is added here. */
export default function LegalDoc({ slug }: { slug: string }) {
  const page = legalPage(slug)
  if (!page) notFound()
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <LegalMarkdown markdown={page.markdown} />
    </div>
  )
}
