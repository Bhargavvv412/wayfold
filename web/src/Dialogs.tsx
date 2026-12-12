import { useEffect, useState, type ReactNode } from 'react'
import { toJson, toMarkdown } from './export'
import { Icon } from './Icons'
import { useStore } from './store'

function Modal({ title, onClose, children }: { title: string; onClose(): void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="bar !block w-[680px] max-w-[92vw] !p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose} autoFocus><Icon name="close" size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ExportDialog({ onClose }: { onClose(): void }) {
  const [fmt, setFmt] = useState<'md' | 'json'>('md')
  const [copied, setCopied] = useState(false)
  const wf = useStore.getState().snapshot()
  const text = wf.nodes.length ? (fmt === 'md' ? toMarkdown(wf) : toJson(wf)) : 'The canvas is empty. Add a Start card and some steps first.'
  return (
    <Modal title="Export for Claude" onClose={onClose}>
      <div className="mb-3 flex items-center gap-2">
        <div role="group" aria-label="Format" className="flex gap-1 rounded-xl bg-[#0d0f14] p-1">
          <button aria-pressed={fmt === 'md'} className={`btn ${fmt === 'md' ? 'sel' : ''}`} onClick={() => setFmt('md')}>Text</button>
          <button aria-pressed={fmt === 'json'} className={`btn ${fmt === 'json' ? 'sel' : ''}`} onClick={() => setFmt('json')}>JSON</button>
        </div>
        <button className="btn pri ml-auto" onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>
          <Icon name="copy" />{copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <textarea readOnly aria-label="Exported workflow" value={text} className="field mono h-[50vh] resize-none !text-[12.5px] !leading-relaxed" />
    </Modal>
  )
}

export function ListsDialog({ onClose }: { onClose(): void }) {
  const { catalog, setCatalog, detected } = useStore()
  const col = (key: 'skills' | 'mcps', title: string) => (
    <label className="flex-1">
      <span className="mb-1 block font-medium text-[#c9ccd8]">{title} <span className="font-normal text-[#9aa0b4]">· one per line</span></span>
      <textarea className="field mono h-64 resize-none !text-[12.5px]" defaultValue={catalog[key].join('\n')}
        onBlur={(e) => setCatalog({ ...catalog, [key]: [...new Set(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))] })} />
    </label>
  )
  return (
    <Modal title="Edit skills and MCPs" onClose={onClose}>
      <p className="mb-3 text-[#9aa0b4]">Found on this computer: <b className="text-[#e8e9ee]">{detected.skills.length}</b> skills, <b className="text-[#e8e9ee]">{detected.mcps.length}</b> MCPs. They already appear in each card's dropdown. Add your own below.</p>
      <div className="flex gap-3">{col('skills', 'My skills')}{col('mcps', 'My MCPs')}</div>
    </Modal>
  )
}
