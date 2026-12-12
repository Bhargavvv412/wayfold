import { Background, BackgroundVariant, Controls, MiniMap, ReactFlow, ReactFlowProvider, useReactFlow } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { Icon } from './Icons'
import { ExportDialog, ListsDialog } from './Dialogs'
import { FlowEdge } from './FlowEdge'
import { KIND_META, KINDS } from './schema'
import { StepNode } from './StepNode'
import { useStore } from './store'

const nodeTypes = { step: StepNode }
const edgeTypes = { flow: FlowEdge }

function Canvas() {
  const s = useStore()
  const { screenToFlowPosition } = useReactFlow()
  const [dlg, setDlg] = useState<'export' | 'lists' | null>(null)
  useEffect(() => { s.load() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!s.ready) return null
  const add = (k: (typeof KINDS)[number]) => {
    const c = screenToFlowPosition({ x: innerWidth / 2 - 120, y: innerHeight / 2 - 80 })
    s.addNode(k, Math.round(c.x / 12) * 12, Math.round(c.y / 12) * 12)
  }
  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={s.nodes} edges={s.edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
        onNodesChange={s.onNodesChange} onEdgesChange={s.onEdgesChange} onConnect={s.connect}
        snapToGrid snapGrid={[12, 12]} deleteKeyCode={['Backspace', 'Delete']} minZoom={0.2} maxZoom={2} fitView fitViewOptions={{ maxZoom: 1 }} proOptions={{ hideAttribution: true }} style={{ background: '#0b0c10' }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.4} color="#2a2d38" />
        <Controls showInteractive={false} position="bottom-left" />
        <MiniMap pannable zoomable position="bottom-right" maskColor="#0b0c10cc" nodeColor={(n) => KIND_META[(n.data as { kind: keyof typeof KIND_META }).kind].color} />
      </ReactFlow>
      <div className="bar fixed left-3.5 top-3.5 gap-2.5 text-[15px] font-bold">
        <svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 20 L3 6 L13 12 L13 20 M13 12 L23 6 L23 20" fill="none" stroke="#a78bfa" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" /><circle cx="13" cy="20" r="2.2" fill="#34d399" /></svg>
        Wayfold
        <span className="flex items-center gap-1.5 text-[12px] font-normal text-[#9aa0b4]" role="status">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.status === 'saved' ? '#34d399' : '#fbbf24' }} />{s.status}
        </span>
      </div>
      <div className="bar fixed right-3.5 top-3.5">
        <button className="btn" onClick={() => { void s.scan(); setDlg('lists') }}>Edit lists</button>
        <button className="btn" onClick={() => s.nodes.length && confirm('Clear the whole canvas? This cannot be undone.') && s.clear()}>Clear</button>
        <button className="btn pri" onClick={() => setDlg('export')}>Export for Claude</button>
      </div>
      <div className="bar fixed bottom-4 left-1/2 -translate-x-1/2">
        {KINDS.map((k) => (
          <button key={k} className="btn" title={`Add ${KIND_META[k].label} card`} onClick={() => add(k)}>
            <span style={{ color: KIND_META[k].color }}><Icon name={k} size={15} /></span>{KIND_META[k].label}
          </button>
        ))}
      </div>
      {s.nodes.length === 0 && (
        <div className="pointer-events-none fixed inset-0 grid place-items-center">
          <div className="text-center text-[#9aa0b4]">
            <div className="mb-1 text-[18px] font-semibold text-[#e8e9ee]">Draw your workflow</div>
            Add a <b style={{ color: KIND_META.start.color }}>Start</b> card below, then connect steps by dragging between the dots.
          </div>
        </div>
      )}
      <svg width="0" height="0" className="absolute" aria-hidden="true"><defs>
        {KINDS.map((k) => <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill={KIND_META[k].color} /></marker>)}
      </defs></svg>
      {dlg === 'export' && <ExportDialog onClose={() => setDlg(null)} />}
      {dlg === 'lists' && <ListsDialog onClose={() => setDlg(null)} />}
    </div>
  )
}

export default function App() {
  return <MotionConfig reducedMotion="user"><ReactFlowProvider><Canvas /></ReactFlowProvider></MotionConfig>
}
