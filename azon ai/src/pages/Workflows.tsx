import { Pause, Play, RotateCw, Square, Workflow as WorkflowIcon, Zap } from 'lucide-react'
import { useStore } from '../store/useStore'
import { PIPELINE } from '../lib/workflow'
import { relTime } from '../lib/format'
import { Button, Empty, Panel, PanelHead, Pill, Progress } from '../components/ui/primitives'
import { WorkflowGraph } from '../components/workflow/WorkflowGraph'
import { WorkflowRunStatus } from '../components/workflow/RunStatus'

export function Workflows() {
  const run = useStore((s) => s.run)
  const tasks = useStore((s) => s.tasks)
  const agents = useStore((s) => s.agents)
  const startWorkflow = useStore((s) => s.startWorkflow)
  const stopWorkflow = useStore((s) => s.stopWorkflow)
  const pauseAll = useStore((s) => s.pauseAll)
  const resumeAll = useStore((s) => s.resumeAll)
  const retryTask = useStore((s) => s.retryTask)
  const pausedAll = useStore((s) => s.pausedAll)

  const running = Boolean(run && ['running', 'paused', 'awaiting_approval'].includes(run.status))
  const progress = run ? (run.status === 'completed' ? 100 : (run.stageIndex / PIPELINE.length) * 100) : 0

  return (
    <div className="space-y-4">
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white/[0.03] text-lavender">
              <WorkflowIcon size={16} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14px] font-semibold text-ivory">Lead generation pipeline</h3>
                <Pill tone={run?.status === 'running' ? 'blue' : run?.status === 'awaiting_approval' ? 'amber' : run?.status === 'completed' ? 'mint' : 'muted'}>
                  {run?.status ?? 'idle'}
                </Pill>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {run
                  ? `${run.leadName} · stage ${Math.min(run.stageIndex + 1, PIPELINE.length)} of ${PIPELINE.length} · started ${relTime(run.startedAt)}`
                  : 'Event-driven state machine · no animation runs without a task'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button size="sm" variant="primary" onClick={() => startWorkflow()} disabled={running}>
              <Zap size={12} /> Start
            </Button>
            <Button size="sm" onClick={() => (pausedAll ? resumeAll() : pauseAll())} disabled={!run || run.status === 'completed'}>
              {pausedAll ? <Play size={12} /> : <Pause size={12} />}
              {pausedAll ? 'Resume' : 'Pause'}
            </Button>
            <Button size="sm" onClick={stopWorkflow} disabled={!running}>
              <Square size={11} /> Stop
            </Button>
          </div>
        </div>
        <div className="px-4 pb-3">
          <Progress value={progress} color={run?.status === 'awaiting_approval' ? '#E8B25C' : '#4C8DFF'} height={5} />
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <Panel className="overflow-hidden">
            <PanelHead title="Pipeline graph" hint="Drag nodes to rearrange · click a node to inspect its agent" icon={<WorkflowIcon size={14} />} />
            <div className="p-3">
              <WorkflowGraph />
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <PanelHead
              title="Task queue"
              hint="Live and historical stage executions"
              icon={<WorkflowIcon size={14} />}
              actions={<Pill>{tasks.length} tasks</Pill>}
            />
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead className="sticky top-0 bg-[#0a1220]">
                  <tr>
                    {['Stage', 'Lead', 'Agent', 'Status', 'Attempt', 'Started', ''].map((h) => (
                      <th key={h} className="label px-3 py-2 font-normal">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t) => {
                    const agent = agents.find((a) => a.id === t.agentId)
                    return (
                      <tr key={t.id} className="table-row">
                        <td className="px-3 py-2 text-[11.5px] text-slate-300">{PIPELINE.find((p) => p.id === t.stage)?.label ?? t.stage}</td>
                        <td className="px-3 py-2 text-[11.5px] text-slate-400">{t.leadName}</td>
                        <td className="px-3 py-2 text-[11px] text-slate-400">{agent?.name ?? t.agentId}</td>
                        <td className="px-3 py-2">
                          <span
                            className="font-mono text-[9.5px] uppercase tracking-[0.06em]"
                            style={{
                              color:
                                t.status === 'completed'
                                  ? '#48C79A'
                                  : t.status === 'failed'
                                    ? '#F0716B'
                                    : t.status === 'awaiting_approval'
                                      ? '#E8B25C'
                                      : t.status === 'running'
                                        ? '#4C8DFF'
                                        : '#8A97AD',
                            }}
                          >
                            {t.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="num px-3 py-2 text-[10.5px] text-slate-500">{t.attempt}</td>
                        <td className="px-3 py-2 font-mono text-[10px] text-slate-500">{relTime(t.startedAt)}</td>
                        <td className="px-3 py-2 text-right">
                          {t.status === 'failed' && (
                            <button onClick={() => retryTask(t.id)} className="inline-flex items-center gap-1 text-[10px] text-coral hover:text-[#F9A19C]">
                              <RotateCw size={10} /> Retry
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {tasks.length === 0 && <Empty title="No tasks yet" hint="Start the workflow to create the first stage task." />}
            </div>
          </Panel>
        </div>

        <div className="space-y-4 xl:col-span-4">
          <WorkflowRunStatus />
          <Panel className="overflow-hidden">
            <PanelHead title="Run history" hint="Every stage transition, newest last" />
            <div className="max-h-[360px] overflow-y-auto p-3">
              {!run || run.history.length === 0 ? (
                <p className="px-1 py-6 text-center text-[11.5px] text-slate-500">No run in this session yet.</p>
              ) : (
                <ol className="relative space-y-2.5 border-l border-line pl-4">
                  {run.history.map((h) => (
                    <li key={h.id} className="relative">
                      <span
                        className="absolute -left-[21px] top-1 h-2 w-2 rounded-full"
                        style={{ background: h.status === 'completed' ? '#48C79A' : h.status === 'failed' ? '#F0716B' : '#4C8DFF' }}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-slate-300">
                          {PIPELINE.find((p) => p.id === h.stage)?.label ?? h.stage}
                        </span>
                        <span className="font-mono text-[9px] text-slate-500">{relTime(h.at)}</span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-slate-500">{h.note}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
