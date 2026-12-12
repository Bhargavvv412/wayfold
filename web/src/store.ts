import type { Connection, Edge, EdgeChangeset, Node, NodeChangeset } from '@xyflow/react'
import { applyEdgeChanges, applyNodeChanges } from '@xyflow/system'
import { create } from 'zustand'
import { EMPTY, loadWorkflow, saveWorkflow } from './db'
import type { Kind, Workflow } from './schema'

export type NodeData = { kind: Kind; name: string; ref: string; input: string; output: string }
export type EdgeData = { label: string }
export type WfNode = Node<NodeData, 'step'>
export type WfEdge = Edge<EdgeData, 'flow'>

type State = {
  nodes: WfNode[]; edges: WfEdge[]; catalog: Workflow['catalog']; ready: boolean; status: 'saved' | 'local only' | 'saving…'
  load(): Promise<void>
  detected: Workflow['catalog']
  scan(): Promise<void>
  onNodesChange(c: NodeChangeset<WfNode>): void
  onEdgesChange(c: EdgeChangeset<WfEdge>): void
  connect(c: Connection): void
  addNode(kind: Kind, x: number, y: number): void
  patchNode(id: string, d: Partial<NodeData>): void
  patchEdge(id: string, label: string): void
  setCatalog(c: Workflow['catalog']): void
  clear(): void
  removeNode(id: string): void
  removeEdge(id: string): void
  snapshot(): Workflow
}

const uid = () => crypto.randomUUID().slice(0, 8)
const fromWf = (wf: Workflow) => ({
  nodes: wf.nodes.map<WfNode>((n) => ({ id: n.id, type: 'step', position: { x: n.x, y: n.y }, data: { kind: n.kind, name: n.name, ref: n.ref, input: n.input, output: n.output } })),
  edges: wf.edges.map<WfEdge>((e) => ({ id: e.id, source: e.source, target: e.target, type: 'flow', data: { label: e.label } })),
  catalog: wf.catalog,
})

let timer: ReturnType<typeof setTimeout>
export const useStore = create<State>((set, get) => {
  // Every change goes through here so saving can't be forgotten.
  const commit = (p: Partial<State>) => {
    set(p)
    if (!get().ready) return // never save before the stored workflow has loaded, or an empty canvas would overwrite it
    set({ status: 'saving…' })
    clearTimeout(timer)
    timer = setTimeout(async () => set({ status: (await saveWorkflow(get().snapshot())) === 'synced' ? 'saved' : 'local only' }), 400)
  }
  return {
    nodes: [], edges: [], catalog: EMPTY.catalog, detected: { skills: [], mcps: [] }, ready: false, status: 'saved',
    async scan() {
      try {
        const d = await (await fetch('/api/local')).json()
        set({ detected: { skills: d.skills ?? [], mcps: d.mcps ?? [] } })
      } catch { /* API offline: only the custom list shows */ }
    },
    async load() {
      void get().scan()
      set({ ...fromWf(await loadWorkflow()), ready: true })
    },
    onNodesChange: (c) => commit({ nodes: applyNodeChanges(get().nodes, c) }),
    onEdgesChange: (c) => commit({ edges: applyEdgeChanges(get().edges, c) }),
    connect({ source, target }) {
      if (!source || !target || source === target) return
      const src = get().nodes.find((n) => n.id === source)
      const out = get().edges.filter((e) => e.source === source).length
      const label = src?.data.kind === 'decision' ? ['Yes', 'No'][out] ?? '' : ''
      commit({ edges: [...get().edges, { id: uid(), source, target, type: 'flow', data: { label } }] })
    },
    addNode(kind, x, y) {
      // step right until the spot is free, so new cards never stack on old ones
      while (get().nodes.some((n) => Math.abs(n.position.x - x) < 300 && Math.abs(n.position.y - y) < 120)) x += 320
      commit({ nodes: [...get().nodes, { id: uid(), type: 'step', position: { x, y }, data: { kind, name: kind === 'decision' ? 'Question?' : 'New step', ref: '', input: '', output: '' } }] })
    },
    patchNode: (id, d) => commit({ nodes: get().nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...d } } : n)) }),
    patchEdge: (id, label) => commit({ edges: get().edges.map((e) => (e.id === id ? { ...e, data: { label } } : e)) }),
    setCatalog: (catalog) => commit({ catalog }),
    clear: () => commit({ nodes: [], edges: [] }),
    removeNode: (id) => commit({ nodes: get().nodes.filter((n) => n.id !== id), edges: get().edges.filter((e) => e.source !== id && e.target !== id) }),
    removeEdge: (id) => commit({ edges: get().edges.filter((e) => e.id !== id) }),
    snapshot: () => ({
      nodes: get().nodes.map((n) => ({ id: n.id, x: n.position.x, y: n.position.y, ...n.data })),
      edges: get().edges.map((e) => ({ id: e.id, source: e.source, target: e.target, label: e.data?.label ?? '' })),
      catalog: get().catalog,
    }),
  }
})

// Dev only: a hot-swapped store would reset to empty and never reload; force a full page reload instead.
if (import.meta.hot) import.meta.hot.accept(() => location.reload())
