import { useMemo, useState } from 'react'
import { ListFilter } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { EVENT_META } from '../../lib/eventMeta'
import { STATUS_META } from '../../lib/agents'
import { clock, relTime } from '../../lib/format'
import { cx } from '../ui/primitives'
import type { AgentId, EventType, TaskStatus } from '../../lib/types'

export function ActivityFeed({
  limit = 40,
  showFilters = true,
  agentId,
  dense = false,
}: {
  limit?: number
  showFilters?: boolean
  agentId?: AgentId
  dense?: boolean
}) {
  const events = useStore((s) => s.events)
  const agents = useStore((s) => s.agents)
  const [type, setType] = useState<'all' | EventType>('all')
  const [status, setStatus] = useState<'all' | TaskStatus>('all')
  const [agent, setAgent] = useState<'all' | AgentId>(agentId ?? 'all')

  const filtered = useMemo(
    () =>
      events
        .filter((e) => (agentId ? e.agentId === agentId : agent === 'all' || e.agentId === agent))
        .filter((e) => type === 'all' || e.type === type)
        .filter((e) => status === 'all' || e.status === status)
        .slice(0, limit),
    [events, agent, agentId, type, status, limit],
  )

  return (
    <div>
      {showFilters && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-line px-3 py-2">
          <ListFilter size={12} className="text-slate-500" />
          {!agentId && (
            <select
              value={agent}
              onChange={(e) => setAgent(e.target.value as typeof agent)}
              aria-label="Filter by agent"
              className="h-7 rounded-md border border-line bg-[#080f1c] px-1.5 text-[10.5px] text-slate-300"
            >
              <option value="all">All agents</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          )}
          <select
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
            aria-label="Filter by event type"
            className="h-7 rounded-md border border-line bg-[#080f1c] px-1.5 text-[10.5px] text-slate-300"
          >
            <option value="all">All types</option>
            {(Object.keys(EVENT_META) as EventType[]).map((t) => (
              <option key={t} value={t}>
                {EVENT_META[t].label}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
            aria-label="Filter by status"
            className="h-7 rounded-md border border-line bg-[#080f1c] px-1.5 text-[10.5px] text-slate-300"
          >
            <option value="all">All statuses</option>
            <option value="running">Running</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="awaiting_approval">Awaiting approval</option>
            <option value="stopped">Stopped</option>
          </select>
          <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500">{filtered.length} events</span>
        </div>
      )}
      <div className={cx('divide-y divide-[rgba(148,163,184,0.07)]', dense && 'text-[11px]')}>
        {filtered.length === 0 && (
          <div className="px-4 py-10 text-center text-[12px] text-slate-500">
            No events match these filters yet. Start a workflow to generate activity.
          </div>
        )}
        {filtered.map((e) => {
          const meta = EVENT_META[e.type]
          const agentMeta = agents.find((a) => a.id === e.agentId)
          return (
            <div key={e.id} className="flex items-start gap-2.5 px-3.5 py-2 transition-colors hover:bg-white/[0.018]">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: meta.color }} />
              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] leading-snug text-slate-300">{e.message}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-slate-500">
                  <span style={{ color: agentMeta ? STATUS_META[agentMeta.status].color : undefined }}>{agentMeta?.name ?? e.agentId}</span>
                  <span className="text-slate-700">·</span>
                  <span>{meta.label}</span>
                  <span className="text-slate-700">·</span>
                  <span style={{ color: e.status === 'failed' ? '#F0716B' : e.status === 'awaiting_approval' ? '#E8B25C' : undefined }}>
                    {e.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <time
                className="shrink-0 pt-0.5 font-mono text-[9px] text-slate-500"
                title={clock(e.ts)}
              >
                {relTime(e.ts)}
              </time>
            </div>
          )
        })}
      </div>
    </div>
  )
}
