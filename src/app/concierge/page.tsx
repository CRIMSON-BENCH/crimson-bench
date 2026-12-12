import type { Metadata } from 'next'
import Breadcrumb from '@/components/Breadcrumb'
import ConciergeChat from '@/components/ConciergeChat'
import { allAdapters } from '@/lib/cross-app'

export const metadata: Metadata = {
  title: 'Crimson Concierge — One Assistant Across Every App',
  description:
    'Tell the Concierge what you need and it routes — and runs — the right tool across all seven Crimson Bench apps: formation, pitch decks, proposals, simulations, 3D, disputes. Metered against your shared wallet.',
  alternates: { canonical: '/concierge' },
}

export default function ConciergePage() {
  const apps = allAdapters()
  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Concierge', href: '/concierge' }]} />
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="section-eyebrow mb-4">The Face of the Ecosystem</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-5">
            One assistant. Seven apps. Zero tab-hopping.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Describe the job in plain language. The Concierge figures out which tools to use, in what order, and runs
            the ones it can — handing you off to the right app for the rest.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-12">
        <ConciergeChat />
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <p className="font-mono text-xs tracking-widest uppercase text-slate-400 mb-4">It reaches across</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {apps.map((a) => (
            <div key={a.id} className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{a.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{a.blurb}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
