import { describe, expect, it } from 'vitest'
import { toJson, toMarkdown } from './export'
import { WorkflowSchema } from './schema'

const wf = WorkflowSchema.parse({
  nodes: [
    { id: 'd', kind: 'decision', x: 0, y: 0, name: 'OK?' },
    { id: 's', kind: 'start', x: 0, y: 0, name: 'Go', output: 'req' },
    { id: 'm', kind: 'mcp', x: 0, y: 0, name: 'Ticket', ref: 'linear' },
  ],
  edges: [{ id: 'e1', source: 's', target: 'd' }, { id: 'e2', source: 'd', target: 'm', label: 'Yes' }],
  catalog: { skills: [], mcps: [] },
})

describe('export', () => {
  it('orders from Start and labels branches', () => {
    const md = toMarkdown(wf)
    expect(md.indexOf('**Go**')).toBeLessThan(md.indexOf('**OK?**'))
    expect(md).toContain('**Yes** → step 3 (Ticket)')
    expect(md).toContain('MCP: `linear`')
  })
  it('json connections use step numbers', () => {
    expect(JSON.parse(toJson(wf)).connections[1]).toEqual({ from: 2, to: 3, label: 'Yes' })
  })
  it('rejects a bad node kind', () => {
    expect(() => WorkflowSchema.parse({ ...wf, nodes: [{ ...wf.nodes[0], kind: 'x' }] })).toThrow()
  })
})
