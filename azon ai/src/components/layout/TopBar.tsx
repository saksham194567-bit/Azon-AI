import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, CheckCircle2, Menu, Pause, Play, Rocket, Search, ShieldCheck, X } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { PAGE_META } from '../../lib/nav'
import { STATUS_META } from '../../lib/agents'
import { relTime } from '../../lib/format'
import { Button, Pill, cx } from '../ui/primitives'

export function TopBar({ onMenu }: { onMenu: () => void }) {
  const page = useStore((s) => s.page)
  const setPage = useStore((s) => s.setPage)
  const agents = useStore((s) => s.agents)
  const leads = useStore((s) => s.leads)
  const selectAgent = useStore((s) => s.selectAgent)
  const run = useStore((s) => s.run)
  const startWorkflow = useStore((s) => s.startWorkflow)
  const pausedAll = useStore((s) => s.pausedAll)
  const pauseAll = useStore((s) => s.pauseAll)
  const resumeAll = useStore((s) => s.resumeAll)
  const approvals = useStore((s) => s.approvals)
  const events = useStore((s) => s.events)
  const demoMode = useStore((s) => s.settings.demoMode)

  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const meta = PAGE_META[page]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && document.activeElement?.tagName !== 'INPUT')) {
        e.preventDefault()
        inputRef.current?.focus()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setNotifOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const agentResults = useMemo(
    () => (query ? agents.filter((a) => `${a.name} ${a.role} ${a.zone}`.toLowerCase().includes(query.toLowerCase())).slice(0, 4) : []),
    [agents, query],
  )
  const leadResults = useMemo(
    () =>
      query
        ? leads
            .filter((l) => !l.duplicateOf && `${l.company} ${l.industry} ${l.country}`.toLowerCase().includes(query.toLowerCase()))
            .slice(0, 5)
        : [],
    [leads, query],
  )

  const pending = approvals.filter((a) => a.status === 'pending')
  const failures = events.filter((e) => e.type === 'failure').slice(0, 3)
  const failedAgents = agents.filter((a) => a.status === 'failed').length
  const running = Boolean(run && ['running', 'paused', 'awaiting_approval'].includes(run.status))

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-[#070c16]/85 backdrop-blur-xl">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 lg:px-6">
        <button onClick={onMenu} className="btn btn-ghost btn-sm h-8 w-8 px-0 lg:hidden" aria-label="Open navigation">
          <Menu size={17} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
            <span>AZON</span>
            <span className="text-slate-700">/</span>
            <span>{meta.group}</span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <h1 className="truncate text-[16px] font-semibold text-ivory">{meta.title}</h1>
            <span className="hidden truncate text-[11.5px] text-slate-500 md:inline">{meta.subtitle}</span>
          </div>
        </div>

        <div className="relative order-last w-full sm:order-none sm:w-[280px]">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchOpen(true)
            }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Search agents, companies, campaigns"
            aria-label="Global search"
            className="input h-9 pl-9 pr-14"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-slate-500">
            ⌘K
          </kbd>
          {searchOpen && query && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setSearchOpen(false)} />
              <div className="panel absolute left-0 right-0 top-full z-40 mt-1.5 max-h-[380px] overflow-y-auto p-1.5">
                {agentResults.length === 0 && leadResults.length === 0 && (
                  <div className="px-3 py-6 text-center text-[12px] text-slate-500">No match for “{query}”.</div>
                )}
                {agentResults.length > 0 && (
                  <>
                    <div className="label px-2 py-1.5">Agents</div>
                    {agentResults.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => {
                          setPage('command')
                          selectAgent(a.id)
                          setSearchOpen(false)
                          setQuery('')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-white/[0.06]"
                      >
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_META[a.status].color }} />
                        <span className="flex-1 text-[12px] text-slate-200">{a.name}</span>
                        <span className="text-[10.5px] text-slate-500">{STATUS_META[a.status].label}</span>
                      </button>
                    ))}
                  </>
                )}
                {leadResults.length > 0 && (
                  <>
                    <div className="label px-2 py-1.5">Prospects</div>
                    {leadResults.map((l) => (
                      <button
                        key={l.id}
                        onClick={() => {
                          setPage('prospects')
                          setSearchOpen(false)
                          setQuery('')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-white/[0.06]"
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded bg-white/[0.05] font-mono text-[9px] text-slate-400">
                          {l.company.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="flex-1 truncate text-[12px] text-slate-200">{l.company}</span>
                        <span className="text-[10.5px] text-slate-500">{l.country}</span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            </>
          )}
        </div>

        <div className="hidden items-center gap-1.5 xl:flex">
          <span className="flex items-center gap-1.5 rounded-lg border border-line bg-white/[0.02] px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-slate-400">
            <ShieldCheck size={12} className={failedAgents ? 'text-amber' : 'text-mint'} />
            {failedAgents ? 'Attention needed' : 'All systems operational'}
          </span>
        </div>

        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            className="btn btn-ghost h-9 w-9 px-0"
          >
            <Bell size={16} />
            {pending.length + failures.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber px-1 font-mono text-[9px] font-semibold text-[#1a1206]">
                {pending.length + failures.length}
              </span>
            )}
          </button>
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
              <div className="panel absolute right-0 top-full z-40 mt-2 w-[330px] overflow-hidden">
                <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
                  <span className="text-[12px] font-semibold text-slate-200">Notifications</span>
                  <button onClick={() => setNotifOpen(false)} aria-label="Close notifications" className="text-slate-500 hover:text-slate-200">
                    <X size={13} />
                  </button>
                </div>
                <div className="max-h-[320px] overflow-y-auto p-1.5">
                  {pending.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => {
                        setPage('outreach')
                        setNotifOpen(false)
                      }}
                      className="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left hover:bg-white/[0.05]"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                      <span>
                        <span className="block text-[11.5px] text-slate-200">Approval needed · {a.leadName}</span>
                        <span className="block text-[10.5px] text-slate-500">{a.subject}</span>
                      </span>
                    </button>
                  ))}
                  {failures.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        setPage('logs')
                        setNotifOpen(false)
                      }}
                      className="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left hover:bg-white/[0.05]"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                      <span>
                        <span className="block text-[11.5px] text-slate-200">{e.message}</span>
                        <span className="block text-[10.5px] text-slate-500">{relTime(e.ts)}</span>
                      </span>
                    </button>
                  ))}
                  {pending.length + failures.length === 0 && (
                    <div className="flex flex-col items-center gap-1 px-3 py-8 text-center">
                      <CheckCircle2 size={18} className="text-mint" />
                      <span className="text-[11.5px] text-slate-400">Nothing needs your attention.</span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => (pausedAll ? resumeAll() : pauseAll())} className="h-9">
            {pausedAll ? <Play size={13} /> : <Pause size={13} />}
            <span className="hidden sm:inline">{pausedAll ? 'Resume All' : 'Pause All'}</span>
          </Button>
          <Button
            size="sm"
            variant="primary"
            className="h-9"
            disabled={running}
            onClick={() => {
              startWorkflow()
              setPage('command')
            }}
          >
            <Rocket size={13} />
            <span className="hidden sm:inline">{running ? 'Workflow running' : 'Deploy Workflow'}</span>
          </Button>
        </div>
      </div>

      {demoMode && (
        <div className="flex items-center gap-2 border-t border-amber/15 bg-amber/[0.05] px-4 py-1.5 lg:px-6">
          <Pill tone="amber">Demonstration</Pill>
          <span className="text-[10.5px] text-amber/80">
            All metrics, agents and emails are simulated in this build. Nothing leaves the workspace.
          </span>
        </div>
      )}
    </header>
  )
}
