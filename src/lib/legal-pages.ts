import { getLegalPages, type LegalPage } from '@crimson-bench/core/legal'
import { APP_NAME, APP_DOMAIN } from '@/lib/app'

// Single source of truth for /legal/* (BUILD-SPEC §3.6). The master Terms framework is generated
// from @crimson-bench/core/legal with appId 'cb', so this app ships the Delaware master Terms
// (binding arbitration, class-action waiver, indemnity, liability cap, governing law) with the
// canonical CB operative rider auto-merged — in step with the email-footer disclaimer. No riders
// are hand-passed; appId pulls the right ones from APP_RIDERS.

export const LEGAL_CONTACT_EMAIL = 'hello@crimsonbench.com'

export const LEGAL_PAGES: LegalPage[] = getLegalPages({
  appName: APP_NAME,
  domain: APP_DOMAIN,
  contactEmail: LEGAL_CONTACT_EMAIL,
  appId: 'cb',
})

/** The canonical page for a master slug: terms | privacy | cookies | acceptable-use | refunds | dmca. */
export function legalPage(slug: string): LegalPage | undefined {
  return LEGAL_PAGES.find((p) => p.slug === slug)
}
