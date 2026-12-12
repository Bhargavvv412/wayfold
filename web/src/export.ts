import type { Workflow } from './schema'

// Steps in flow order (BFS from Start nodes, then any unreachable ones) so Claude reads them top to bottom.
export function orderNodes(wf: Workflow) {
  const seen = new Set<string>(), out: Workflow['nodes'] = []
  const queue = wf.nodes.filter((n) => n.kind === 'start').map((n) => n.id)
  for (const id of [...queue, ...wf.nodes.map((n) => n.id)]) {
    const q = [id]
    while (q.length) {
      const cur = q.shift()!
      if (seen.has(cur)) continue
      seen.add(cur)
      const n = wf.nodes.find((x) => x.id === cur)
      if (n) out.push(n)
      q.push(...wf.edges.filter((e) => e.source === cur).map((e) => e.target))
    }
  }
  return out
}

export function toJson(wf: Workflow) {
  const order = orderNodes(wf)
  const num = new Map(order.map((n, i) => [n.id, i + 1]))
  return JSON.stringify({
    steps: order.map((n) => ({ step: num.get(n.id), type: n.kind, name: n.name, uses: n.ref || undefined, input: n.input, output: n.output })),
    connections: wf.edges.map((e) => ({ from: num.get(e.source), to: num.get(e.target), label: e.label || undefined })),
  }, null, 2)
}

export function toMarkdown(wf: Workflow) {
  const order = orderNodes(wf)
  const num = new Map(order.map((n, i) => [n.id, i + 1]))
  const label = (id: string) => `${num.get(id)} (${wf.nodes.find((n) => n.id === id)?.name})`
  const steps = order.map((n) => {
    const uses = n.ref ? ` — ${n.kind === 'mcp' ? 'MCP' : 'skill'}: \`${n.ref}\`` : ''
    const next = wf.edges.filter((e) => e.source === n.id)
      .map((e) => `  - ${e.label ? `**${e.label}** → ` : '→ '}step ${label(e.target)}`).join('\n')
    return `${num.get(n.id)}. **${n.name}** [${n.kind}]${uses}\n  - input: ${n.input || '—'}\n  - output: ${n.output || '—'}${next ? '\n' + next : ''}`
  })
  return `# Workflow\n\nBuild this workflow. Each step lists its type, the skill or MCP it uses, its input and output, and where it goes next.\n\n${steps.join('\n\n')}\n`
}
