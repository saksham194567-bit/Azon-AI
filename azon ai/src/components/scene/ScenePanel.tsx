import { lazy, Suspense, useState } from 'react'
import { Gauge, Maximize2, Minimize2, MousePointer2, RotateCcw, Sparkles, X } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { STATUS_META } from '../../lib/agents'
import { usePrefersReducedMotion, supportsWebGL } from '../../lib/useMotion'
import { Button, Pill, cx } from '../ui/primitives'
import { SceneFallback } from './SceneFallback'
import type { Quality } from '../../lib/types'

const OfficeScene = lazy(() => import('./OfficeScene'))

const QUALITY_LABEL: Record<Quality, string> = { high: 'High', balanced: 'Balanced', performance: 'Performance' }
const NEXT_QUALITY: Record<Quality, Quality> = { high: 'balanced', balanced: 'performance', performance: 'high' }

function SceneSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0a1120]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-electric/80" />
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">Preparing the office</p>
      </div>
    </div>
  )
}

export function ScenePanel() {
  const agents = useStore((s) => s.agents)
  const selected = useStore((s) => s.selectedAgent)
  const selectAgent = useStore((s) => s.selectAgent)
  const quality = useStore((s) => s.settings.quality)
  const updateSettings = useStore((s) => s.updateSettings)
  const reducedSetting = useStore((s) => s.settings.reducedMotion)
  const demoMode = useStore((s) => s.settings.demoMode)
  const handoff = useStore((s) => s.handoff)
  const leadCount = useStore((s) => s.leads.filter((l) => !l.duplicateOf).length)
  const run = useStore((s) => s.run)
  const prefersReduced = usePrefersReducedMotion()
  const motion = !reducedSetting && !prefersReduced
  const [resetKey, setResetKey] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [hasWebGL] = useState(supportsWebGL)
  const selectedAgent = agents.find((a) => a.id === selected)

  const stageLabel = run ? `Stage ${Math.min(run.stageIndex + 1, 10)} of 10` : null

  return (
    <div className={cx('panel overflow-hidden', expanded && 'fixed inset-3 z-40 flex flex-col shadow-2xl')}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-white/[0.03] text-lavender">
            <Sparkles size={14} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[13.5px] font-semibold text-slate-100">Virtual Office</h3>
              <span className="flex items-center gap-1.5 rounded border border-line bg-black/30 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                <span className="h-1 w-1 rounded-full bg-mint" /> {agents.length} agents
              </span>
              {demoMode && <Pill tone="violet">Demo simulation</Pill>}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {run && ['running', 'paused', 'awaiting_approval'].includes(run.status)
                ? `${run.leadName} · ${stageLabel} · ${run.status.replace('_', ' ')}`
                : 'Live status-driven workspace · click an agent to inspect'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => updateSettings({ quality: NEXT_QUALITY[quality] })}
            className="chip hover:text-slate-200"
            title="Rendering quality"
          >
            <Gauge size={12} /> {QUALITY_LABEL[quality]}
          </button>
          <button onClick={() => setResetKey((k) => k + 1)} className="chip hover:text-slate-200" title="Reset camera">
            <RotateCcw size={12} /> Reset
          </button>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="chip hover:text-slate-200"
            title={expanded ? 'Exit expanded view' : 'Expand office'}
          >
            {expanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            {expanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      <div className={cx('relative w-full overflow-hidden', expanded ? 'flex-1' : 'h-[500px] xl:h-[560px]')}>
        {hasWebGL ? (
          <Suspense fallback={<SceneSkeleton />}>
            <OfficeScene
              agents={agents}
              selected={selected}
              onSelect={selectAgent}
              quality={quality}
              motion={motion}
              resetKey={resetKey}
              handoff={handoff}
              leadCount={leadCount}
            />
          </Suspense>
        ) : (
          <div className="h-full overflow-y-auto bg-[#0a1120]">
            <div className="border-b border-line px-4 py-3 text-[11.5px] text-slate-400">
              WebGL is unavailable in this browser, so the office is shown as a status grid. Every action still works.
            </div>
            <SceneFallback agents={agents} selected={selected} onSelect={selectAgent} />
          </div>
        )}

        {selectedAgent && (
          <div className="pointer-events-auto absolute left-3 top-3 flex items-center gap-2 rounded-lg border border-line bg-[#070d19]/90 px-2.5 py-1.5 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_META[selectedAgent.status].color }} />
            <span className="text-[11.5px] font-medium text-slate-200">{selectedAgent.name}</span>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em]" style={{ color: STATUS_META[selectedAgent.status].color }}>
              {STATUS_META[selectedAgent.status].label}
            </span>
            <button onClick={() => selectAgent(null)} aria-label="Clear selection" className="text-slate-500 hover:text-slate-200">
              <X size={12} />
            </button>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-[#060c17]/90 to-transparent px-3 pb-2.5 pt-8">
          <div className="flex flex-wrap items-center gap-2">
            {(['working', 'researching', 'outreach', 'waiting_approval', 'completed', 'failed'] as const).map((s) => (
              <span key={s} className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-400">
                <span className="h-1 w-1 rounded-full" style={{ background: STATUS_META[s].color }} />
                {STATUS_META[s].label}
              </span>
            ))}
          </div>
          <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
            <MousePointer2 size={10} /> drag to orbit · scroll to zoom · click an agent
          </span>
        </div>
      </div>

      {expanded && (
        <div className="flex items-center justify-between border-t border-line px-4 py-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">AZON AI · virtual headquarters</span>
          <Button size="sm" variant="ghost" onClick={() => setExpanded(false)}>
            Close expanded view
          </Button>
        </div>
      )}
    </div>
  )
}
