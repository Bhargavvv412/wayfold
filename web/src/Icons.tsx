import type { Kind } from './schema'

const P: Record<string, string> = {
  start: 'M6 4l14 8-14 8z',
  skill: 'M13 2L4 14h7l-1 8 9-12h-7z',
  mcp: 'M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01',
  decision: 'M12 3l9 9-9 9-9-9z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  close: 'M6 6l12 12M18 6L6 18',
  copy: 'M9 9h11v11H9zM5 15V4h11',
}

export const Icon = ({ name, size = 14 }: { name: Kind | 'trash' | 'close' | 'copy'; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[name]} />
  </svg>
)
