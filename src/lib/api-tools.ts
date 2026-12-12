import 'server-only'
import { AGENTS, getAgent } from '@/lib/agents'
import { CIB_SYSTEM_PROMPT } from '@/lib/company-in-a-box'
import { INSTANT_COMPANY_SYSTEM_PROMPT } from '@/lib/instant-company'
import { SCOPER_SYSTEM_PROMPT } from '@/lib/fractional'

// Single source of truth for every runnable AI tool exposed over the public API (BUILD-SPEC
// §3.9). Both the MCP server (/api/mcp) and the REST surface (/api/v1/tools) consume this, so
// the two never drift — one registry, two transports. Distinct from @/lib/tools (the free,
// browser-side operator mini-tools); these are the metered agents + generators. Tool names are
// the stable public ids: `agent_<slug_with_underscores>` for catalog agents, a fixed id per
// generator.

export interface ApiToolDescriptor {
  /** Stable public tool id used by both MCP (tools/call) and REST (/api/v1/tools/run). */
  name: string
  /** Human display name. */
  label: string
  /** One-line description shown in listings and MCP tools/list. */
  description: string
  /** What the single `input` string should contain. */
  inputLabel: string
  kind: 'agent' | 'generator'
  /** Present for agents (the catalog slug). */
  slug?: string
}

const agentToolName = (slug: string) => `agent_${slug.replace(/-/g, '_')}`

/** The non-agent generators, with their system prompts (kept server-side, never listed). */
const GENERATORS: Array<ApiToolDescriptor & { system: string }> = [
  {
    name: 'company_in_a_box',
    label: 'Company-in-a-Box',
    description: 'Assemble a tailored operating stack from a company profile.',
    inputLabel: 'Company profile + priorities',
    kind: 'generator',
    system: CIB_SYSTEM_PROMPT,
  },
  {
    name: 'instant_company',
    label: 'Instant Company',
    description: 'Spin up a starter kit (brand, formation, site, products, ops) from a business idea.',
    inputLabel: 'Your business idea',
    kind: 'generator',
    system: INSTANT_COMPANY_SYSTEM_PROMPT,
  },
  {
    name: 'fractional_scope',
    label: 'Fractional Scope',
    description: 'Scope a fractional-executive engagement from your situation.',
    inputLabel: 'Your situation',
    kind: 'generator',
    system: SCOPER_SYSTEM_PROMPT,
  },
]

/** Every runnable API tool (agents + generators), for listings and MCP tools/list. */
export function toolCatalog(): ApiToolDescriptor[] {
  const agents: ApiToolDescriptor[] = AGENTS.map((a) => ({
    name: agentToolName(a.slug),
    label: a.name,
    description: `${a.name}: ${a.tagline}`,
    inputLabel: a.inputLabel,
    kind: 'agent',
    slug: a.slug,
  }))
  const generators: ApiToolDescriptor[] = GENERATORS.map(({ system: _system, ...d }) => d)
  return [...agents, ...generators]
}

/** Resolve a tool's system prompt by its stable name. Returns null for an unknown tool. */
export function getToolSystem(name: string): string | null {
  const gen = GENERATORS.find((g) => g.name === name)
  if (gen) return gen.system
  if (name.startsWith('agent_')) {
    const slug = name.slice('agent_'.length).replace(/_/g, '-')
    return getAgent(slug)?.systemPrompt ?? null
  }
  return null
}
