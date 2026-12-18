import type { Lead } from './types'
import { uid } from './format'

const HEADERS = ['company', 'domain', 'industry', 'employees', 'country', 'contact', 'title', 'email'] as const

export function leadsToCsv(leads: Lead[]): string {
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const rows = leads.map((l) =>
    [l.company, l.domain, l.industry, l.employees, l.country, l.contactName ?? '', l.title ?? '', l.email ?? '']
      .map(esc)
      .join(','),
  )
  return [HEADERS.join(','), ...rows].join('\n')
}

export function parseLeadsCsv(text: string): { leads: Lead[]; errors: string[] } {
  const errors: string[] = []
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return { leads: [], errors: ['CSV needs a header row and at least one lead.'] }
  const header = lines[0].split(',').map((h) => h.trim().toLowerCase())
  const idx = (key: string) => header.indexOf(key)
  if (idx('company') === -1) return { leads: [], errors: ['Missing required column: company.'] }

  const leads: Lead[] = []
  lines.slice(1).forEach((line, i) => {
    if (!line.trim()) return
    const cells: string[] = []
    let cur = ''
    let quoted = false
    for (let c = 0; c < line.length; c++) {
      const ch = line[c]
      if (ch === '"' && quoted && line[c + 1] === '"') {
        cur += '"'
        c++
      } else if (ch === '"') quoted = !quoted
      else if (ch === ',' && !quoted) {
        cells.push(cur.trim())
        cur = ''
      } else cur += ch
    }
    cells.push(cur.trim())

    const get = (k: string) => (idx(k) >= 0 ? cells[idx(k)] ?? '' : '')
    const company = get('company')
    if (!company) {
      errors.push(`Row ${i + 2}: company is empty, skipped.`)
      return
    }
    const email = get('email') || null
    leads.push({
      id: uid('lead'),
      company,
      domain: get('domain') || '',
      industry: get('industry') || 'Unclassified',
      employees: Number(get('employees')) || 0,
      country: get('country') || 'Unknown',
      contactName: get('contact') || null,
      title: get('title') || null,
      email,
      emailStatus: email ? 'unverified' : 'missing',
      score: null,
      stage: 'new',
      source: 'CSV import',
      verifiedFields: ['company'],
      duplicateOf: null,
      updatedAt: Date.now(),
    })
  })
  return { leads, errors }
}
