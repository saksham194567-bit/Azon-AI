import { useMemo } from 'react'
import { ArrowRight, Bot, CirclePause, CirclePlay, ExternalLink, RotateCw, X } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { STATUS_META } from '../../lib/agents'
import { STAGE_LABEL } from '../../lib/workflow'
import { relTime } from '../../lib/format'
import { Button, Empty, Panel, Pill, StatusBadge, Tabs, cx } from '../ui/primitives'
import { ActivityFeed } from '../feed/ActivityFeed'

export function AgentInspector({ agentId }: { agentId: string }) {
  const agents = useStore((s) => s.agents)
  const tasks = useStore((s) => s.tasks)
  const selectAgent = useStore((s) => s.selectAgent)
  const setPage = useStore((s) => s.setPage)
  const toggleAgentPause = useStore((s) => s.toggleAgentPause)
  const retryTask = useStore((s) => s.retryTask)
  const tab = useStore((s) => s.inspectorTab)
  const setTab = useStore((s) => s.setInspectorTab)

  const agent = agents.find((a) => a.id === agentId)
  const agentTasks = useMemo(() => tasks.filter((t) => t.agentId === agentId).slice(0, 30), [tasks, agentId])
  const failedTask = agentTasks.find((t) => t.status === 'failed')
  const activeTask = agentTasks.find((t) => t.status === 'running' || t.status === 'awaiting_approval')
  const connections = agent ? agents.filter((a) => agent.connectsTo.includes(a.id)) : []

  if (!agent) return null
  const meta = STATUS_META[agent.status] ?? STATUS_META.idle
  const isActive = ['working', 'researching', 'delegating', 'outreach', 'waiting_approval'].includes(agent.status)

  return (
    <Panel as="aside" className="flex min-h-0 flex-col overflow-hidden">
      <div className="border-b border-line px-4 py-3.5">
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-[13px] font-semibold"
            style={{ borderColor: `${agent.accent}55`, background: `${agent.accent}18`, color: agent.accent }}
          >
            {agent.name
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-[14px] font-semibold text-ivory">{agent.name}</h3>
              <StatusBadge status={agent.status} />
            </div>
            <p className="mt-1 text-[11.5px] leading-snug text-slate-400">{agent.role}</p>
          </div>
          <button onClick={() => selectAgent(null)} className="btn btn-ghost btn-sm h-7 w-7 shrink-0 px-0" aria-label="Close inspector">
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-line px-3 py-2">
        <Tabs
          tabs={[
            { id: 'overview', label: 'Overview' },
            { id: 'activity', label: 'Activity', count: agentTasks.length },
          ]}
          value={tab}
          onChange={setTab}
        />
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => toggleAgentPause(agent.id)}
            className="chip hover:text-slate-200"
            title={agent.paused ? 'Resume agent' : 'Pause agent'}
          >
            {agent.paused ? <CirclePlay size={12} /> : <CirclePause size={12} />}
            {agent.paused ? 'Resume' : 'Pause'}
          </button>
          <button
            onClick={() => setPage('agents')}
            className="chip hover:text-slate-200"
            title="Open full agent profile"
          >
            <ExternalLink size={12} /> Inspect
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {tab === 'overview' ? (
          <div className="space-y-3.5 p-3.5">
            <div
              className="rounded-xl border p-3"
              style={{ borderColor: `${meta.color}33`, background: `${meta.color}0d` }}
            >
              <div className="flex items-center justify-between">
                <span className="label">Current task</span>
                {agent.currentStage && <Pill tone="muted">{STAGE_LABEL[agent.currentStage]}</Pill>}
              </div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-slate-200">
                {agent.currentTask ?? (agent.status === 'idle' ? 'Idle — waiting for the next delegated stage.' : meta.description)}
              </p>
              <div className="mt-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
                <span>{meta.label}</span>
                <span className="text-slate-700">·</span>
                <span>last active {relTime(agent.lastActive)}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Completed', value: agent.completed, color: '#48C79A' },
                { label: 'Pending', value: agent.pending, color: '#4C8DFF' },
                { label: 'Failed', value: agent.failed, color: '#F0716B' },
              ].map((s) => (
                <div key={s.label} className="panel-inset px-2.5 py-2">
                  <div className="label">{s.label}</div>
                  <div className="num mt-1 text-[17px] leading-none" style={{ color: s.color }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="label mb-1.5">Capabilities</div>
              <div className="flex flex-wrap gap-1.5">
                {agent.skills.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="panel-inset p-2.5">
                <div className="label mb-1.5">Inputs</div>
                <ul className="space-y-1">
                  {agent.inputs.map((i) => (
                    <li key={i} className="flex gap-1.5 text-[11px] leading-snug text-slate-400">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-slate-600" />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="panel-inset p-2.5">
                <div className="label mb-1.5">Outputs</div>
                <ul className="space-y-1">
                  {agent.outputs.map((o) => (
                    <li key={o} className="flex gap-1.5 text-[11px] leading-snug text-slate-400">
                      <ArrowRight size={10} className="mt-[3px] shrink-0 text-slate-600" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="label mb-1.5">Connected agents</div>
              <div className="flex flex-wrap gap-1.5">
                {connections.map((c) => (
                  <button key={c.id} onClick={() => selectAgent(c.id)} className="chip hover:border-white/25 hover:text-slate-200">
                    <span className="h-1 w-1 rounded-full" style={{ background: c.accent }} />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="label">Recent activity</span>
                <button onClick={() => setTab('activity')} className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500 hover:text-slate-300">
                  View all
                </button>
              </div>
              <div className="panel-inset overflow-hidden">
                <ActivityFeed agentId={agent.id} limit={4} showFilters={false} dense />
              </div>
            </div>

            {activeTask && (
              <div className="panel-inset p-2.5">
                <div className="label mb-1">Active task</div>
                <p className="text-[11.5px] text-slate-300">
                  {STAGE_LABEL[activeTask.stage]} · {activeTask.leadName}
                </p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
                  started {relTime(activeTask.startedAt)} · attempt {activeTask.attempt}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="border-b border-line px-3.5 py-2">
              <span className="label">Task history</span>
            </div>
            {agentTasks.length === 0 && <Empty title="No tasks yet" hint="This agent has not received a delegated stage in this session." />}
            <div className="divide-y divide-[rgba(148,163,184,0.07)]">
              {agentTasks.map((t) => (
                <div key={t.id} className="px-3.5 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-medium text-slate-200">
                      {STAGE_LABEL[t.stage]} · {t.leadName}
                    </span>
                    <span
                      className="font-mono text-[9px] uppercase tracking-[0.08em]"
                      style={{
                        color:
                          t.status === 'completed'
                            ? '#48C79A'
                            : t.status === 'failed'
                              ? '#F0716B'
                              : t.status === 'awaiting_approval'
                                ? '#E8B25C'
                                : '#8A97AD',
                      }}
                    >
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className={cx('mt-0.5 text-[11px]', t.error ? 'text-coral/90' : 'text-slate-500')}>
                    {t.error ?? t.output ?? 'In progress'}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="font-mono text-[9px] text-slate-600">
                      {relTime(t.startedAt)} · attempt {t.attempt}
                    </span>
                    {t.status === 'failed' && (
                      <button onClick={() => retryTask(t.id)} className="flex items-center gap-1 text-[10px] text-coral hover:text-[#F9A19C]">
                        <RotateCw size={10} /> Retry
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line px-3.5 py-2">
              <Button size="sm" onClick={() => setPage('agents')} className="w-full">
                <Bot size={13} /> Open agent workspace
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 border-t border-line bg-black/20 px-3 py-2.5">
        <Button size="sm" variant={agent.paused ? 'primary' : 'default'} onClick={() => toggleAgentPause(agent.id)} className="flex-1">
          {agent.paused ? <CirclePlay size={13} /> : <CirclePause size={13} />}
          {agent.paused ? 'Resume' : 'Pause'}
        </Button>
        <Button size="sm" onClick={() => failedTask && retryTask(failedTask.id)} disabled={!failedTask} className="flex-1">
          <RotateCw size={13} /> Retry task
        </Button>
      </div>
    </Panel>
  )
}
