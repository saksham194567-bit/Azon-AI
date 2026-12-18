import { useState } from 'react'
import { Download, Plus, Radar, Target, Upload } from 'lucide-react'
import { useStore } from '../store/useStore'
import { leadsToCsv } from '../lib/csv'
import { downloadFile } from '../lib/download'
import { num, relTime } from '../lib/format'
import { Button, Field, Panel, PanelHead, Pill, Progress } from '../components/ui/primitives'

const DEFAULT_FORM = {
  name: '',
  industry: 'Industrial automation',
  geography: 'Germany, Austria, Switzerland',
  companySize: '200–1000',
  titles: 'Head of Operations, COO',
  dailyLimit: 40,
}

export function LeadGeneration() {
  const campaigns = useStore((s) => s.campaigns)
  const leads = useStore((s) => s.leads)
  const createCampaign = useStore((s) => s.createCampaign)
  const setCampaignStatus = useStore((s) => s.setCampaignStatus)
  const showToast = useStore((s) => s.showToast)
  const setPage = useStore((s) => s.setPage)

  const [form, setForm] = useState(DEFAULT_FORM)
  const [weights, setWeights] = useState({ industry: 30, size: 25, signal: 30, role: 15 })
  const totalWeight = weights.industry + weights.size + weights.signal + weights.role

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="space-y-4 xl:col-span-5">
        <Panel className="overflow-hidden">
          <PanelHead title="New campaign" hint="Discovery scope and guardrails" icon={<Radar size={14} />} />
          <div className="space-y-3 p-4">
            <Field label="Campaign name">
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Q1 Operations Leaders — DACH"
                className="input"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Industry">
                <input value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))} className="input" />
              </Field>
              <Field label="Company size">
                <input value={form.companySize} onChange={(e) => setForm((f) => ({ ...f, companySize: e.target.value }))} className="input" />
              </Field>
            </div>
            <Field label="Geography">
              <input value={form.geography} onChange={(e) => setForm((f) => ({ ...f, geography: e.target.value }))} className="input" />
            </Field>
            <Field label="Job titles" hint="Comma separated. Contact Finder maps these roles.">
              <input value={form.titles} onChange={(e) => setForm((f) => ({ ...f, titles: e.target.value }))} className="input" />
            </Field>
            <Field label="Daily send limit" hint="Hard cap enforced by the Outreach Agent.">
              <input
                type="number"
                min={1}
                max={200}
                value={form.dailyLimit}
                onChange={(e) => setForm((f) => ({ ...f, dailyLimit: Number(e.target.value) }))}
                className="input"
              />
            </Field>
            <Button
              variant="primary"
              className="w-full"
              disabled={!form.name.trim()}
              onClick={() => {
                createCampaign({ ...form, sequence: [
                  { step: 1, channel: 'Email', delayDays: 0, subject: 'First touch' },
                  { step: 2, channel: 'Email', delayDays: 3, subject: 'Follow-up' },
                ] })
                showToast(`Campaign “${form.name}” created as a draft. Nothing will send without approval.`, 'success')
                setForm(DEFAULT_FORM)
              }}
            >
              <Plus size={13} /> Create campaign
            </Button>
            <p className="text-[10.5px] leading-relaxed text-slate-500">
              Campaigns start as drafts. Activating one only changes local state in this demo; no provider is connected.
            </p>
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHead
            title="Ideal customer profile"
            hint={`Weights total ${totalWeight}%`}
            icon={<Target size={14} />}
            actions={<Pill tone={totalWeight === 100 ? 'mint' : 'amber'}>{totalWeight === 100 ? 'Balanced' : 'Adjust to 100'}</Pill>}
          />
          <div className="space-y-3.5 p-4">
            {[
              { key: 'industry' as const, label: 'Industry fit' },
              { key: 'size' as const, label: 'Company size' },
              { key: 'signal' as const, label: 'Buying signal' },
              { key: 'role' as const, label: 'Role relevance' },
            ].map((w) => (
              <div key={w.key}>
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] text-slate-300">{w.label}</span>
                  <span className="num text-[11px] text-slate-400">{weights[w.key]}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={weights[w.key]}
                  onChange={(e) => setWeights((x) => ({ ...x, [w.key]: Number(e.target.value) }))}
                  aria-label={`${w.label} weight`}
                  className="mt-1.5 w-full accent-[#4C8DFF]"
                />
              </div>
            ))}
            <div className="panel-inset p-2.5">
              <p className="text-[10.5px] leading-relaxed text-slate-500">
                The Qualifier applies these weights and returns a score with a per-criterion breakdown. A lead only counts as
                qualified above the 70 threshold.
              </p>
            </div>
          </div>
        </Panel>
      </div>

      <div className="space-y-4 xl:col-span-7">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: 'Campaigns', value: campaigns.length },
            { label: 'Active', value: campaigns.filter((c) => c.status === 'active').length },
            { label: 'Leads', value: leads.filter((l) => !l.duplicateOf).length },
            { label: 'Drafts', value: campaigns.filter((c) => c.status === 'draft').length },
          ].map((s) => (
            <Panel key={s.label} className="px-3.5 py-3">
              <div className="label">{s.label}</div>
              <div className="num mt-1 text-[21px] leading-none text-ivory">{s.value}</div>
            </Panel>
          ))}
        </div>

        <Panel className="overflow-hidden">
          <PanelHead
            title="Campaigns"
            hint="Sequences, limits and current progress"
            icon={<Radar size={14} />}
            actions={
              <>
                <Button size="sm" onClick={() => downloadFile('azon-leads.csv', leadsToCsv(leads.filter((l) => !l.duplicateOf)), 'text/csv')}>
                  <Download size={12} /> Export leads
                </Button>
                <Button size="sm" onClick={() => setPage('prospects')}>
                  <Upload size={12} /> Import
                </Button>
              </>
            }
          />
          <div className="divide-y divide-[rgba(148,163,184,0.08)]">
            {campaigns.map((c) => (
              <div key={c.id} className="px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-[12.5px] font-semibold text-slate-100">{c.name}</h4>
                      <Pill tone={c.status === 'active' ? 'mint' : c.status === 'draft' ? 'muted' : 'amber'}>{c.status}</Pill>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {c.industry} · {c.geography} · {c.companySize} employees
                    </p>
                  </div>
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

                <div className="mt-2.5 grid grid-cols-3 gap-2">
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

                <div className="mt-2">
                  <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
                    <span>Daily cap {c.sent}/{c.dailyLimit}</span>
                    <span>{relTime(c.createdAt)}</span>
                  </div>
                  <div className="mt-1">
                    <Progress value={(c.sent / Math.max(1, c.dailyLimit * 4)) * 100} color={c.status === 'active' ? '#4C8DFF' : '#4A5568'} />
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {c.sequence.map((s) => (
                    <span key={s.step} className="chip">
                      Step {s.step} · +{s.delayDays}d
                    </span>
                  ))}
                  <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">{c.titles}</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
