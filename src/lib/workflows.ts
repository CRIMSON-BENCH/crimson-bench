// Cross-app workflow runner (§3.10 "guided journeys"). A workflow chains capabilities across
// apps; each step executes on the app's live API where wired, or hands off with a deep link.
// The orchestration summary is metered Claude; the free tier gets a deterministic step preview.

export interface WorkflowStep {
  appId: string
  capabilityKey: string
  label: string
  description: string
}

export interface Workflow {
  slug: string
  name: string
  tagline: string
  forWho: string
  steps: WorkflowStep[]
}

export const WORKFLOWS: Workflow[] = [
  {
    slug: 'company-launch',
    name: 'Company Launch',
    tagline: 'Idea → incorporated → funded, end to end.',
    forWho: 'Founders who want the whole stand-up in one guided run.',
    steps: [
      { appId: 'cb', capabilityKey: 'instant', label: 'Formation kit', description: 'Generate the formation + operating documents for your company type.' },
      { appId: 'cb', capabilityKey: 'company', label: 'Company-in-a-Box', description: 'Assemble hiring, finance, and compliance kits tailored to you.' },
      { appId: 'rfp', capabilityKey: 'draft', label: 'Funding drafts', description: 'Draft the grant / RFP responses to fund the build.' },
      { appId: 'pit', capabilityKey: 'deck', label: 'Investor deck', description: 'Produce the pitch deck and data room for the raise.' },
    ],
  },
  {
    slug: 'simulate-to-print',
    name: 'Simulate → Print',
    tagline: 'Model it in PolySim, fabricate it in 3DBuildBot.',
    forWho: 'Engineers moving from a validated model to a printable part.',
    steps: [
      { appId: 'poly', capabilityKey: 'simulate', label: 'Simulate', description: 'Run the simulation / parameter sweep to validate the design.' },
      { appId: '3db', capabilityKey: 'text-to-3d', label: 'Model', description: 'Turn the validated geometry into a parametric 3D model.' },
      { appId: '3db', capabilityKey: 'dfm', label: 'DFM check', description: 'Run a print-failure / manufacturability pass before you print.' },
    ],
  },
  {
    slug: 'pitch-to-contract',
    name: 'Pitch → Contract',
    tagline: 'Win the room, then paper the deal.',
    forWho: 'Teams converting a pitch into signed, funded work.',
    steps: [
      { appId: 'pit', capabilityKey: 'deck', label: 'Pitch', description: 'Build the deck and score it before you present.' },
      { appId: 'rfp', capabilityKey: 'draft', label: 'Proposal', description: 'Draft the formal proposal / SOW from the winning pitch.' },
      { appId: 'cb', capabilityKey: 'agent', label: 'Terms', description: 'Have the operator agent pressure-test pricing and terms.' },
    ],
  },
  {
    slug: 'dispute-to-counsel',
    name: 'Dispute → Counsel',
    tagline: 'From "am I screwed?" to a drafted response and a plan.',
    forWho: 'Operators facing a dispute who need a first move and a read.',
    steps: [
      { appId: 'dis', capabilityKey: 'analyze', label: 'Analyze', description: 'Run the contract / situation analysis.' },
      { appId: 'dis', capabilityKey: 'demand-letter', label: 'Respond', description: 'Draft the demand letter or dispute response.' },
      { appId: 'cb', capabilityKey: 'agent', label: 'Strategy', description: 'Get an operator read on the business impact and next steps.' },
    ],
  },
]

export function getWorkflow(slug: string): Workflow | undefined {
  return WORKFLOWS.find((w) => w.slug === slug)
}
