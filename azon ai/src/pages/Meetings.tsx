import { CalendarClock, CalendarCheck, Clock, Video } from 'lucide-react'
import { useStore } from '../store/useStore'
import { num } from '../lib/format'
import { Button, Empty, Panel, PanelHead, Pill } from '../components/ui/primitives'

export function Meetings() {
  const meetings = useStore((s) => s.meetings)
  const confirmMeeting = useStore((s) => s.confirmMeeting)
  const leads = useStore((s) => s.leads)
  const confirmed = meetings.filter((m) => m.status === 'confirmed')
  const proposed = meetings.filter((m) => m.status === 'proposed')

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Confirmed', value: confirmed.length, color: '#48C79A', icon: CalendarCheck },
          { label: 'Proposed', value: proposed.length, color: '#E8B25C', icon: Clock },
          { label: 'Cancelled', value: meetings.filter((m) => m.status === 'cancelled').length, color: '#8A97AD', icon: CalendarClock },
          { label: 'Prospects at meeting stage', value: leads.filter((l) => l.stage === 'meeting').length, color: '#8FD6C0', icon: Video },
        ].map((s) => {
          const Icon = s.icon
          return (
            <Panel key={s.label} className="px-3.5 py-3">
              <div className="flex items-center justify-between">
                <span className="label">{s.label}</span>
                <Icon size={13} style={{ color: s.color }} />
              </div>
              <div className="num mt-1.5 text-[22px] leading-none" style={{ color: s.color }}>
                {num(s.value)}
              </div>
            </Panel>
          )
        })}
      </div>

      <Panel className="overflow-hidden">
        <PanelHead
          title="Bookings"
          hint="A meeting is only confirmed when a confirmation exists"
          icon={<CalendarClock size={14} />}
          actions={<Pill tone="muted">Calendar not connected</Pill>}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="bg-black/20">
                {['Company', 'Contact', 'Slot', 'Duration', 'Timezone', 'Owner', 'Status', ''].map((h) => (
                  <th key={h} className="label px-3 py-2 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.id} className="table-row">
                  <td className="px-3 py-2 text-[11.5px] font-medium text-slate-200">{m.company}</td>
                  <td className="px-3 py-2 text-[11.5px] text-slate-400">{m.contact}</td>
                  <td className="px-3 py-2 text-[11.5px] text-slate-300">{m.when}</td>
                  <td className="num px-3 py-2 text-[11px] text-slate-400">{m.duration}m</td>
                  <td className="px-3 py-2 font-mono text-[10px] text-slate-500">{m.timezone}</td>
                  <td className="px-3 py-2 text-[11px] text-slate-400">{m.owner}</td>
                  <td className="px-3 py-2">
                    <Pill tone={m.status === 'confirmed' ? 'mint' : m.status === 'proposed' ? 'amber' : 'muted'}>{m.status}</Pill>
                  </td>
                  <td className="px-3 py-2 text-right">
                    {m.status === 'proposed' && (
                      <Button size="sm" variant="primary" className="h-7" onClick={() => confirmMeeting(m.id)}>
                        Confirm
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {meetings.length === 0 && <Empty title="No meetings yet" hint="Meeting Scheduler creates a proposal once a reply is classified as interested." />}
        </div>
        <div className="border-t border-line px-3.5 py-2">
          <p className="text-[10.5px] text-slate-500">
            Availability is not read from a real calendar in this build. Confirming a booking records it locally and emits a
            scheduler event.
          </p>
        </div>
      </Panel>
    </div>
  )
}
