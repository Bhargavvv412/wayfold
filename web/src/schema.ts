import { z } from 'zod'

export const KINDS = ['start', 'skill', 'mcp', 'decision'] as const
export type Kind = (typeof KINDS)[number]

export const WorkflowSchema = z.object({
  nodes: z.array(z.object({
    id: z.string(), kind: z.enum(KINDS), x: z.number(), y: z.number(),
    name: z.string().max(200), ref: z.string().max(200).default(''),
    input: z.string().max(2000).default(''), output: z.string().max(2000).default(''),
  })),
  edges: z.array(z.object({
    id: z.string(), source: z.string(), target: z.string(), label: z.string().max(200).default(''),
  })),
  catalog: z.object({ skills: z.array(z.string()), mcps: z.array(z.string()) }),
})
export type Workflow = z.infer<typeof WorkflowSchema>

export const KIND_META: Record<Kind, { label: string; color: string }> = {
  start: { label: 'Start', color: '#34d399' },
  skill: { label: 'Skill', color: '#a78bfa' },
  mcp: { label: 'MCP', color: '#22d3ee' },
  decision: { label: 'Decision', color: '#fbbf24' },
}

export const DEFAULT_CATALOG = {
  skills: ['plan-writer', 'code-review', 'test-writer', 'copywriting'],
  mcps: ['github', 'linear', 'notion', 'slack'],
}
