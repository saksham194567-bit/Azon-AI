import { useMemo } from 'react'
import { ArrowRight, Bot, Gauge, Inbox, Layers, Sparkles } from 'lucide-react'
import { useStore } from '../store/useStore'
import { computeMetrics } from '../lib/metrics'
import { PIPELINE } from '../lib/workflow'
import { STATUS_META } from '../lib/agents'
import { Metric, Panel, PanelHead, Pill, Progress, Button, StatusBadge } from '../components/ui/primitives'
import { ScenePanel } from '../components/scene/ScenePanel'
import { AgentInspector } from '../components/inspector/AgentInspector'
import { ActivityFeed } from '../components/feed/ActivityFeed'
import { PipelineStrip, stageVisual } from '../components/workflow/PipelineStrip'
import { ApprovalList } from '../components/outreach/ApprovalList'

export function CommandCenter() {
  const agents = useStore((s) => s.agents)
  const leads = useStore((s) => s.leads)
  const campaigns = useStore((s) => s.campaigns)
  const meetings = useStore((s) => s.meetings)
  const approvals = useStore((s) => s.approvals)
  const selected = useStore((s) => s.selectedAgent)
  const setPage = useStore((s) => s.setPage)
  const selectAgent = useStore((s) => s.selectAgent)
  const run = useStore((s) => s.run)
  const startWorkflow = useStore((s) => s.startWorkflow)

  const m = useMemo(
    () => computeMetrics({ agents, leads, campaigns, meetings, approvals }),
    [agents, leads, campaigns, meetings, approvals],
  )

  const activeCampaigns = campaigns.filter((c) => c.status === 'active')
  const busy = run && ['running', 'paused', 'awaiting_approval'].includes(run.status)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-8">
        <Metric
          label="Active agents"
          value={m.activeAgents}
          suffix={`/ ${m.totalAgents}`}
          hint={run?.status === 'awaiting_approval' ? 'One stage awaits approval' : 'Status-driven, not decorative'}
          accent="#C7B7F2"
          onClick={() => setPage('agents')}
        />
        <Metric label="Leads discovered" value={m.leads} hint="Unique records in the database" accent="#7FB3F5" onClick={() => setPage('prospects')} />
        <Metric label="Qualified" value={m.qualified} suffix="ICP ≥ 70" hint="Weighted score above threshold" accent="#B08BF0" onClick={() => setPage('prospects')} />
        <Metric label="Contacts enriched" value={m.enriched} hint="At least one source-backed field" accent="#6FC6D8" onClick={() => setPage('prospects')} />
        <Metric label="Emails sent" value={m.emailsSent} hint="Demo adapter only" accent="#F0B25C" onClick={() => setPage('outreach')} />
        <Metric label="Replies" value={m.replies} hint="Classified by Reply Analyzer" accent="#8FD6C0" onClick={() => setPage('outreach')} />
        <Metric label="Meetings" value={m.meetings} suffix="confirmed" hint="Bookings with a confirmation" accent="#48C79A" onClick={() => setPage('meetings')} />
        <Metric label="Approvals" value={m.approvals} suffix="pending" hint="Human gate before sending" accent="#E8B25C" onClick={() => setPage('outreach')} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <ScenePanel />

          <Panel className="overflow-hidden">
            <PanelHead
              title="Lead generation pipeline"
              hint="Scout → Researcher → Enricher → Qualifier → Contact Finder → Personalizer → Outreach → Follow-up → Reply → Meeting"
              icon={<Layers size={14} />}
              actions={
                <Button size="sm" variant="ghost" onClick={() => setPage('workflows')}>
                  Open workflow <ArrowRight size={12} />
                </Button>
              }
            />
            <PipelineStrip compact />
          </Panel>
        </div>

        <div className="space-y-4 xl:col-span-4">
          {selected ? (
            <div className="h-[520px]">
              <AgentInspector agentId={selected} />
            </div>
          ) : (
            <Panel className="overflow-hidden">
              <PanelHead
                title="Live activity"
                hint="Every entry comes from a task event"
                icon={<Inbox size={14} />}
                actions={<Pill tone="violet">{agents.length} agents</Pill>}
              />
              <div className="max-h-[430px] overflow-y-auto">
                <ActivityFeed limit={9} showFilters={false} />
              </div>
              <div className="border-t border-line px-3.5 py-2">
                <button onClick={() => setPage('logs')} className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500 hover:text-slate-300">
                  View all activity <ArrowRight size={10} />
                </button>
              </div>
            </Panel>
          )}

          <Panel className="overflow-hidden">
            <PanelHead
              title="Approval queue"
              hint="Outreach pauses until a human decides"
              icon={<Sparkles size={14} />}
              actions={<Pill tone="amber">{m.approvals} pending</Pill>}
            />
            <div className="max-h-[280px] overflow-y-auto">
              <ApprovalList limit={2} compact />
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel className="overflow-hidden xl:col-span-2">
          <PanelHead title="Activity feed" hint="Filter by agent, event type or status" icon={<Inbox size={14} />} />
          <div className="max-h-[340px] overflow-y-auto">
            <ActivityFeed limit={14} />
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel className="overflow-hidden">
            <PanelHead title="Campaign progress" hint="Limits and delivery are provider-driven" icon={<Gauge size={14} />} />
            <div className="space-y-3 px-3.5 py-3">
              {activeCampaigns.map((c) => (
                <button key={c.id} onClick={() => setPage('outreach')} className="block w-full text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11.5px] font-medium text-slate-200">{c.name}</span>
                    <span className="num shrink-0 text-[10px] text-slate-500">{c.sent}/{c.dailyLimit}</span>
                  </div>
                  <div className="mt-1.5">
                    <Progress value={(c.sent / Math.max(1, c.dailyLimit * 4)) * 100} color="#4C8DFF" />
                  </div>
                  <div className="mt-1 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
                    <span>{c.replies} replies</span>
                    <span className="text-slate-700">·</span>
                    <span>{c.meetings} meetings</span>
                  </div>
                </button>
              ))}
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <PanelHead title="Workforce" hint="Click an agent to inspect" icon={<Bot size={14} />} actions={<Pill>{agents.length} total</Pill>} />
            <div className="max-h-[220px] divide-y divide-[rgba(148,163,184,0.07)] overflow-y-auto">
              {agents.map((a) => (
                <button
                  key={a.id}
                  onClick={() => selectAgent(a.id)}
                  className="flex w-full items-center gap-2 px-3.5 py-1.5 text-left hover:bg-white/[0.03]"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: STATUS_META[a.status].color }} />
                  <span className="min-w-0 flex-1 truncate text-[11.5px] text-slate-300">{a.name}</span>
                  <StatusBadge status={a.status} subtle />
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {!busy && (
        <Panel className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-[12px] font-medium text-slate-200">Pipeline is idle</p>
            <p className="text-[11px] text-slate-500">Deploy a run to watch the Director delegate all ten stages in the office.</p>
          </div>
          <Button variant="primary" onClick={() => startWorkflow()}>
            <Sparkles size={13} /> Deploy Workflow
          </Button>
        </Panel>
      )}
    </div>
  )
}
