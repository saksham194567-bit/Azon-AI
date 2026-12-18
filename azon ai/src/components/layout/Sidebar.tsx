import { useState } from 'react'
import { ChevronDown, ChevronsUpDown, CircleDot, Sparkles, X } from 'lucide-react'
import { NAV_GROUPS, SETTINGS_ITEM } from '../../lib/nav'
import { useStore } from '../../store/useStore'
import { Logo } from '../ui/Logo'
import { cx } from '../ui/primitives'

function WorkspaceSwitcher() {
  const workspace = useStore((s) => s.settings.workspace)
  const updateSettings = useStore((s) => s.updateSettings)
  const [open, setOpen] = useState(false)
  const options = ['AZON Revenue Lab', 'AZON Design Studio', 'AZON Sandbox']
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 rounded-xl border border-line bg-white/[0.025] px-2.5 py-2 text-left transition-colors hover:border-white/20"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-electric/80 to-violet/80 font-display text-[11px] font-bold text-[#06101f]">
          AZ
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12px] font-medium text-slate-200">{workspace}</span>
          <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">Workspace</span>
        </span>
        <ChevronsUpDown size={13} className="text-slate-500" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="panel absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden p-1">
            {options.map((o) => (
              <button
                key={o}
                onClick={() => {
                  updateSettings({ workspace: o })
                  setOpen(false)
                }}
                className={cx(
                  'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12px] transition-colors hover:bg-white/[0.06]',
                  o === workspace ? 'text-ivory' : 'text-slate-400',
                )}
              >
                {o}
                {o === workspace && <CircleDot size={12} className="text-electric" />}
              </button>
            ))}
            <div className="mt-1 border-t border-line px-2.5 py-2 text-[10.5px] text-slate-500">
              Demo workspaces are local to this browser.
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const page = useStore((s) => s.page)
  const setPage = useStore((s) => s.setPage)
  const agents = useStore((s) => s.agents)
  const approvals = useStore((s) => s.approvals.filter((a) => a.status === 'pending').length)
  const run = useStore((s) => s.run)
  const demoMode = useStore((s) => s.settings.demoMode)

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-4 pt-4">
        <Logo />
        <button onClick={onClose} className="btn btn-ghost btn-sm h-7 w-7 px-0 lg:hidden" aria-label="Close navigation">
          <X size={15} />
        </button>
      </div>

      <div className="px-3">
        <WorkspaceSwitcher />
      </div>

      <nav className="mt-5 flex-1 overflow-y-auto px-3 pb-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <div className="label px-2 pb-1.5">{group.label}</div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const badge =
                  item.id === 'agents'
                    ? String(agents.length)
                    : item.id === 'outreach' && approvals > 0
                      ? String(approvals)
                      : null
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setPage(item.id)
                      onClose()
                    }}
                    data-active={page === item.id}
                    className="nav-item w-full"
                  >
                    <Icon size={15} className="shrink-0 opacity-80" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {badge && (
                      <span
                        className={cx(
                          'num rounded px-1.5 py-0.5 text-[10px]',
                          item.id === 'outreach' ? 'bg-amber/15 text-amber' : 'bg-white/[0.06] text-slate-400',
                        )}
                      >
                        {badge}
                      </span>
                    )}
                    {item.id === 'workflows' && run && ['running', 'paused', 'awaiting_approval'].includes(run.status) && (
                      <span className="h-1.5 w-1.5 rounded-full bg-mint animate-breathe" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        <div className="label px-2 pb-1.5">System</div>
        <button
          onClick={() => {
            setPage(SETTINGS_ITEM.id)
            onClose()
          }}
          data-active={page === 'settings'}
          className="nav-item w-full"
        >
          <SETTINGS_ITEM.icon size={15} className="shrink-0 opacity-80" />
          <span className="flex-1 text-left">{SETTINGS_ITEM.label}</span>
        </button>
      </nav>

      <div className="border-t border-line px-3 py-3">
        <div className="rounded-xl border border-line bg-white/[0.02] p-2.5">
          <div className="flex items-center gap-2">
            <span className={cx('h-1.5 w-1.5 rounded-full', demoMode ? 'bg-amber animate-breathe' : 'bg-mint')} />
            <span className="text-[11.5px] font-medium text-slate-300">{demoMode ? 'Demonstration mode' : 'Live workspace'}</span>
          </div>
          <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">
            {demoMode
              ? 'Workflow data is simulated and labelled. No external email is sent.'
              : 'Agents run against connected providers.'}
          </p>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
              <Sparkles size={10} /> v1.0
            </span>
            <a href="#docs" className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500 hover:text-slate-300">
              Docs
            </a>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-[252px] shrink-0 border-r border-line bg-[#070d18]/70 backdrop-blur-xl lg:block">
        {content}
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <div className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-[#080e1a] shadow-2xl">{content}</div>
        </div>
      )}
    </>
  )
}
