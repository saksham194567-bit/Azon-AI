import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { STATUS_META } from '../../lib/agents'
import type { AgentStatus } from '../../lib/types'

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

export function Panel({
  children,
  className,
  as = 'section',
}: {
  children: ReactNode
  className?: string
  as?: 'section' | 'div' | 'aside'
}) {
  const Tag = as
  return <Tag className={cx('panel', className)}>{children}</Tag>
}

export function PanelHead({
  title,
  hint,
  actions,
  icon,
}: {
  title: ReactNode
  hint?: ReactNode
  actions?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-3.5">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {icon && <span className="text-slate-400">{icon}</span>}
          <h3 className="truncate text-[13.5px] font-semibold text-slate-100">{title}</h3>
        </div>
        {hint && <p className="mt-0.5 truncate text-[11.5px] text-slate-500">{hint}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'primary' | 'ghost'
  size?: 'md' | 'sm'
}

export function Button({ variant = 'default', size = 'md', className, children, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      className={cx(
        'btn',
        variant === 'primary' && 'btn-primary',
        variant === 'ghost' && 'btn-ghost',
        size === 'sm' && 'btn-sm',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function StatusBadge({ status, subtle = false }: { status: AgentStatus; subtle?: boolean }) {
  const meta = STATUS_META[status] ?? STATUS_META.idle
  return (
    <span
      className={cx(
        'inline-flex h-[22px] items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium',
        subtle ? 'border-transparent bg-white/[0.03] text-slate-400' : 'border-line bg-white/[0.03]',
      )}
      style={subtle ? undefined : { color: meta.color }}
    >
      <span
        className={cx('h-1.5 w-1.5 rounded-full', status === 'working' || status === 'researching' ? 'animate-breathe' : '')}
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
    </span>
  )
}

export function Pill({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'blue' | 'violet' | 'mint' | 'amber' | 'coral' | 'ivory' }) {
  const tones: Record<string, string> = {
    muted: 'border-line bg-white/[0.03] text-slate-400',
    blue: 'border-electric/25 bg-electric/10 text-[#9CC0FF]',
    violet: 'border-violet/25 bg-violet/10 text-[#C4B0FB]',
    mint: 'border-mint/25 bg-mint/10 text-[#86E0BF]',
    amber: 'border-amber/25 bg-amber/10 text-[#F2CE95]',
    coral: 'border-coral/25 bg-coral/10 text-[#F5A6A2]',
    ivory: 'border-white/15 bg-white/[0.06] text-ivory',
  }
  return <span className={cx('inline-flex h-[22px] items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium', tones[tone])}>{children}</span>
}

export function Metric({
  label,
  value,
  suffix,
  delta,
  hint,
  accent = '#4C8DFF',
  spark,
  onClick,
}: {
  label: string
  value: string | number
  suffix?: string
  delta?: string
  hint?: string
  accent?: string
  spark?: number[]
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'panel group relative overflow-hidden px-4 py-3.5 text-left transition-colors',
        onClick ? 'hover:border-white/20' : 'cursor-default',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        {delta && (
          <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-mint">
            <ArrowUpRight size={11} /> {delta}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span className="num text-[26px] font-medium leading-none tracking-tight text-ivory">{value}</span>
          {suffix && <span className="text-[11px] text-slate-500">{suffix}</span>}
        </div>
        {spark && <Sparkline data={spark} color={accent} />}
      </div>
      {hint && <div className="mt-1.5 truncate text-[11px] text-slate-500">{hint}</div>}
      <span
        className="absolute inset-x-0 bottom-0 h-px opacity-60 transition-opacity group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
      />
    </button>
  )
}

export function Sparkline({ data, color = '#4C8DFF', width = 64, height = 22 }: { data: number[]; color?: string; width?: number; height?: number }) {
  if (data.length < 2) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / span) * (height - 3) - 1.5
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const id = `spark-${color.replace('#', '')}`
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="shrink-0" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={`0,${height} ${pts.join(' ')} ${width},${height}`} fill={`url(#${id})`} stroke="none" />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Progress({ value, color = '#4C8DFF', height = 4 }: { value: number; color?: string; height?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-full bg-white/[0.06]" style={{ height }}>
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }}
      />
    </div>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-[11px] text-slate-500">{hint}</span>}
    </label>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative h-[22px] w-[38px] shrink-0 rounded-full border transition-colors',
        checked ? 'border-electric/50 bg-electric/70' : 'border-line bg-white/[0.06]',
      )}
    >
      <span
        className={cx(
          'absolute top-[2px] h-[16px] w-[16px] rounded-full bg-white shadow transition-all',
          checked ? 'left-[19px]' : 'left-[2px]',
        )}
      />
    </button>
  )
}

export function Modal({
  open,
  onClose,
  title,
  hint,
  children,
  footer,
  width = 'max-w-2xl',
}: {
  open: boolean
  onClose: () => void
  title: string
  hint?: string
  children: ReactNode
  footer?: ReactNode
  width?: string
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060d]/80 p-4 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: [0.2, 0.7, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={cx('panel w-full overflow-hidden', width)}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <h3 className="text-[15px] font-semibold text-ivory">{title}</h3>
                {hint && <p className="mt-1 text-[12px] text-slate-500">{hint}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="btn btn-ghost btn-sm -mr-1 -mt-1 h-8 w-8 px-0">
                <X size={15} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
            {footer && <div className="flex items-center justify-end gap-2 border-t border-line bg-black/20 px-5 py-3">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 px-6 py-12 text-center">
      <p className="text-[13px] font-medium text-slate-300">{title}</p>
      {hint && <p className="max-w-sm text-[12px] text-slate-500">{hint}</p>}
    </div>
  )
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string; count?: number }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-line bg-black/20 p-0.5">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cx(
            'flex h-7 items-center gap-1.5 rounded-[6px] px-2.5 text-[11.5px] font-medium transition-colors',
            value === t.id ? 'bg-white/[0.09] text-ivory' : 'text-slate-500 hover:text-slate-300',
          )}
        >
          {t.label}
          {typeof t.count === 'number' && (
            <span className="num rounded bg-white/[0.07] px-1 text-[10px] text-slate-400">{t.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
