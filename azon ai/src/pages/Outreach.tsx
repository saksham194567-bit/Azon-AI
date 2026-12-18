import { useState } from 'react'
import { ChevronDown, Mail, MessageSquareReply, Plus, ShieldCheck, ShieldX, Timer } from 'lucide-react'
import { useStore } from '../store/useStore'
import { computeMetrics } from '../lib/metrics'
import { num, relTime } from '../lib/format'
import { Button, Field, Panel, PanelHead, Pill, Progress, Toggle, cx } from '../components/ui/primitives'
import { ApprovalList } from '../components/outreach/ApprovalList'

const OPT_OUTS = [
  { email: 'cfo@vantagefreight.example', at: '2h ago', reason: 'Replied “unsubscribe”' },
  { email: 'ops@terrafoods.example', at: '1d ago', reason: 'Manual suppression' },
]

export function Outreach() {
  const campaigns = useStore((s) => s.campaigns)
  const approvals = useStore((s) => s.approvals)
  const events = useStore((s) => s.events)
  const agents = useStore((s) => s.agents)
  const leads = useStore((s) => s.leads)
  const meetings = useStore((s) => s.meetings)
  const updateCampaign = useStore((s) => s.updateCampaign)
  const setCampaignStatus = useStore((s) => s.setCampaignStatus)
  const updateSettings = useStore((s) => s.updateSettings)
  const settings = useStore((s) => s.settings)
  const showToast = useStore((s) => s.showToast)

  const [expanded, setExpanded] = useState<string | null>(campaigns[0]?.id ?? null)
  const m = computeMetrics({ agents, leads, campaigns, meetings, approvals })
  const replies = events.filter((e) => e.type === 'reply' && e.status === 'completed')

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="space-y-4 xl:col-span-7">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: 'Emails sent', value: m.emailsSent, color: '#F0B25C' },
            { label: 'Replies', value: m.replies, color: '#8FD6C0' },
            { label: 'Meetings', value: m.meetings, color: '#48C79A' },
            { label: 'Pending', value: m.approvals, color: '#E8B25C' },
          ].map((s) => (
            <Panel key={s.label} className="px-3.5 py-3">
              <div className="label">{s.label}</div>
              <div className="num mt-1 text-[21px] leading-none" style={{ color: s.color }}>
                {num(s.value)}
              </div>
            </Panel>
          ))}
        </div>

        <Panel className="overflow-hidden">
          <PanelHead
            title="Campaigns and sequences"
            hint="Every send requires an approved draft and a connected provider"
            icon={<Mail size={14} />}
            actions={<Pill tone={settings.demoMode ? 'violet' : 'mint'}>{settings.demoMode ? 'Mock adapter' : 'Provider connected'}</Pill>}
          />
          <div className="divide-y divide-[rgba(148,163,184,0.08)]">
            {campaigns.map((c) => (
              <div key={c.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <button onClick={() => setExpanded(expanded === c.id ? null : c.id)} className="flex min-w-0 items-center gap-2 text-left">
                    <ChevronDown size={13} className={cx('shrink-0 text-slate-500 transition-transform', expanded === c.id && 'rotate-180')} />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[12.5px] font-semibold text-slate-100">{c.name}</span>
                        <Pill tone={c.status === 'active' ? 'mint' : c.status === 'draft' ? 'muted' : 'amber'}>{c.status}</Pill>
                      </span>
                      <span className="mt-0.5 block text-[10.5px] text-slate-500">
                        {c.sequence.length} steps · cap {c.dailyLimit}/day · {c.titles}
                      </span>
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    {c.status === 'active' ? (
                      <Button size="sm" onClick={() => setCampaignStatus(c.id, 'paused')}>
                        Pause
                      </Button>
                    ) : (
                      <Button size="sm" variant="primary" onClick={() => setCampaignStatus(c.id, 'active')}>
                        Activate
                      </Button>
                    )}
                  </div>
                </div>

                {expanded === c.id && (
                  <div className="space-y-3 border-t border-line bg-black/20 px-4 py-3">
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Sent', value: c.sent },
                        { label: 'Replies', value: c.replies },
                        { label: 'Meetings', value: c.meetings },
                      ].map((s) => (
                        <div key={s.label} className="panel-inset px-2.5 py-1.5">
                          <div className="label">{s.label}</div>
                          <div className="num mt-0.5 text-[13px] text-slate-200">{num(s.value)}</div>
                        </div>
                      ))}
                    </div>
                    <Progress value={(c.sent / Math.max(1, c.dailyLimit * 4)) * 100} color="#4C8DFF" />

                    <div>
                      <div className="label mb-1.5">Sequence editor</div>
                      <div className="space-y-2">
                        {c.sequence.map((step, i) => (
                          <div key={step.step} className="grid grid-cols-[28px_1fr_74px] items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-line bg-white/[0.03] font-mono text-[10px] text-slate-400">
                              {step.step}
                            </span>
                            <input
                              value={step.subject}
                              onChange={(e) =>
                                updateCampaign(c.id, {
                                  sequence: c.sequence.map((s, si) => (si === i ? { ...s, subject: e.target.value } : s)),
                                })
                              }
                              aria-label={`Step ${step.step} subject`}
                              className="input h-8 text-[11.5px]"
                            />
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={0}
                                max={30}
                                value={step.delayDays}
                                onChange={(e) =>
                                  updateCampaign(c.id, {
                                    sequence: c.sequence.map((s, si) => (si === i ? { ...s, delayDays: Number(e.target.value) } : s)),
                                  })
                                }
                                aria-label={`Step ${step.step} delay days`}
                                className="input h-8 px-1.5 text-center text-[11px]"
                              />
                              <span className="font-mono text-[9px] text-slate-500">d</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            updateCampaign(c.id, {
                              sequence: [
                                ...c.sequence,
                                { step: c.sequence.length + 1, channel: 'Email', delayDays: 3, subject: 'New follow-up' },
                              ],
                            })
                          }
                        >
                          <Plus size={12} /> Add step
                        </Button>
                        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
                          Changes are local to this session
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Field label="Daily limit">
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={c.dailyLimit}
                          onChange={(e) => updateCampaign(c.id, { dailyLimit: Number(e.target.value) })}
                          className="input h-8 text-[11.5px]"
                        />
                      </Field>
                      <Field label="Sequence status">
                        <div className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-black/20 px-2.5">
                          <span className={cx('h-1.5 w-1.5 rounded-full', c.status === 'active' ? 'bg-mint' : 'bg-slate-500')} />
                          <span className="text-[11px] text-slate-400">{c.status === 'active' ? 'Sending in demo adapter' : 'Not sending'}</span>
                        </div>
                      </Field>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHead title="Reply classification" hint="Interested, not now, not a fit, opt-out, bounce" icon={<MessageSquareReply size={14} />} />
          <div className="divide-y divide-[rgba(148,163,184,0.08)]">
            {replies.length === 0 && <p className="px-4 py-6 text-center text-[11.5px] text-slate-500">No replies classified yet.</p>}
            {replies.slice(0, 6).map((r) => (
              <div key={r.id} className="flex items-center gap-2 px-4 py-2">
                <Pill tone="mint">interested</Pill>
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-slate-300">{r.message}</span>
                <span className="shrink-0 font-mono text-[9px] text-slate-500">{relTime(r.ts)}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="space-y-4 xl:col-span-5">
        <Panel className="overflow-hidden">
          <PanelHead title="Approval queue" hint="Human authorisation before any external send" icon={<ShieldCheck size={14} />} actions={<Pill tone="amber">{m.approvals} pending</Pill>} />
          <div className="max-h-[420px] overflow-y-auto">
            <ApprovalList />
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHead title="Sending and safety controls" hint="Defaults applied to every campaign" icon={<Timer size={14} />} />
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11.5px] text-slate-300">Require human approval</p>
                <p className="text-[10.5px] text-slate-500">Outreach pauses before every first touch.</p>
              </div>
              <Toggle checked={settings.requireApproval} onChange={(v) => updateSettings({ requireApproval: v })} label="Require approval" />
            </div>
            <div className="divider" />
            <Field label="Default daily limit">
              <input
                type="number"
                min={1}
                max={200}
                value={settings.dailyLimit}
                onChange={(e) => updateSettings({ dailyLimit: Number(e.target.value) })}
                className="input h-8 text-[11.5px]"
              />
            </Field>
            <div className="panel-inset p-3">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-amber" />
                <span className="text-[11.5px] font-medium text-slate-200">Email provider not connected</span>
              </div>
              <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">
                Sends go through a mock adapter. Delivery status is only shown when a real provider reports it. Add credentials on
                the server, never in the browser.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-line bg-black/20 px-3 py-2">
              <span className="text-[11px] text-slate-400">Mock adapter</span>
              <Pill tone="violet">active</Pill>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-line bg-black/20 px-3 py-2">
              <span className="text-[11px] text-slate-400">Domain warm-up</span>
              <Pill tone="muted">not configured</Pill>
            </div>
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHead title="Opt-outs" hint="Suppressed contacts are never re-contacted" icon={<ShieldX size={14} />} actions={<Pill tone="coral">{OPT_OUTS.length}</Pill>} />
          <div className="divide-y divide-[rgba(148,163,184,0.08)]">
            {OPT_OUTS.map((o) => (
              <div key={o.email} className="px-4 py-2">
                <div className="font-mono text-[11px] text-slate-300">{o.email}</div>
                <div className="mt-0.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.06em] text-slate-500">
                  <span>{o.reason}</span>
                  <span>{o.at}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-line px-4 py-2">
            <button
              onClick={() => showToast('Suppression list is demo-only in this build.', 'info')}
              className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500 hover:text-slate-300"
            >
              Manage suppression list
            </button>
          </div>
        </Panel>
      </div>
    </div>
  )
}
