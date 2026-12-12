import Dexie from 'dexie'
import { DEFAULT_CATALOG, WorkflowSchema, type Workflow } from './schema'

const db = new Dexie('wayfold') as Dexie & { kv: Dexie.Table<{ key: string; value: unknown }, string> }
db.version(1).stores({ kv: 'key' })

export const EMPTY: Workflow = { nodes: [], edges: [], catalog: DEFAULT_CATALOG }

// Local IndexedDB first (works offline); the API copy is only a fallback and a backup.
export async function loadWorkflow(): Promise<Workflow> {
  const local = WorkflowSchema.safeParse((await db.kv.get('wf'))?.value)
  if (local.success) return local.data
  try {
    const r = await fetch('/api/workflow')
    const remote = WorkflowSchema.safeParse(await r.json())
    if (remote.success) return remote.data
  } catch { /* API offline */ }
  return EMPTY
}

export async function saveWorkflow(wf: Workflow): Promise<'synced' | 'local'> {
  await db.kv.put({ key: 'wf', value: wf })
  try {
    const r = await fetch('/api/workflow', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(wf) })
    return r.ok ? 'synced' : 'local'
  } catch { return 'local' }
}
