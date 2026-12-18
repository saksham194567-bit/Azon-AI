import { useEffect, useState, type ComponentType } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from './store/useStore'
import { usePrefersReducedMotion } from './lib/useMotion'
import { Sidebar } from './components/layout/Sidebar'
import { TopBar } from './components/layout/TopBar'
import { Toast } from './components/ui/Toast'
import { cx } from './components/ui/primitives'
import { CommandCenter } from './pages/CommandCenter'
import { Agents } from './pages/Agents'
import { LeadGeneration } from './pages/LeadGeneration'
import { Prospects } from './pages/Prospects'
import { Outreach } from './pages/Outreach'
import { Workflows } from './pages/Workflows'
import { Meetings } from './pages/Meetings'
import { Analytics } from './pages/Analytics'
import { ActivityLogs } from './pages/ActivityLogs'
import { Settings } from './pages/Settings'
import type { PageId } from './lib/types'

const PAGES: Record<PageId, ComponentType> = {
  command: CommandCenter,
  agents: Agents,
  leadgen: LeadGeneration,
  prospects: Prospects,
  outreach: Outreach,
  workflows: Workflows,
  meetings: Meetings,
  analytics: Analytics,
  logs: ActivityLogs,
  settings: Settings,
}

export default function App() {
  const page = useStore((s) => s.page)
  const init = useStore((s) => s.init)
  const reducedSetting = useStore((s) => s.settings.reducedMotion)
  const prefersReduced = usePrefersReducedMotion()
  const toast = useStore((s) => s.toast)
  const dismissToast = useStore((s) => s.dismissToast)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    init()
  }, [init])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => dismissToast(), 4600)
    return () => clearTimeout(t)
  }, [toast, dismissToast])

  const Page = PAGES[page]

  return (
    <div className={cx('relative min-h-screen', (reducedSetting || prefersReduced) && 'motion-off')}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-electric focus:px-3 focus:py-2 focus:text-[12px] focus:font-semibold focus:text-[#06101f]"
      >
        Skip to content
      </a>
      <div className="relative z-10 flex min-h-screen">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar onMenu={() => setMenuOpen(true)} />
          <main id="main" className="flex-1 px-4 py-4 lg:px-6 lg:py-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={page}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.2, 0.7, 0.3, 1] }}
              >
                <Page />
              </motion.div>
            </AnimatePresence>
          </main>
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 lg:px-6">
            <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
              <span className="h-1 w-1 rounded-full bg-mint" />
              AZON AI · 11 agents · demonstration build
            </div>
            <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-600">
              <span>Leads, emails and meetings are simulated</span>
              <span className="text-slate-700">·</span>
              <span>v1.0.0</span>
            </div>
          </footer>
        </div>
      </div>
      <Toast />
    </div>
  )
}
