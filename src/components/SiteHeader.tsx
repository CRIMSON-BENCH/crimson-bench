import { CbNav } from '@crimson-bench/core/branding'
import EcosystemBar from '@/components/EcosystemBar'

const NAV_LINKS = [
  { label: 'AI Agents', href: '/agents' },
  { label: 'Company-in-a-Box', href: '/company-in-a-box' },
  { label: 'Free Tools', href: '/tools' },
  { label: 'Simulators', href: '/pro-tools' },
  { label: 'Toolkits', href: '/digital-products' },
  { label: 'Company Models', href: '/enterprise' },
  { label: 'The Bench', href: '/bench' },
  { label: 'Insights', href: '/blog' },
]

/** The portfolio hub strip (ecosystem + theme + auth) over the shared cb-core nav. */
export default function SiteHeader() {
  return (
    <>
      <EcosystemBar />
      <CbNav
        appName="The Crimson Bench"
        homeHref="/"
        links={NAV_LINKS}
        cta={{ label: 'Deploy Now', href: '/contact' }}
      />
    </>
  )
}
