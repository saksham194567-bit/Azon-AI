import { Activity, Bot, CircleDot, ShieldAlert } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { PIPELINE } from '../../lib/workflow'
import { relTime } from '../../lib/format'
import { Panel, PanelHead, Pill } from '../ui/primitives'

export function WorkflowRunStatus() {
  const run = useStore((s) => s.run)
  const agents = useStore((s) => s.agents)
  const approvals = useStore((s) => s.approvals.filter((a) => a.status === 'pending'))
  const stage = run ? PIPELINE[Math.min(run.stageIndex, PIPELINE.length - 1)] : null
  const director = agents.find((a) => a.id === 'director')!
  const stageAgent = stage ? agents.find((a) => a.id === stage.agentId) : null

  return (
    <Panel className="overflow-hidden">
      <PanelHead title="Run control" hint="Director-led delegation" icon={<Activity size={14} />} />
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-lavender/30 bg-lavender/10 text-lavender">
            <Bot size={14} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-medium text-slate-200">{director.name}</div>
            <div className="truncate text-[10.5px] text-slate-500">{director.currentTask ?? 'Monitoring the pipeline'}</div>
          </div>
          <Pill tone={run?.status === 'awaiting_approval' ? 'amber' : 'muted'}>{run?.status ?? 'idle'}</Pill>
        </div>

        <div className="panel-inset p-3">
          <div className="label mb-1">Current stage</div>
          {stage && stageAgent ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-slate-200">
                  {stage.label} · {stageAgent.name}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
                  {run ? `${run.stageIndex + 1}/${PIPELINE.length}` : ''}
                </span>
              </div>
              <p className="mt-1 text-[10.5px] leading-snug text-slate-500">
                {stageAgent.currentTask ?? 'Waiting for the Director to delegate.'}
              </p>
            </>
          ) : (
            <p className="text-[11px] text-slate-500">No active run.</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="panel-inset px-2.5 py-2">
            <div className="label">Stage tasks</div>
            <div className="num mt-1 text-[16px] text-slate-200">{PIPELINE.length}</div>
          </div>
          <div className="panel-inset px-2.5 py-2">
            <div className="label">Approvals</div>
            <div className="num mt-1 text-[16px] text-amber">{approvals.length}</div>
          </div>
        </div>

        {approvals.length > 0 && (
          <div className="rounded-lg border border-amber/25 bg-amber/[0.07] p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-amber">
              <ShieldAlert size={12} /> Human approval required
            </div>
            <p className="mt-1 text-[10.5px] leading-snug text-amber/80">
              The pipeline is paused before sending. Open Outreach Campaigns to review the draft.
            </p>
          </div>
        )}

        <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
          <CircleDot size={9} /> last transition {relTime(run?.history[run.history.length - 1]?.at)}
        </div>
      </div>
    </Panel>
  )
}
