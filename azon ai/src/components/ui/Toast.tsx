import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useStore } from '../../store/useStore'

const TONES = {
  info: { color: '#4C8DFF', Icon: Info },
  success: { color: '#48C79A', Icon: CheckCircle2 },
  warn: { color: '#E8B25C', Icon: AlertTriangle },
  error: { color: '#F0716B', Icon: XCircle },
} as const

export function Toast() {
  const toast = useStore((s) => s.toast)
  const dismiss = useStore((s) => s.dismissToast)
  const meta = toast ? TONES[toast.tone] : null
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 w-[320px]">
      <AnimatePresence>
        {toast && meta && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            role="status"
            className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-line bg-[#0b1322]/95 p-3 shadow-lift backdrop-blur"
            style={{ borderColor: `${meta.color}44` }}
          >
            <meta.Icon size={15} className="mt-0.5 shrink-0" style={{ color: meta.color }} />
            <p className="flex-1 text-[11.5px] leading-relaxed text-slate-200">{toast.message}</p>
            <button onClick={dismiss} aria-label="Dismiss" className="text-slate-500 hover:text-slate-200">
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
