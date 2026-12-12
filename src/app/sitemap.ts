import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'
import { getAllRoleSlugs } from '@/lib/roles'
import { getAllStateSlugs } from '@/lib/states'
import { getAllCompetitorSlugs } from '@/lib/competitors'
import { PRODUCTS } from '@/lib/pricing'
import { BLOG_ARTICLES } from '@/lib/blog'
import { GLOSSARY_TERMS } from '@/lib/glossary'
import { SUITE_BUNDLES } from '@/lib/suite-bundles'
import { WORKFLOWS } from '@/lib/workflows'
import { SITE_URL } from '@/lib/app'

const BLOG_CATEGORIES = ['strategy', 'finance', 'technology', 'operations', 'people']
const GLOSSARY_CATEGORIES = ['finance', 'strategy', 'operations', 'people', 'technology', 'legal', 'general']

const BASE = SITE_URL

function url(path: string, priority: number = 0.5, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] = 'monthly'): MetadataRoute.Sitemap[number] {
  return { url: `${BASE}${path}`, lastModified: new Date(), changeFrequency, priority }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const roles = getAllRoleSlugs()
  const states = getAllStateSlugs()
  const competitors = getAllCompetitorSlugs()

  const entries: MetadataRoute.Sitemap = []

  // Core pages
  entries.push(
    url('/', 1.0, 'weekly'),
    url('/bench', 0.9, 'weekly'),
    url('/pricing', 0.9, 'weekly'),
    url('/compare', 0.8, 'weekly'),
    url('/about', 0.7, 'monthly'),
    url('/contact', 0.9, 'weekly'),
    url('/guides/how-to-hire', 0.8, 'monthly'),
    url('/blog', 0.8, 'weekly'),
    url('/glossary', 0.7, 'monthly'),
    url('/legal/disclaimer', 0.3, 'yearly'),
    url('/legal/privacy', 0.3, 'yearly'),
    url('/legal/terms', 0.3, 'yearly'),
  )

  // Suite layer — the cross-app hub, membership, stacks, wallet, concierge, workflows
  entries.push(
    url('/suite', 0.9, 'weekly'),
    url('/network', 0.7, 'monthly'),
    url('/all-access', 0.9, 'weekly'),
    url('/stacks', 0.8, 'weekly'),
    url('/wallet', 0.7, 'monthly'),
    url('/concierge', 0.8, 'weekly'),
    url('/workflows', 0.8, 'weekly'),
  )
  for (const b of SUITE_BUNDLES) {
    entries.push(url(`/stacks/${b.id}`, 0.7, 'monthly'))
  }
  for (const w of WORKFLOWS) {
    entries.push(url(`/workflows/${w.slug}`, 0.7, 'monthly'))
  }

  // Role pages
  for (const role of roles) {
    entries.push(
      url(`/bench/${role}`, 0.9, 'weekly'),
      url(`/fractional/${role}`, 0.8, 'weekly'),
      url(`/guides/how-to-hire/${role}`, 0.8, 'monthly'),
    )
  }

  // Product pages
  for (const p of PRODUCTS) {
    entries.push(url(`/services/${p.id}`, 0.8, 'monthly'))
  }

  // Competitor pages
  for (const comp of competitors) {
    entries.push(url(`/compare/${comp}`, 0.8, 'monthly'))
  }

  // Resource pages — one per state = 50
  for (const state of states) {
    entries.push(url(`/resources/${state}`, 0.6, 'monthly'))
  }

  // NOTE (§5 anti-thin): the templated role×geo clusters — fractional/[role]/[state],
  // /[state]/[city], cost/[role]/[state], fractional/[role]/industries/[industry], and
  // .../for/[type] — are intentionally EXCLUDED from the sitemap and carry robots noindex,
  // follow. They are near-duplicate doorways that would drag the domain; they stay fully
  // usable and link-equity flows through them, they just aren't submitted for indexing.
  // Re-include a cluster here only once its pages carry genuinely unique per-page content.

  // Blog category pages
  for (const cat of BLOG_CATEGORIES) {
    entries.push(url(`/blog/${cat}`, 0.7, 'weekly'))
  }

  // Blog article pages
  for (const article of BLOG_ARTICLES) {
    entries.push(url(`/blog/${article.category}/${article.slug}`, 0.7, 'weekly'))
  }

  // Glossary category pages
  for (const cat of GLOSSARY_CATEGORIES) {
    entries.push(url(`/glossary/${cat}`, 0.6, 'monthly'))
  }

  // Glossary term pages
  for (const term of GLOSSARY_TERMS) {
    entries.push(url(`/glossary/${term.slug}`, 0.6, 'monthly'))
  }

  return entries
}
