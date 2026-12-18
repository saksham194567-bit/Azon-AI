import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartNoAxesColumn, PieChart as PieIcon } from 'lucide-react'
import { useStore } from '../store/useStore'
import { computeMetrics } from '../lib/metrics'
import { EVENT_META } from '../lib/eventMeta'
import { num } from '../lib/format'
import { Panel, PanelHead, Pill, Progress } from '../components/ui/primitives'
import type { EventType } from '../lib/types'

const tooltipStyle = {
  background: '#0b1322',
  border: '1px solid rgba(148,163,184,0.18)',
  borderRadius: 10,
  fontSize: 11,
  color: '#e9edf6',
  padding: '6px 10px',
}

export function Analytics() {
  const leads = useStore((s) => s.leads)
  const agents = useStore((s) => s.agents)
  const campaigns = useStore((s) => s.campaigns)
  const meetings = useStore((s) => s.meetings)
  const approvals = useStore((s) => s.approvals)
  const events = useStore((s) => s.events)

  const m = computeMetrics({ agents, leads, campaigns, meetings, approvals })

  const funnel = useMemo(() => {
    const unique = leads.filter((l) => !l.duplicateOf)
    const contacted = unique.filter((l) => ['contacted', 'replied', 'meeting'].includes(l.stage)).length
    const replied = unique.filter((l) => ['replied', 'meeting'].includes(l.stage)).length
    return [
      { stage: 'Discovered', value: unique.length, color: '#7FB3F5' },
      { stage: 'Qualified', value: unique.filter((l) => (l.score ?? 0) >= 70).length, color: '#9B8AF0' },
      { stage: 'Contacted', value: contacted, color: '#4C8DFF' },
      { stage: 'Replied', value: replied, color: '#8FD6C0' },
      { stage: 'Meeting', value: meetings.filter((x) => x.status === 'confirmed').length, color: '#48C79A' },
    ]
  }, [leads, meetings])

  const throughput = useMemo(
    () => agents.map((a) => ({ name: a.name.replace(' Agent', ''), completed: a.completed, failed: a.failed })).sort((x, y) => y.completed - x.completed),
    [agents],
  )

  const mix = useMemo(() => {
    const counts = new Map<EventType, number>()
    events.forEach((e) => counts.set(e.type, (counts.get(e.type) ?? 0) + 1))
    return Array.from(counts.entries())
      .map(([type, value]) => ({ name: EVENT_META[type].label, value, color: EVENT_META[type].color }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7)
  }, [events])

  const conversion = m.leads ? Math.round((m.meetings / m.leads) * 100) : 0

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Lead → meeting', value: `${conversion}%`, hint: 'confirmed bookings / unique leads', color: '#48C79A' },
          { label: 'Reply rate', value: m.emailsSent ? `${Math.round((m.replies / m.emailsSent) * 100)}%` : '—', hint: 'replies / sends', color: '#8FD6C0' },
          { label: 'Qualified share', value: m.leads ? `${Math.round((m.qualified / m.leads) * 100)}%` : '—', hint: 'ICP score ≥ 70', color: '#B08BF0' },
          { label: 'Task failures', value: agents.reduce((n, a) => n + a.failed, 0), hint: 'across all agents', color: '#F0716B' },
        ].map((s) => (
          <Panel key={s.label} className="px-3.5 py-3">
            <div className="label">{s.label}</div>
            <div className="num mt-1 text-[22px] leading-none" style={{ color: s.color }}>
              {s.value}
            </div>
            <div className="mt-1 text-[10px] text-slate-500">{s.hint}</div>
          </Panel>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel className="overflow-hidden xl:col-span-7">
          <PanelHead title="Conversion funnel" hint="Counts come from the lead database and confirmed meetings" icon={<ChartNoAxesColumn size={14} />} />
          <div className="h-[300px] px-2 py-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnel} layout="vertical" margin={{ left: 12, right: 24, top: 6, bottom: 6 }}>
                <CartesianGrid horizontal={false} stroke="rgba(148,163,184,0.08)" />
                <XAxis type="number" stroke="#4A5568" tick={{ fontSize: 10, fill: '#8A97AD' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="stage" width={82} stroke="#4A5568" tick={{ fontSize: 10.5, fill: '#C6D0E2' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18}>
                  {funnel.map((f) => (
                    <Cell key={f.stage} fill={f.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="overflow-hidden xl:col-span-5">
          <PanelHead title="Event mix" hint="What the workforce actually emitted" icon={<PieIcon size={14} />} />
          <div className="h-[300px] px-2 py-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={mix} dataKey="value" nameKey="name" innerRadius={54} outerRadius={92} paddingAngle={2} stroke="none">
                  {mix.map((m2) => (
                    <Cell key={m2.name} fill={m2.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel className="overflow-hidden xl:col-span-7">
          <PanelHead title="Agent throughput" hint="Completed and failed tasks per agent" icon={<ChartNoAxesColumn size={14} />} />
          <div className="h-[320px] px-2 py-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={throughput} margin={{ left: 4, right: 12, top: 8, bottom: 42 }}>
                <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="name" angle={-28} textAnchor="end" height={52} tick={{ fontSize: 9.5, fill: '#8A97AD' }} axisLine={false} tickLine={false} interval={0} />
                <YAxis tick={{ fontSize: 10, fill: '#8A97AD' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="completed" fill="#4C8DFF" radius={[4, 4, 0, 0]} barSize={12} />
                <Bar dataKey="failed" fill="#F0716B" radius={[4, 4, 0, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="overflow-hidden xl:col-span-5">
          <PanelHead title="Campaign performance" hint="Provider-reported values only" icon={<ChartNoAxesColumn size={14} />} actions={<Pill tone="muted">demo</Pill>} />
          <div className="divide-y divide-[rgba(148,163,184,0.08)]">
            {campaigns.map((c) => (
              <div key={c.id} className="px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11.5px] text-slate-200">{c.name}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-slate-500">{c.status}</span>
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-[9px] uppercase tracking-[0.06em] text-slate-500">
                  <span>{num(c.sent)} sent</span>
                  <span>{num(c.replies)} replies</span>
                  <span>{num(c.meetings)} meetings</span>
                </div>
                <div className="mt-1.5">
                  <Progress value={c.sent ? (c.replies / c.sent) * 100 : 0} color="#8FD6C0" height={3} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
