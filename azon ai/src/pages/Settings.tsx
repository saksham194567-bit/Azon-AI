import { useState } from 'react'
import { Bot, Database, KeyRound, Layers, Save, Sparkles, Wrench } from 'lucide-react'
import { useStore } from '../store/useStore'
import { AGENT_SEED } from '../lib/agents'
import { Button, Field, Panel, PanelHead, Pill, Toggle, cx } from '../components/ui/primitives'
import type { AgentId, Quality } from '../lib/types'

const SKILLS = [
  { id: '11', name: 'elite-designer', role: 'Head of the skill library · design process and quality bar', head: true },
  { id: '01', name: 'Orchestrator', role: 'Request intake, task decomposition, hand-off contracts' },
  { id: '02', name: 'Trend Researcher', role: 'Niche trends, competitor audit, hook patterns' },
  { id: '03', name: 'Strategist', role: 'Audience, funnel stage, message hierarchy, CTA' },
  { id: '04', name: 'Copywriter', role: 'Hooks, headlines, slide copy, proofreading' },
  { id: '05', name: 'Art Director', role: 'Brand kit, tokens, grid, palette, type pairing' },
  { id: '06', name: 'Thumbnail Designer', role: '16:9 click-through composition and legibility' },
  { id: '07', name: 'Carousel & Post Designer', role: 'Multi-slide stories, mobile type, continuity device' },
  { id: '08', name: 'Poster & Graphic Designer', role: 'Print layout, logo lockups, identity sheets' },
  { id: '09', name: 'Asset & Illustration', role: 'Vectors, textures, cutouts, render prompts' },
  { id: '10', name: 'Critic & Export', role: 'Scoring rubric, accessibility, export presets' },
]

const QUALITIES: Quality[] = ['high', 'balanced', 'performance']

export function Settings() {
  const settings = useStore((s) => s.settings)
  const updateSettings = useStore((s) => s.updateSettings)
  const renameAgent = useStore((s) => s.renameAgent)
  const agents = useStore((s) => s.agents)
  const showToast = useStore((s) => s.showToast)
  const [draft, setDraft] = useState<Record<string, { name: string; role: string }>>(
    Object.fromEntries(agents.map((a) => [a.id, { name: a.name, role: a.role }])),
  )

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="space-y-4 xl:col-span-7">
        <Panel className="overflow-hidden">
          <PanelHead title="Workspace" hint="Preferences apply to this browser session" icon={<Wrench size={14} />} />
          <div className="space-y-3.5 p-4">
            <Field label="Workspace name">
              <input value={settings.workspace} onChange={(e) => updateSettings({ workspace: e.target.value })} className="input" />
            </Field>
            {[
              { key: 'demoMode' as const, label: 'Demonstration mode', hint: 'Simulated events are labelled; no external sends.' },
              { key: 'autoRun' as const, label: 'Auto-run the pipeline', hint: 'Starts the next lead when a run completes.' },
              { key: 'requireApproval' as const, label: 'Require approval before outreach', hint: 'Pauses the pipeline at the outreach stage.' },
              { key: 'reducedMotion' as const, label: 'Reduce motion', hint: 'Disables 3D idle animation and transitions.' },
            ].map((row) => (
              <div key={row.key} className="flex items-start justify-between gap-4 rounded-lg border border-line bg-white/[0.015] px-3 py-2.5">
                <div>
                  <p className="text-[11.5px] font-medium text-slate-200">{row.label}</p>
                  <p className="mt-0.5 text-[10.5px] text-slate-500">{row.hint}</p>
                </div>
                <Toggle checked={Boolean(settings[row.key])} onChange={(v) => updateSettings({ [row.key]: v })} label={row.label} />
              </div>
            ))}
            <div>
              <span className="label">Render quality</span>
              <div className="mt-1.5 flex gap-1.5">
                {QUALITIES.map((q) => (
                  <button
                    key={q}
                    onClick={() => updateSettings({ quality: q })}
                    className={cx(
                      'h-8 flex-1 rounded-lg border text-[11.5px] capitalize transition-colors',
                      settings.quality === q ? 'border-electric/50 bg-electric/10 text-[#BBD4FF]' : 'border-line text-slate-400 hover:text-slate-200',
                    )}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <Field label="Default daily send limit">
              <input
                type="number"
                min={1}
                max={200}
                value={settings.dailyLimit}
                onChange={(e) => updateSettings({ dailyLimit: Number(e.target.value) })}
                className="input"
              />
            </Field>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="primary" onClick={() => showToast('Workspace preferences saved for this session.', 'success')}>
                <Save size={12} /> Save preferences
              </Button>
              <Button size="sm" onClick={() => window.location.reload()}>
                Reset demo data
              </Button>
            </div>
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHead title="Agent identity" hint="Exactly 11 agents · names and roles are configurable" icon={<Bot size={14} />} actions={<Pill>{agents.length}</Pill>} />
          <div className="divide-y divide-[rgba(148,163,184,0.08)]">
            {agents.map((a) => (
              <div key={a.id} className="grid grid-cols-[26px_1fr] gap-2 px-3.5 py-2.5">
                <span className="mt-1 h-1.5 w-1.5 rounded-full" style={{ background: a.accent }} />
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[170px_1fr_auto]">
                  <input
                    value={draft[a.id]?.name ?? a.name}
                    onChange={(e) => setDraft((d) => ({ ...d, [a.id]: { ...d[a.id], name: e.target.value } }))}
                    aria-label={`${a.name} name`}
                    className="input h-8 text-[11.5px]"
                  />
                  <input
                    value={draft[a.id]?.role ?? a.role}
                    onChange={(e) => setDraft((d) => ({ ...d, [a.id]: { ...d[a.id], role: e.target.value } }))}
                    aria-label={`${a.name} role`}
                    className="input h-8 text-[11px]"
                  />
                  <Button
                    size="sm"
                    className="h-8"
                    onClick={() => {
                      renameAgent(a.id as AgentId, draft[a.id]?.name ?? a.name, draft[a.id]?.role ?? a.role)
                      showToast('Agent identity updated.', 'success')
                    }}
                  >
                    Save
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="space-y-4 xl:col-span-5">
        <Panel className="overflow-hidden">
          <PanelHead
            title="Skill library"
            hint="Skill 11 heads the library"
            icon={<Layers size={14} />}
            actions={<Pill tone="violet">11 skills</Pill>}
          />
          <div className="divide-y divide-[rgba(148,163,184,0.08)]">
            {SKILLS.map((s) => (
              <div key={s.id} className={cx('flex items-start gap-2.5 px-3.5 py-2', s.head && 'bg-violet/[0.06]')}>
                <span
                  className={cx(
                    'num mt-0.5 flex h-5 w-6 shrink-0 items-center justify-center rounded text-[9px]',
                    s.head ? 'bg-violet/20 text-[#C9B8FF]' : 'bg-white/[0.05] text-slate-400',
                  )}
                >
                  {s.id}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[11.5px] font-medium text-slate-200">{s.name}</span>
                    {s.head && <Pill tone="violet">head</Pill>}
                  </div>
                  <p className="mt-0.5 text-[10px] leading-snug text-slate-500">{s.role}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-line px-3.5 py-2">
            <p className="text-[10px] leading-relaxed text-slate-500">
              The elite-designer skill governs visual quality. The ten studio skills come from the Design Agency AI System
              master prompt. Files live in <span className="font-mono">.agents/skills/</span>.
            </p>
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHead title="Integrations" hint="Secrets stay on the server" icon={<KeyRound size={14} />} />
          <div className="divide-y divide-[rgba(148,163,184,0.08)]">
            {[
              { name: 'Email provider', state: 'Not connected', tone: 'muted' as const, hint: 'Add provider keys to server env.' },
              { name: 'Enrichment provider', state: 'Demo dataset', tone: 'violet' as const, hint: 'Fictional .example domains.' },
              { name: 'Verification provider', state: 'Not connected', tone: 'muted' as const, hint: 'Emails stay unverified.' },
              { name: 'Calendar', state: 'Not connected', tone: 'muted' as const, hint: 'Bookings are local records.' },
              { name: 'Event stream', state: 'In-browser engine', tone: 'blue' as const, hint: 'Optional SSE server included.' },
            ].map((i) => (
              <div key={i.name} className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                <div>
                  <p className="text-[11.5px] text-slate-200">{i.name}</p>
                  <p className="text-[10px] text-slate-500">{i.hint}</p>
                </div>
                <Pill tone={i.tone}>{i.state}</Pill>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHead title="Production backend" hint="Optional · server/" icon={<Database size={14} />} />
          <div className="space-y-2 p-3.5">
            <p className="text-[11px] leading-relaxed text-slate-400">
              The included Node server exposes a health check, a leads API, an SSE event stream and a mock outreach endpoint.
              PostgreSQL persistence is enabled when <span className="font-mono text-slate-300">DATABASE_URL</span> is set;
              otherwise it runs in memory.
            </p>
            <div className="panel-inset space-y-1 p-2.5 font-mono text-[10px] text-slate-400">
              <div>DATABASE_URL=postgres://…</div>
              <div>PORT=8787</div>
              <div>OUTREACH_MODE=mock</div>
              <div>EMAIL_PROVIDER_KEY=server-only</div>
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <Sparkles size={11} className="text-lavender" />
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">No secrets are read in the browser</span>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
