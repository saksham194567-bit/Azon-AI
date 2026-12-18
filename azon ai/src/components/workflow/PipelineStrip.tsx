import { ArrowRight, Check, CircleDot, Loader2 } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { PIPELINE } from '../../lib/workflow'
import { STATUS_META } from '../../lib/agents'
import { cx } from '../ui/primitives'

export function stageVisual(run: { stageIndex: number; status: string } | null, index: number) {
  if (!run) return 'queued' as const
  if (run.status === 'completed' || index < run.stageIndex) return 'completed' as const
  if (index === run.stageIndex) {
    if (run.status === 'awaiting_approval') return 'awaiting' as const
    if (run.status === 'paused') return 'paused' as const
    if (run.status === 'running') return 'running' as const
    return 'queued' as const
  }
  return 'queued' as const
}

export function PipelineStrip({ compact = false }: { compact?: boolean }) {
  const run = useStore((s) => s.run)
  const agents = useStore((s) => s.agents)
  const selectAgent = useStore((s) => s.selectAgent)

  return (
    <div className="overflow-x-auto">
      <div className={cx('flex min-w-[820px] items-stretch', compact ? 'gap-1 p-3' : 'gap-1.5 p-4')}>
        {PIPELINE.map((stage, i) => {
          const visual = stageVisual(run, i)
          const agent = agents.find((a) => a.id === stage.agentId)!
          const color =
            visual === 'completed'
              ? '#48C79A'
              : visual === 'running'
                ? '#4C8DFF'
                : visual === 'awaiting'
                  ? '#E8B25C'
                  : visual === 'paused'
                    ? '#8A97AD'
                    : '#5F6C82'
          return (
            <div key={stage.id} className="flex min-w-0 flex-1 items-center">
              <button
                onClick={() => selectAgent(stage.agentId)}
                className={cx(
                  'group relative min-w-0 flex-1 rounded-xl border px-2.5 py-2 text-left transition-colors',
                  visual === 'running' ? 'border-electric/40 bg-electric/[0.07]' : 'border-line bg-white/[0.018] hover:border-white/20',
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {visual === 'completed' ? (
                    <Check size={11} className="text-mint" />
                  ) : visual === 'running' ? (
                    <Loader2 size={11} className="animate-spin text-electric" />
                  ) : (
                    <CircleDot size={10} style={{ color }} />
                  )}
                </div>
                <div className="mt-1 truncate text-[11.5px] font-medium text-slate-200">{stage.label}</div>
                <div className="truncate text-[10px] text-slate-500">{agent.name}</div>
                <span className="absolute inset-x-2 bottom-0 h-px" style={{ background: color, opacity: visual === 'queued' ? 0.25 : 0.8 }} />
              </button>
              {i < PIPELINE.length - 1 && (
                <ArrowRight
                  size={12}
                  className={cx('mx-0.5 shrink-0', visual === 'completed' ? 'text-mint/70' : 'text-slate-700')}
                />
              )}
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-2">
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
          <span className="h-1 w-1 rounded-full bg-slate-500" /> queued
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-400">
          <span className="h-1 w-1 rounded-full bg-electric" /> running
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-400">
          <span className="h-1 w-1 rounded-full bg-amber" /> approval
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-400">
          <span className="h-1 w-1 rounded-full bg-mint" /> completed
        </span>
        <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
          {run && ['running', 'paused', 'awaiting_approval'].includes(run.status)
            ? `${run.leadName} · stage ${Math.min(run.stageIndex + 1, 10)}/10`
            : 'pipeline idle'}
        </span>
      </div>
    </div>
  )
}
