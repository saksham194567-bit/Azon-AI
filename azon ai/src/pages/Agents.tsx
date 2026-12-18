import { useMemo } from 'react'
import { Bot, CirclePause, CirclePlay, Crosshair, ExternalLink } from 'lucide-react'
import { useStore } from '../store/useStore'
import { STATUS_META, ZONES } from '../lib/agents'
import { relTime } from '../lib/format'
import { Button, Panel, PanelHead, Pill, StatusBadge } from '../components/ui/primitives'
import { AgentInspector } from '../components/inspector/AgentInspector'

export function Agents() {
  const agents = useStore((s) => s.agents)
  const selected = useStore((s) => s.selectedAgent)
  const selectAgent = useStore((s) => s.selectAgent)
  const toggleAgentPause = useStore((s) => s.toggleAgentPause)
  const setPage = useStore((s) => s.setPage)

  const counts = useMemo(
    () => ({
      active: agents.filter((a) => ['working', 'researching', 'delegating', 'outreach'].includes(a.status)).length,
      idle: agents.filter((a) => a.status === 'idle').length,
      waiting: agents.filter((a) => a.status === 'waiting_approval').length,
      failed: agents.filter((a) => a.status === 'failed').length,
    }),
    [agents],
  )

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: 'Active', value: counts.active, color: '#4C8DFF' },
            { label: 'Idle', value: counts.idle, color: '#8A97AD' },
            { label: 'Awaiting approval', value: counts.waiting, color: '#E8B25C' },
            { label: 'Failed', value: counts.failed, color: '#F0716B' },
          ].map((s) => (
            <Panel key={s.label} className="px-3.5 py-3">
              <div className="label">{s.label}</div>
              <div className="num mt-1 text-[22px] leading-none" style={{ color: s.color }}>
                {s.value}
              </div>
            </Panel>
          ))}
        </div>

        <Panel className="overflow-hidden">
          <PanelHead
            title="The workforce"
            hint="Exactly 11 agents · names and roles are configurable in Settings"
            icon={<Bot size={14} />}
            actions={<Pill tone="violet">{agents.length} agents</Pill>}
          />
          <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
            {agents.map((a) => {
              const meta = STATUS_META[a.status] ?? STATUS_META.idle
              return (
                <div
                  key={a.id}
                  className="group relative rounded-xl border border-line bg-white/[0.015] p-3 transition-colors hover:border-white/20"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[12px] font-semibold"
                      style={{ borderColor: `${a.accent}55`, background: `${a.accent}16`, color: a.accent }}
                    >
                      {a.name
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="truncate text-[12.5px] font-semibold text-slate-100">{a.name}</h4>
                        <StatusBadge status={a.status} />
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">{a.role}</p>
                    </div>
                  </div>

                  <div className="mt-2.5 min-h-[34px] rounded-lg border border-line/70 bg-black/20 px-2 py-1.5">
                    <p className="line-clamp-2 text-[10.5px] leading-snug text-slate-400">
                      {a.currentTask ?? (a.status === 'idle' ? 'Idle — available for the next stage' : meta.description)}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.06em] text-slate-500">
                      <span>{a.completed} done</span>
                      <span className="text-slate-700">·</span>
                      <span className={a.failed ? 'text-coral' : ''}>{a.failed} failed</span>
                      <span className="text-slate-700">·</span>
                      <span>{relTime(a.lastActive)}</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                      <button
                        onClick={() => toggleAgentPause(a.id)}
                        className="btn btn-ghost btn-sm h-6 w-6 px-0"
                        title={a.paused ? 'Resume' : 'Pause'}
                        aria-label={a.paused ? `Resume ${a.name}` : `Pause ${a.name}`}
                      >
                        {a.paused ? <CirclePlay size={12} /> : <CirclePause size={12} />}
                      </button>
                      <button
                        onClick={() => selectAgent(a.id)}
                        className="btn btn-ghost btn-sm h-6 w-6 px-0"
                        title="Inspect"
                        aria-label={`Inspect ${a.name}`}
                      >
                        <Crosshair size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="chip !h-[18px] !text-[9.5px]">{ZONES[a.zone].label}</span>
                    {a.paused && <span className="chip !h-[18px] border-amber/30 !text-[9.5px] text-amber">Paused</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </Panel>
      </div>

      <div className="xl:sticky xl:top-[104px] xl:h-[calc(100vh-128px)]">
        {selected ? (
          <AgentInspector agentId={selected} />
        ) : (
          <Panel className="overflow-hidden">
            <PanelHead title="Agent inspector" hint="Select an agent to open its profile" icon={<Crosshair size={14} />} />
            <div className="space-y-3 p-4">
              <p className="text-[11.5px] leading-relaxed text-slate-400">
                Click any agent card or workstation to focus the camera and inspect its current task, connected agents, task
                history and retry options.
              </p>
              <div className="panel-inset p-3">
                <div className="label mb-2">Department zones</div>
                <div className="space-y-1.5">
                  {Object.entries(ZONES).map(([key, z]) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-sm" style={{ background: z.color }} />
                      <span className="flex-1 text-[11px] text-slate-400">{z.label}</span>
                      <span className="font-mono text-[9px] text-slate-500">
                        {agents.filter((a) => a.zone === key).length}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <Button size="sm" className="w-full" onClick={() => setPage('command')}>
                <ExternalLink size={12} /> Open 3D office
              </Button>
            </div>
          </Panel>
        )}
      </div>
    </div>
  )
}
