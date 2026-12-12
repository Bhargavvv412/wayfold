import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from '@xyflow/react'
import { Icon } from './Icons'
import { KIND_META } from './schema'
import { useStore, type WfEdge } from './store'

export function FlowEdge({ id, source, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, selected }: EdgeProps<WfEdge>) {
  const patch = useStore((s) => s.patchEdge)
  const remove = useStore((s) => s.removeEdge)
  const kind = useStore((s) => s.nodes.find((n) => n.id === source)?.data.kind ?? 'skill')
  const color = KIND_META[kind].color
  const [path, lx, ly] = getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition })
  const label = data?.label ?? ''
  return (
    <>
      <BaseEdge id={id} path={path} className="flow-line" markerEnd={`url(#arrow-${kind})`} interactionWidth={24} style={{ stroke: color, strokeWidth: selected ? 3 : 2, opacity: selected ? 1 : 0.85 }} />
      <EdgeLabelRenderer>
        <div className="nodrag nopan group absolute flex items-center gap-0.5 rounded-full border bg-[#0b0c10] pl-1 pr-0.5 transition-colors" style={{ transform: `translate(-50%,-50%) translate(${lx}px,${ly}px)`, pointerEvents: 'all', borderColor: selected ? color : '#3a3f50' }}>
          <input aria-label="Branch label" placeholder="label" className="bg-transparent px-1.5 py-0.5 text-center text-[12px] font-medium text-[#e8e9ee] outline-none placeholder:text-[#6b7085]"
            style={{ width: `${Math.max(5, label.length + 1)}ch` }} value={label} onChange={(e) => patch(id, e.target.value)} />
          <button className="icon-btn !h-5 !w-5 !rounded-full opacity-60 group-hover:opacity-100 focus-visible:opacity-100" title="Delete line" aria-label="Delete line" onClick={() => remove(id)}><Icon name="close" size={11} /></button>
        </div>
      </EdgeLabelRenderer>
    </>
  )
}
