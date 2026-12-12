import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import EmailCapture from '@/components/EmailCapture'

export const metadata: Metadata = {
  title: 'CB Network — The business-OS rail for AI SaaS builders',
  description:
    'CB Network opens the Crimson Bench platform to third-party AI-SaaS builders: Sign in with Crimson Bench, the shared token wallet, Stripe billing, @cb/core, and distribution into the portfolio. Preview — join the partner waitlist.',
  alternates: { canonical: '/network' },
}

const PRIMITIVES = [
  { t: 'Sign in with Crimson Bench', d: 'The shared Clerk SSO org. A Crimson Bench user is known in your app on day one — no auth to build.' },
  { t: 'The shared token wallet', d: 'Your AI features meter against the same balance the user already funded across the portfolio. One wallet, spent everywhere — the primitive no one else sells.' },
  { t: 'Billing on our rail', d: 'Stripe catalog, checkout, and Connect via @cb/core. Transact through Crimson Bench and get one dashboard, one bill, and a place in All-Access.' },
  { t: '@cb/core', d: 'The design system, auth wrappers, wallet client, Stripe helpers, and legal clickwrap — consumed as a package instead of rebuilt.' },
  { t: 'Distribution', d: 'Thousands of indexed pages, cross-app funnels, and a live portfolio-wide referral system move warm traffic to the apps that fit.' },
  { t: 'The hard cost centers, rented', d: 'A metered-Claude budget with a spend kill-switch and signed-URL IP protection — both already run in production for seven apps.' },
]

const DEPTHS = [
  { tier: 'Listed', d: 'A directory listing in the ecosystem with cross-app funnels and "Sign in with Crimson Bench." The lightest way in.' },
  { tier: 'Integrated', d: 'Meter your AI against the shared wallet and ship on @cb/core. Your users spend one balance across your app and the portfolio.' },
  { tier: 'Transact-through-CB', d: 'Bill your product on the Crimson Bench rail — one dashboard, one customer bill, and eligibility for All-Access bundling.' },
]

export default function NetworkPage() {
  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'CB Network', href: '/network' }]} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <p className="section-eyebrow">CB Network</p>
            <span className="inline-flex items-center rounded-full border border-[#B01C24]/40 bg-[#B01C24]/5 dark:bg-[#B01C24]/10 px-2.5 py-0.5 text-[11px] font-mono tracking-widest uppercase text-[#B01C24]">
              Preview
            </span>
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-5">
            The business-OS rail for AI SaaS builders.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Crimson Bench didn&rsquo;t theorize this platform — it shipped it. Seven live apps run one stack: shared login, a
            universal token wallet, billing, a design system, and legal clickwrap. CB Network rents that rail to the builders
            who&rsquo;d otherwise rebuild all of it — with distribution into the portfolio as the hook.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#waitlist" className="btn-crimson py-3 px-7 text-sm">Join the partner waitlist →</a>
            <Link href="/suite" className="py-3 px-7 text-sm border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#B01C24]">
              See the ecosystem
            </Link>
          </div>
        </div>
      </section>

      {/* What you plug into */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="font-serif text-2xl md:text-3xl text-slate-900 dark:text-white mb-6">What you plug into</h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PRIMITIVES.map((p) => (
            <div key={p.t} className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
              <h3 className="font-serif text-lg text-slate-900 dark:text-white">{p.t}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Depths */}
      <section className="bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl text-slate-900 dark:text-white mb-2">Partner at the depth that fits</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-2xl">From a plain listing to full billing on our rail — pick how deep you integrate.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {DEPTHS.map((d, i) => (
              <div key={d.tier} className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
                <p className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24] mb-1">Tier {i + 1}</p>
                <h3 className="font-serif text-xl text-slate-900 dark:text-white">{d.tier}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{d.d}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-6">
            Claude-first builders welcome: ship an MCP server or a Claude plugin and meter it against the wallet.
          </p>
        </div>
      </section>

      {/* Waitlist (stub — the marketplace opens after the seven apps) */}
      <section id="waitlist" className="max-w-3xl mx-auto px-6 py-16">
        <EmailCapture
          heading="Join the CB Network partner waitlist."
          sub="CB Network opens to outside builders after the seven apps are live. Leave your email and we'll reach out when partner applications open — you'll be first in line."
          source="cb-network-waitlist"
          cta="Join the waitlist →"
        />
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-4 text-center">
          This is a preview of what&rsquo;s coming — applications aren&rsquo;t open yet, and nothing is listed for sale here.
        </p>
      </section>
    </>
  )
}
