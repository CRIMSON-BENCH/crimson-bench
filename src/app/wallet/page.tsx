import type { Metadata } from 'next'
import Breadcrumb from '@/components/Breadcrumb'
import WalletDashboard from '@/components/WalletDashboard'
import MobileTokenStoreCb from '@/components/MobileTokenStoreCb'

export const metadata: Metadata = {
  title: 'Token Wallet — One Balance, Every App',
  description:
    'Buy tokens once and spend them on metered AI across all eight Crimson Bench apps. Track your balance, pick a pack, and top up. Free tools never spend tokens.',
  alternates: { canonical: '/wallet' },
}

export default function WalletPage() {
  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Token Wallet', href: '/wallet' }]} />
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="section-eyebrow mb-4">Shared Token Wallet</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-5">
            One balance. Every app&apos;s AI.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Buy tokens here and spend them on the metered AI features anywhere in the ecosystem — the Concierge, the
            agents, Company-in-a-Box, and every sibling app. One top-up, used everywhere.
          </p>
        </div>
      </section>
      <section className="max-w-5xl mx-auto px-6 py-14">
        {/* Capacitor iOS: real in-app token purchases (StoreKit 2 → shared wallet) + live
            balance. iOS only; web + Android render null and use the <WalletDashboard /> below. */}
        <MobileTokenStoreCb show="tokens" className="mb-10" />
        <WalletDashboard />
      </section>
    </>
  )
}
