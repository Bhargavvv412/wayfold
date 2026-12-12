import { Handle, Position, type NodeProps } from '@xyflow/react'
import { motion } from 'motion/react'
import { Icon } from './Icons'
import { KIND_META } from './schema'
import { useStore, type WfNode } from './store'

export function StepNode({ id, data, selected }: NodeProps<WfNode>) {
  const patch = useStore((s) => s.patchNode)
  const catalog = useStore((s) => s.catalog)
  const detected = useStore((s) => s.detected)
  const remove = useStore((s) => s.removeNode)
  const meta = KIND_META[data.kind]
  const key = data.kind === 'skill' ? 'skills' : data.kind === 'mcp' ? 'mcps' : null
  const custom = key ? catalog[key] : []
  const found = key ? detected[key].filter((x) => !custom.includes(x)) : []
  const row = (k: 'input' | 'output', label: string) => (
    <label className="flex items-center gap-2 text-[12px] text-[#9aa0b4]">
      <span className="w-8 shrink-0 font-medium">{label}</span>
      <input className="field nodrag" value={data[k]} onChange={(e) => patch(id, { [k]: e.target.value })} placeholder={k === 'input' ? 'what it receives' : 'what it produces'} />
    </label>
  )
  return (
    <motion.div
      initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      style={{ ['--c' as string]: meta.color, borderTopColor: meta.color, boxShadow: selected ? `0 0 0 2px ${meta.color}80, 0 0 28px ${meta.color}30, 0 10px 28px #000a` : '0 10px 28px #000a' }}
      className="w-[280px] rounded-2xl border border-[#262a36] border-t-[3px] bg-[#14161d] p-3.5 flex flex-col gap-2 transition-shadow"
    >
      {data.kind !== 'start' && <Handle type="target" position={Position.Left} />}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: meta.color, background: `${meta.color}1c` }}>
          <Icon name={data.kind} size={12} />{meta.label}
        </span>
        <button className="icon-btn nodrag" title="Delete card" aria-label={`Delete ${data.name || 'card'}`} onClick={() => remove(id)}><Icon name="trash" /></button>
      </div>
      <input aria-label="Step name" className="field nodrag !text-[16px] !font-semibold" value={data.name} onChange={(e) => patch(id, { name: e.target.value })} />
      {key && (
        <select aria-label={key === 'mcps' ? 'MCP' : 'Skill'} className="field nodrag mono !text-[12px]" value={data.ref} onChange={(e) => patch(id, { ref: e.target.value })}>
          <option value="">Pick {key === 'mcps' ? 'an MCP' : 'a skill'}…</option>
          {data.ref && !custom.includes(data.ref) && !found.includes(data.ref) && <option>{data.ref}</option>}
          {custom.length > 0 && <optgroup label="My list">{custom.map((o) => <option key={o}>{o}</option>)}</optgroup>}
          {found.length > 0 && <optgroup label="Found on this computer">{found.map((o) => <option key={o}>{o}</option>)}</optgroup>}
        </select>
      )}
      {row('input', 'In')}
      {row('output', 'Out')}
      <Handle type="source" position={Position.Right} />
    </motion.div>
  )
}
