import type { Agent, AgentId } from '../../lib/types'
import { STATUS_META } from '../../lib/agents'

export function SceneFallback({ agents, selected, onSelect }: { agents: Agent[]; selected: AgentId | null; onSelect: (id: AgentId) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3 lg:grid-cols-4">
      {agents.map((a) => {
        const meta = STATUS_META[a.status] ?? STATUS_META.idle
        return (
          <button
            key={a.id}
            onClick={() => onSelect(a.id)}
            className="rounded-xl border p-3 text-left transition-colors hover:bg-white/[0.04]"
            style={{ borderColor: selected === a.id ? `${a.accent}88` : 'rgba(148,163,184,0.14)', background: 'rgba(10,17,32,0.8)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-slate-200">{a.name}</span>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} />
            </div>
            <div className="mt-1 text-[10.5px] text-slate-500">{a.zone.replace('leadgen', 'lead generation')}</div>
            <div className="mt-2 font-mono text-[10px]" style={{ color: meta.color }}>
              {meta.label}
            </div>
          </button>
        )
      })}
    </div>
  )
}
