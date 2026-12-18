import { Download, History } from 'lucide-react'
import { useStore } from '../store/useStore'
import { downloadFile } from '../lib/download'
import { EVENT_META } from '../lib/eventMeta'
import { Button, Panel, PanelHead, Pill } from '../components/ui/primitives'
import { ActivityFeed } from '../components/feed/ActivityFeed'

export function ActivityLogs() {
  const events = useStore((s) => s.events)
  const tasks = useStore((s) => s.tasks)
  const failures = events.filter((e) => e.type === 'failure').length

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Events', value: events.length, color: '#4C8DFF' },
          { label: 'Tasks recorded', value: tasks.length, color: '#C7B7F2' },
          { label: 'Failures', value: failures, color: '#F0716B' },
          { label: 'Awaiting approval', value: events.filter((e) => e.status === 'awaiting_approval').length, color: '#E8B25C' },
        ].map((s) => (
          <Panel key={s.label} className="px-3.5 py-3">
            <div className="label">{s.label}</div>
            <div className="num mt-1 text-[21px] leading-none" style={{ color: s.color }}>
              {s.value}
            </div>
          </Panel>
        ))}
      </div>

      <Panel className="overflow-hidden">
        <PanelHead
          title="Event log"
          hint="Append-only stream · newest first"
          icon={<History size={14} />}
          actions={
            <>
              <Pill tone="violet">demo + live events</Pill>
              <Button size="sm" onClick={() => downloadFile('azon-events.json', JSON.stringify(events, null, 2), 'application/json')}>
                <Download size={12} /> Export JSON
              </Button>
            </>
          }
        />
        <div className="flex flex-wrap gap-2 border-b border-line px-3.5 py-2">
          {(Object.keys(EVENT_META) as Array<keyof typeof EVENT_META>).map((k) => (
            <span key={k} className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
              <span className="h-1 w-1 rounded-full" style={{ background: EVENT_META[k].color }} />
              {EVENT_META[k].label}
            </span>
          ))}
        </div>
        <div className="max-h-[calc(100vh-320px)] overflow-y-auto">
          <ActivityFeed limit={200} />
        </div>
      </Panel>
    </div>
  )
}
