import { useMemo, useRef, useState } from 'react'
import { Download, FileUp, Plus, Search, ShieldQuestion, Sparkles, TriangleAlert, Upload } from 'lucide-react'
import { useStore } from '../store/useStore'
import { leadsToCsv, parseLeadsCsv } from '../lib/csv'
import { downloadFile } from '../lib/download'
import { clock, num, relTime } from '../lib/format'
import { STAGE_LABEL } from '../lib/workflow'
import { Button, Empty, Field, Modal, Panel, PanelHead, Pill, cx } from '../components/ui/primitives'

const STAGE_TONE: Record<string, 'muted' | 'blue' | 'violet' | 'mint' | 'amber'> = {
  new: 'muted',
  qualified: 'violet',
  contacted: 'blue',
  replied: 'mint',
  meeting: 'mint',
}
const EMAIL_TONE: Record<string, 'muted' | 'amber' | 'coral' | 'mint'> = {
  verified: 'mint',
  unverified: 'amber',
  guessed: 'amber',
  missing: 'coral',
}
const EMPTY_FORM = { company: '', domain: '', industry: '', employees: '', country: '', contact: '', title: '', email: '' }

export function Prospects() {
  const leads = useStore((s) => s.leads)
  const events = useStore((s) => s.events)
  const importLeads = useStore((s) => s.importLeads)
  const addLead = useStore((s) => s.addLead)
  const startWorkflow = useStore((s) => s.startWorkflow)
  const showToast = useStore((s) => s.showToast)

  const [query, setQuery] = useState('')
  const [stage, setStage] = useState('all')
  const [minScore, setMinScore] = useState(0)
  const [emailFilter, setEmailFilter] = useState('all')
  const [showDupes, setShowDupes] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [csv, setCsv] = useState('')
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [form, setForm] = useState(EMPTY_FORM)
  const fileRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(
    () =>
      leads
        .filter((l) => (showDupes ? true : !l.duplicateOf))
        .filter((l) => (stage === 'all' ? true : l.stage === stage))
        .filter((l) => (l.score ?? 0) >= minScore)
        .filter((l) => (emailFilter === 'all' ? true : l.emailStatus === emailFilter))
        .filter((l) =>
          query ? `${l.company} ${l.domain} ${l.industry} ${l.country} ${l.contactName ?? ''}`.toLowerCase().includes(query.toLowerCase()) : true,
        )
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [leads, query, stage, minScore, emailFilter, showDupes],
  )

  const selected = leads.find((l) => l.id === selectedId) ?? null
  const selectedEvents = selected ? events.filter((e) => e.leadId === selected.id).slice(0, 6) : []
  const parsedCount = csv.trim() ? parseLeadsCsv(csv).leads.length : 0

  const handleFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => setCsv(String(reader.result ?? ''))
    reader.readAsText(file)
  }

  const runImport = () => {
    const { leads: parsed, errors } = parseLeadsCsv(csv)
    setImportErrors(errors)
    if (parsed.length === 0) return
    const count = importLeads(parsed)
    showToast(`Imported ${count} leads. Every field stays unverified until a provider check.`, 'success')
    setImportOpen(false)
    setCsv('')
  }

  return (
    <div className="space-y-4">
      <Panel className="overflow-hidden">
        <PanelHead
          title="Prospect database"
          hint={`${filtered.length} shown · ${leads.filter((l) => !l.duplicateOf).length} unique records`}
          icon={<ShieldQuestion size={14} />}
          actions={
            <>
              <Button size="sm" onClick={() => downloadFile('azon-prospects.csv', leadsToCsv(filtered), 'text/csv')}>
                <Download size={12} /> Export CSV
              </Button>
              <Button size="sm" onClick={() => setImportOpen(true)}>
                <Upload size={12} /> Import
              </Button>
              <Button size="sm" variant="primary" onClick={() => setAddOpen(true)}>
                <Plus size={12} /> Add lead
              </Button>
            </>
          }
        />
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-3.5 py-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, domain, contact"
              aria-label="Search prospects"
              className="input h-8 pl-8 text-[12px]"
            />
          </div>
          <select value={stage} onChange={(e) => setStage(e.target.value)} aria-label="Filter by stage" className="h-8 rounded-lg border border-line bg-[#080f1c] px-2 text-[11.5px] text-slate-300">
            <option value="all">All stages</option>
            {['new', 'qualified', 'contacted', 'replied', 'meeting'].map((s) => (
              <option key={s} value={s}>
                {s === 'new' ? 'New' : STAGE_LABEL[s as keyof typeof STAGE_LABEL] ?? s}
              </option>
            ))}
          </select>
          <select value={emailFilter} onChange={(e) => setEmailFilter(e.target.value)} aria-label="Filter by verification" className="h-8 rounded-lg border border-line bg-[#080f1c] px-2 text-[11.5px] text-slate-300">
            <option value="all">Any verification</option>
            <option value="unverified">Unverified</option>
            <option value="guessed">Guessed</option>
            <option value="missing">Missing</option>
            <option value="verified">Verified</option>
          </select>
          <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
            Score ≥ <span className="num text-slate-200">{minScore}</span>
            <input type="range" min={0} max={95} step={5} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} aria-label="Minimum score" className="w-20 accent-[#4C8DFF]" />
          </label>
          <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <input type="checkbox" checked={showDupes} onChange={(e) => setShowDupes(e.target.checked)} className="accent-[#4C8DFF]" />
            Show duplicates
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left">
            <thead>
              <tr className="bg-black/20">
                {['Company', 'Industry', 'Size', 'Country', 'Contact', 'Email status', 'Score', 'Stage', 'Updated'].map((h) => (
                  <th key={h} className="label px-3 py-2 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} onClick={() => setSelectedId(l.id)} className="table-row cursor-pointer">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-medium text-slate-200">{l.company}</span>
                      {l.duplicateOf && <Pill tone="coral">Duplicate</Pill>}
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">{l.domain || '—'}</span>
                  </td>
                  <td className="px-3 py-2 text-[11.5px] text-slate-400">{l.industry}</td>
                  <td className="num px-3 py-2 text-[11.5px] text-slate-400">{l.employees ? num(l.employees) : '—'}</td>
                  <td className="px-3 py-2 text-[11.5px] text-slate-400">{l.country}</td>
                  <td className="px-3 py-2">
                    <div className="text-[11.5px] text-slate-300">{l.contactName ?? '—'}</div>
                    <div className="text-[10px] text-slate-500">{l.title ?? 'No title recorded'}</div>
                  </td>
                  <td className="px-3 py-2">
                    <Pill tone={EMAIL_TONE[l.emailStatus] ?? 'muted'}>{l.emailStatus}</Pill>
                  </td>
                  <td className="px-3 py-2">
                    <span className={cx('num text-[12px]', (l.score ?? 0) >= 70 ? 'text-mint' : 'text-slate-400')}>{l.score ?? '—'}</span>
                  </td>
                  <td className="px-3 py-2">
                    <Pill tone={STAGE_TONE[l.stage] ?? 'muted'}>
                      {l.stage === 'new' ? 'New' : STAGE_LABEL[l.stage as keyof typeof STAGE_LABEL] ?? l.stage}
                    </Pill>
                  </td>
                  <td className="px-3 py-2 font-mono text-[10px] text-slate-500">{relTime(l.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <Empty title="No prospects match" hint="Adjust the filters, or import a CSV to add leads." />}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2">
          <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">
            <TriangleAlert size={10} className="text-amber" /> No email is marked verified without a provider check
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-slate-500">Demo dataset · fictional .example domains</span>
        </div>
      </Panel>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.company ?? 'Prospect'}
        hint={
          selected
            ? `${selected.industry} · ${selected.country} · ${selected.employees ? num(selected.employees) + ' employees' : 'size unknown'}`
            : undefined
        }
        width="max-w-2xl"
        footer={
          selected && (
            <>
              <Button size="sm" onClick={() => setSelectedId(null)}>
                Close
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  startWorkflow(selected.id)
                  setSelectedId(null)
                }}
              >
                <Sparkles size={12} /> Run pipeline for this lead
              </Button>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                ['Domain', selected.domain || '—'],
                ['Employees', selected.employees ? num(selected.employees) : 'Unknown'],
                ['ICP score', selected.score != null ? `${selected.score}/100` : 'Not scored'],
                ['Contact', selected.contactName ?? 'Not found'],
                ['Title', selected.title ?? '—'],
                ['Source', selected.source],
              ].map(([k, v]) => (
                <div key={k} className="panel-inset px-2.5 py-2">
                  <div className="label">{k}</div>
                  <div className="mt-1 truncate text-[11.5px] text-slate-200">{v}</div>
                </div>
              ))}
            </div>

            <div className="panel-inset p-3">
              <div className="flex items-center justify-between">
                <span className="label">Email</span>
                <Pill tone={EMAIL_TONE[selected.emailStatus]}>{selected.emailStatus}</Pill>
              </div>
              <p className="mt-1.5 font-mono text-[11.5px] text-slate-300">{selected.email ?? 'No address available'}</p>
              <p className="mt-1 text-[10.5px] text-slate-500">
                Guessed and unverified addresses are never presented as verified. Connect a verification provider to change this
                status.
              </p>
            </div>

            <div className="panel-inset p-3">
              <div className="label mb-1.5">Field provenance</div>
              <div className="flex flex-wrap gap-1.5">
                {selected.verifiedFields.length === 0 && <span className="text-[11px] text-slate-500">No source-backed fields yet.</span>}
                {selected.verifiedFields.map((f) => (
                  <span key={f} className="chip">
                    {f}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="label mb-1.5">Recent events</div>
              <div className="panel-inset divide-y divide-[rgba(148,163,184,0.07)]">
                {selectedEvents.length === 0 && <p className="px-3 py-3 text-[11px] text-slate-500">No events recorded for this lead yet.</p>}
                {selectedEvents.map((e) => (
                  <div key={e.id} className="px-3 py-2">
                    <p className="text-[11px] text-slate-300">{e.message}</p>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-slate-500">
                      {clock(e.ts)} · {e.type}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import prospects"
        hint="CSV columns: company, domain, industry, employees, country, contact, title, email"
        footer={
          <>
            <Button size="sm" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" onClick={runImport} disabled={!csv.trim()}>
              <FileUp size={12} /> Import {parsedCount} leads
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
          <Button size="sm" onClick={() => fileRef.current?.click()}>
            <Upload size={12} /> Choose CSV file
          </Button>
          <Field label="Or paste CSV">
            <textarea
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
              rows={8}
              placeholder={'company,domain,industry,employees,country,contact,title,email\nAcme Robotics,acme.example,Robotics,250,Germany,Ada Klein,COO,'}
              className="textarea font-mono text-[11px]"
            />
          </Field>
          {importErrors.length > 0 && (
            <div className="rounded-lg border border-coral/30 bg-coral/10 p-2.5">
              {importErrors.map((e) => (
                <p key={e} className="text-[11px] text-coral">
                  {e}
                </p>
              ))}
            </div>
          )}
          <p className="text-[10.5px] text-slate-500">
            Imported leads are marked unverified. Duplicate companies or domains are flagged, never silently merged.
          </p>
        </div>
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a prospect"
        hint="Manual records are marked as entered by a human, not verified."
        footer={
          <>
            <Button size="sm" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!form.company.trim()}
              onClick={() => {
                addLead({
                  company: form.company,
                  domain: form.domain,
                  industry: form.industry,
                  employees: Number(form.employees) || 0,
                  country: form.country,
                  contactName: form.contact || null,
                  title: form.title || null,
                  email: form.email || null,
                  source: 'Manual entry',
                })
                showToast('Lead added. Fields remain unverified.', 'success')
                setAddOpen(false)
                setForm(EMPTY_FORM)
              }}
            >
              <Plus size={12} /> Add lead
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            ['company', 'Company *'],
            ['domain', 'Domain'],
            ['industry', 'Industry'],
            ['employees', 'Employees'],
            ['country', 'Country'],
            ['contact', 'Contact name'],
            ['title', 'Job title'],
            ['email', 'Email'],
          ].map(([key, label]) => (
            <Field key={key} label={label}>
              <input
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                className="input"
                type={key === 'employees' ? 'number' : 'text'}
              />
            </Field>
          ))}
        </div>
      </Modal>
    </div>
  )
}
