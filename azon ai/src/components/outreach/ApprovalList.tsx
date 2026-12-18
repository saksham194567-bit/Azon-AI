import { useState } from 'react'
import { Check, ChevronDown, ShieldAlert, X } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { relTime } from '../../lib/format'
import { Button, Empty, Pill } from '../ui/primitives'

export function ApprovalList({ limit = 10, compact = false }: { limit?: number; compact?: boolean }) {
  const approvals = useStore((s) => s.approvals)
  const approve = useStore((s) => s.approve)
  const [expanded, setExpanded] = useState<string | null>(null)
  const pending = approvals.filter((a) => a.status === 'pending').slice(0, limit)

  if (pending.length === 0) {
    return <Empty title="Approval queue is clear" hint="Nothing is waiting for a human decision. Outreach stages pause here automatically." />
  }

  return (
    <div className="divide-y divide-[rgba(148,163,184,0.08)]">
      {pending.map((a) => (
        <div key={a.id} className="px-3.5 py-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-amber/30 bg-amber/10 text-amber">
              <ShieldAlert size={12} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[12px] font-medium text-slate-200">{a.leadName}</span>
                <Pill tone="amber">{a.kind === 'outreach' ? 'Email send' : 'Campaign'}</Pill>
                <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">{relTime(a.createdAt)}</span>
              </div>
              <p className="mt-1 truncate text-[11.5px] text-slate-400">{a.subject}</p>
              <button
                onClick={() => setExpanded(expanded === a.id ? null : a.id)}
                className="mt-1 flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500 hover:text-slate-300"
              >
                <ChevronDown size={10} className={expanded === a.id ? 'rotate-180 transition-transform' : 'transition-transform'} />
                {expanded === a.id ? 'Hide draft' : 'Review draft'}
              </button>
              {expanded === a.id && (
                <pre className="mt-2 max-h-44 overflow-y-auto whitespace-pre-wrap rounded-lg border border-line bg-black/30 p-2.5 font-sans text-[11px] leading-relaxed text-slate-300">
                  {a.body}
                </pre>
              )}
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1.5 pl-8">
            <Button size="sm" variant="primary" className="h-7" onClick={() => approve(a.id, 'approved')}>
              <Check size={12} /> Approve
            </Button>
            <Button size="sm" className="h-7" onClick={() => approve(a.id, 'rejected')}>
              <X size={12} /> Reject
            </Button>
            {!compact && (
              <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
                Nothing is sent until approved
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
