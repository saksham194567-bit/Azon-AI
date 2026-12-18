/**
 * AZON AI optional API server.
 * Secrets stay here, never in the browser bundle.
 * Persistence is in-memory unless DATABASE_URL is set (requires `npm i pg`).
 * Outreach is a mock adapter unless OUTREACH_MODE=live and a provider is configured.
 */
import http from 'node:http'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = Number(process.env.PORT || 8787)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const DATABASE_URL = process.env.DATABASE_URL || ''
const OUTREACH_MODE = process.env.OUTREACH_MODE === 'live' ? 'live' : 'mock'

const AGENTS = [
  'AZON Director', 'Scout', 'Researcher', 'Enricher', 'Qualifier', 'Contact Finder',
  'Personalizer', 'Outreach Agent', 'Follow-Up Agent', 'Reply Analyzer', 'Meeting Scheduler',
]

let pool = null
let dbReady = false
if (DATABASE_URL) {
  try {
    const { default: pg } = await import('pg')
    pool = new pg.Pool({ connectionString: DATABASE_URL, max: 5 })
    await pool.query('SELECT 1')
    dbReady = true
    console.log('[azon] PostgreSQL connected')
  } catch (err) {
    console.warn('[azon] DATABASE_URL set but unavailable; using the memory store.', err.message)
    pool = null
    dbReady = false
  }
}

const memory = { leads: [], events: [], approvals: [], outreach: [] }
const sseClients = new Set()
const rate = new Map()

const json = (res, code, body) => {
  res.writeHead(code, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(JSON.stringify(body))
}

const readBody = (req, limit = 1_000_000) =>
  new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        reject(new Error('payload too large'))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => {
      if (!chunks.length) return resolve(null)
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(new Error('invalid JSON'))
      }
    })
    req.on('error', reject)
  })

const limited = (ip, max = 90, windowMs = 60_000) => {
  const now = Date.now()
  const entry = rate.get(ip) || { count: 0, reset: now + windowMs }
  if (now > entry.reset) {
    entry.count = 0
    entry.reset = now + windowMs
  }
  entry.count += 1
  rate.set(ip, entry)
  return entry.count <= max
}

const normaliseLead = (l) => ({
  id: typeof l.id === 'string' && l.id ? l.id.slice(0, 80) : randomUUID(),
  company: String(l.company).trim().slice(0, 200),
  domain: String(l.domain || '').trim().slice(0, 200),
  industry: String(l.industry || 'Unclassified').slice(0, 120),
  employees: Number.isFinite(Number(l.employees)) ? Math.max(0, Math.trunc(Number(l.employees))) : 0,
  country: String(l.country || 'Unknown').slice(0, 120),
  contact_name: l.contactName ? String(l.contactName).slice(0, 120) : null,
  title: l.title ? String(l.title).slice(0, 120) : null,
  email: l.email ? String(l.email).slice(0, 200) : null,
  email_status: ['verified', 'unverified', 'guessed', 'missing'].includes(l.emailStatus) ? l.emailStatus : 'missing',
  score: Number.isFinite(Number(l.score)) ? Math.min(100, Math.max(0, Number(l.score))) : null,
  stage: String(l.stage || 'new').slice(0, 30),
  source: String(l.source || 'API').slice(0, 80),
  verified_fields: Array.isArray(l.verifiedFields) ? l.verifiedFields.slice(0, 20).map(String) : [],
})

async function listLeads() {
  if (dbReady) {
    const { rows } = await pool.query('SELECT * FROM leads ORDER BY updated_at DESC LIMIT 500')
    return rows
  }
  return memory.leads
}

async function insertLeads(leads) {
  if (dbReady) {
    const out = []
    for (const l of leads) {
      const { rows } = await pool.query(
        `INSERT INTO leads (id, company, domain, industry, employees, country, contact_name, title, email, email_status, score, stage, source, verified_fields)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         ON CONFLICT (id) DO NOTHING RETURNING *`,
        [l.id, l.company, l.domain, l.industry, l.employees, l.country, l.contact_name, l.title, l.email, l.email_status, l.score, l.stage, l.source, l.verified_fields],
      )
      out.push(...rows)
    }
    return out
  }
  memory.leads.push(...leads)
  return leads
}

async function addEvent(e) {
  const event = {
    id: randomUUID(),
    ts: new Date().toISOString(),
    agentId: String(e.agentId || 'director').slice(0, 60),
    type: String(e.type || 'system').slice(0, 40),
    status: String(e.status || 'completed').slice(0, 40),
    message: String(e.message || '').slice(0, 500),
    leadId: e.leadId ? String(e.leadId).slice(0, 80) : null,
  }
  if (dbReady) {
    await pool.query(
      'INSERT INTO agent_events (id, agent_id, type, status, message, lead_id) VALUES ($1,$2,$3,$4,$5,$6)',
      [event.id, event.agentId, event.type, event.status, event.message, event.leadId],
    )
  } else {
    memory.events.unshift(event)
    memory.events.length = Math.min(memory.events.length, 2000)
  }
  for (const client of sseClients) client.write(`data: ${JSON.stringify(event)}\n\n`)
  return event
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
}

async function serveStatic(req, res, pathname) {
  if (!existsSync(DIST)) {
    json(res, 404, { error: 'No production build found. Run `npm run build` or use `npm run dev`.' })
    return
  }
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '')
  const file = path.resolve(DIST, rel)
  if (!file.startsWith(DIST + path.sep) && file !== path.join(DIST, 'index.html')) {
    json(res, 403, { error: 'Forbidden' })
    return
  }
  try {
    const body = await readFile(file)
    res.writeHead(200, {
      'content-type': MIME[path.extname(file)] || 'application/octet-stream',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'same-origin',
    })
    res.end(body)
  } catch {
    try {
      const body = await readFile(path.join(DIST, 'index.html'))
      res.writeHead(200, { 'content-type': MIME['.html'] })
      res.end(body)
    } catch {
      json(res, 404, { error: 'Not found' })
    }
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  const ip = req.socket.remoteAddress || 'unknown'
  res.setHeader('x-frame-options', 'SAMEORIGIN')
  res.setHeader('referrer-policy', 'same-origin')

  try {
    if (url.pathname === '/api/health') {
      return json(res, 200, {
        ok: true,
        service: 'azon-ai',
        agents: AGENTS.length,
        persistence: dbReady ? 'postgres' : 'memory',
        outreach: OUTREACH_MODE,
        demo: OUTREACH_MODE === 'mock',
      })
    }

    if (url.pathname === '/api/agents' && req.method === 'GET') {
      return json(res, 200, { count: AGENTS.length, agents: AGENTS })
    }

    if (url.pathname === '/api/leads' && req.method === 'GET') {
      return json(res, 200, { leads: await listLeads() })
    }

    if ((url.pathname === '/api/leads' || url.pathname === '/api/leads/import') && req.method === 'POST') {
      if (!limited(ip, 30)) return json(res, 429, { error: 'Too many requests' })
      const body = await readBody(req)
      const input = url.pathname.endsWith('/import') ? body?.leads : [body]
      if (!Array.isArray(input) || input.length === 0) return json(res, 400, { error: 'Expected a lead or a leads array' })
      if (input.length > 500) return json(res, 413, { error: 'Import at most 500 leads per request' })
      const invalid = input.findIndex((l) => !l || typeof l.company !== 'string' || !l.company.trim())
      if (invalid !== -1) return json(res, 400, { error: `Lead at index ${invalid} has no company` })
      const inserted = await insertLeads(input.map(normaliseLead))
      await addEvent({ agentId: 'scout', type: 'discovery', status: 'completed', message: `API imported ${inserted.length} leads (unverified until checked)` })
      return json(res, 201, { imported: inserted.length, leads: inserted })
    }

    if (url.pathname === '/api/events' && req.method === 'GET') {
      if (dbReady) {
        const { rows } = await pool.query('SELECT * FROM agent_events ORDER BY ts DESC LIMIT 200')
        return json(res, 200, { events: rows })
      }
      return json(res, 200, { events: memory.events.slice(0, 200) })
    }

    if (url.pathname === '/api/events' && req.method === 'POST') {
      if (!limited(ip, 120)) return json(res, 429, { error: 'Too many requests' })
      const body = await readBody(req)
      if (!body?.message) return json(res, 400, { error: 'message is required' })
      const event = await addEvent(body)
      return json(res, 201, { event })
    }

    if (url.pathname === '/api/events/stream' && req.method === 'GET') {
      res.writeHead(200, {
        'content-type': 'text/event-stream',
        'cache-control': 'no-cache, no-transform',
        connection: 'keep-alive',
      })
      res.write(`data: ${JSON.stringify({ type: 'hello', agents: AGENTS.length, persistence: dbReady ? 'postgres' : 'memory' })}\n\n`)
      sseClients.add(res)
      const ping = setInterval(() => res.write(': ping\n\n'), 25_000)
      req.on('close', () => {
        clearInterval(ping)
        sseClients.delete(res)
      })
      return
    }

    if (url.pathname === '/api/approvals' && req.method === 'GET') {
      if (dbReady) {
        const { rows } = await pool.query('SELECT * FROM approvals ORDER BY created_at DESC LIMIT 100')
        return json(res, 200, { approvals: rows })
      }
      return json(res, 200, { approvals: memory.approvals })
    }

    if (url.pathname.startsWith('/api/approvals/') && url.pathname.endsWith('/decide') && req.method === 'POST') {
      const id = url.pathname.split('/')[3]
      const body = await readBody(req)
      if (!['approved', 'rejected'].includes(body?.decision)) return json(res, 400, { error: 'decision must be approved or rejected' })
      const approval = memory.approvals.find((a) => a.id === id)
      if (!approval) return json(res, 404, { error: 'Approval not found' })
      approval.status = body.decision
      await addEvent({ agentId: approval.agentId, type: 'approval', status: body.decision === 'approved' ? 'completed' : 'stopped', message: `Human ${body.decision} the outreach for ${approval.subject}`, leadId: approval.leadId })
      return json(res, 200, { approval })
    }

    if (url.pathname === '/api/outreach/send' && req.method === 'POST') {
      if (!limited(ip, 20)) return json(res, 429, { error: 'Too many requests' })
      const body = await readBody(req)
      const approvalId = req.headers['x-azon-approval'] || body?.approvalId
      if (!approvalId) return json(res, 401, { error: 'An approved approval id is required' })
      const approval = memory.approvals.find((a) => a.id === approvalId)
      if (!approval || approval.status !== 'approved') return json(res, 403, { error: 'Approval is missing or not approved' })
      if (OUTREACH_MODE === 'live' && !process.env.EMAIL_PROVIDER_KEY) {
        return json(res, 501, { error: 'Live outreach is not configured. Add a provider key on the server.' })
      }
      const record = {
        id: randomUUID(),
        approval_id: approvalId,
        lead_id: approval.leadId,
        provider: OUTREACH_MODE === 'mock' ? 'mock-adapter' : 'configured-provider',
        status: 'queued',
        detail: OUTREACH_MODE === 'mock' ? 'Simulated send. Nothing left the workspace.' : 'Queued with the configured provider.',
        created_at: new Date().toISOString(),
      }
      memory.outreach.unshift(record)
      await addEvent({ agentId: 'outreach', type: 'outreach', status: 'completed', message: record.detail, leadId: approval.leadId })
      return json(res, 202, { send: record })
    }

    if (url.pathname.startsWith('/api/')) {
      return json(res, 404, { error: 'Unknown endpoint' })
    }

    return serveStatic(req, res, url.pathname)
  } catch (err) {
    console.error('[azon] request failed', err.message)
    return json(res, 500, { error: 'Request failed' })
  }
})

server.listen(PORT, () => {
  console.log(`[azon] API on http://localhost:${PORT} · persistence=${dbReady ? 'postgres' : 'memory'} · outreach=${OUTREACH_MODE}`)
})
