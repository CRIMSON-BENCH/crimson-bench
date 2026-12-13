import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Breadcrumb from '@/components/Breadcrumb'
import WorkflowRunner from '@/components/WorkflowRunner'
import { WORKFLOWS, getWorkflow } from '@/lib/workflows'
import { adapterFor, deepLink } from '@/lib/cross-app'

export function generateStaticParams() {
  return WORKFLOWS.map((w) => ({ slug: w.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const wf = getWorkflow(slug)
  if (!wf) return { title: 'Workflow not found' }
  return {
    title: `${wf.name} — Cross-App Workflow`,
    description: `${wf.tagline} ${wf.forWho}`,
    alternates: { canonical: `/workflows/${wf.slug}` },
  }
}

export default async function WorkflowDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const wf = getWorkflow(slug)
  if (!wf) notFound()

  const initialSteps = wf.steps.map((s) => {
    const adapter = adapterFor(s.appId)
    return {
      appId: s.appId,
      appName: adapter?.name ?? s.appId,
      label: s.label,
      description: s.description,
      live: !!adapter?.live,
      deepLink: deepLink(s.appId, `workflow:${wf.slug}`),
    }
  })

  return (
    <>
      <Breadcrumb
        items={[
          { name: 'Home', href: '/' },
          { name: 'Workflows', href: '/workflows' },
          { name: wf.name, href: `/workflows/${wf.slug}` },
        ]}
      />
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-3xl mx-auto">
          <p className="section-eyebrow mb-4">Cross-App Workflow</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white mb-4">{wf.name}</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-2">{wf.tagline}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{wf.forWho}</p>
        </div>
      </section>
      <section className="max-w-3xl mx-auto px-6 py-12">
        <WorkflowRunner slug={wf.slug} initialSteps={initialSteps} />
      </section>
    </>
  )
}
