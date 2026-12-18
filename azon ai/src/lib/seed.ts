import type { ActivityEvent, Approval, Campaign, Lead, Meeting, Task } from './types'

const now = Date.now()
const minutesAgo = (m: number) => now - m * 60_000

const lead = (
  id: string,
  company: string,
  domain: string,
  industry: string,
  employees: number,
  country: string,
  contactName: string | null,
  title: string | null,
  email: string | null,
  emailStatus: Lead['emailStatus'],
  score: number | null,
  stage: Lead['stage'],
  ageMinutes: number,
  verifiedFields: string[],
  duplicateOf: string | null = null,
): Lead => ({
  id,
  company,
  domain,
  industry,
  employees,
  country,
  contactName,
  title,
  email,
  emailStatus,
  score,
  stage,
  source: 'Demo dataset',
  verifiedFields,
  duplicateOf,
  updatedAt: minutesAgo(ageMinutes),
})

export const SEED_LEADS: Lead[] = [
  lead('l-northwind', 'Northwind Robotics', 'northwindrobotics.example', 'Industrial automation', 420, 'Germany', 'Lena Brandt', 'Head of Operations', 'l.brandt@northwindrobotics.example', 'unverified', 86, 'replied', 4, ['company', 'domain', 'industry', 'employees', 'profile', 'firmographics']),
  lead('l-lumen', 'Lumen Health', 'lumenhealth.example', 'Digital health', 180, 'United States', 'Priya Raman', 'VP Clinical Operations', 'p.raman@lumenhealth.example', 'unverified', 81, 'meeting', 12, ['company', 'domain', 'industry', 'employees', 'profile', 'firmographics']),
  lead('l-quanta', 'Quanta Labs', 'quantalabs.example', 'Biotechnology', 320, 'Switzerland', 'Marc Fischer', 'Director of R&D', null, 'missing', 88, 'qualified', 21, ['company', 'domain', 'industry', 'profile']),
  lead('l-kestrel', 'Kestrel Security', 'kestrelsecurity.example', 'Cybersecurity', 150, 'Israel', 'Noa Levi', 'Head of Revenue', 'n.levi@kestrelsecurity.example', 'guessed', 84, 'contacted', 33, ['company', 'domain', 'industry', 'employees', 'profile']),
  lead('l-solace', 'Solace Energy', 'solaceenergy.example', 'Renewable energy', 260, 'Spain', 'Iker Sala', 'COO', 'i.sala@solaceenergy.example', 'guessed', 78, 'contacted', 48, ['company', 'domain', 'industry', 'profile']),
  lead('l-vantage', 'Vantage Freight', 'vantagefreight.example', 'Logistics', 950, 'Netherlands', 'Sanne de Vries', 'Operations Director', null, 'missing', 74, 'qualified', 61, ['company', 'domain', 'industry', 'employees', 'profile', 'firmographics']),
  lead('l-novo', 'Novo Mobility', 'novomobility.example', 'Mobility', 410, 'France', 'Camille Roux', 'VP Partnerships', 'c.roux@novomobility.example', 'unverified', 76, 'new', 74, ['company', 'domain', 'industry']),
  lead('l-aria', 'Aria Commerce', 'ariacommerce.example', 'Retail technology', 90, 'India', 'Rhea Kapoor', 'Founder', 'r.kapoor@ariacommerce.example', 'guessed', 72, 'new', 88, ['company', 'domain', 'industry']),
  lead('l-cobalt', 'Cobalt Financial', 'cobaltfinancial.example', 'Fintech', 1200, 'United Kingdom', 'James Whitfield', 'Head of Growth', 'j.whitfield@cobaltfinancial.example', 'unverified', 69, 'new', 96, ['company', 'domain', 'industry', 'employees']),
  lead('l-helio', 'Helio Manufacturing', 'heliomfg.example', 'Manufacturing', 2400, 'United States', null, null, null, 'missing', 66, 'new', 110, ['company', 'domain', 'industry']),
  lead('l-aster', 'Aster Education', 'astereducation.example', 'Education technology', 210, 'Singapore', 'Wei Tan', 'Head of Product', null, 'missing', 63, 'new', 124, ['company', 'domain', 'industry']),
  lead('l-brightline', 'Brightline Media', 'brightlinemedia.example', 'Media', 75, 'Australia', 'Erin Walsh', 'Commercial Director', 'e.walsh@brightlinemedia.example', 'unverified', 61, 'new', 140, ['company', 'domain', 'industry']),
  lead('l-terra', 'Terra Foods', 'terrafoods.example', 'Food & beverage', 1300, 'Brazil', null, null, null, 'missing', 59, 'new', 160, ['company', 'domain', 'industry']),
  lead('l-meridian', 'Meridian Legal', 'meridianlegal.example', 'Legal services', 60, 'Canada', 'Alex Doyle', 'Managing Partner', null, 'missing', 58, 'new', 180, ['company', 'domain']),
  lead('l-ironwood', 'Ironwood Construction', 'ironwoodbuild.example', 'Construction', 640, 'United Arab Emirates', null, null, null, 'missing', 57, 'new', 210, ['company', 'domain']),
  lead('l-northwind-dupe', 'Northwind Robotics GmbH', 'northwindrobotics.example', 'Industrial automation', 420, 'Germany', null, null, null, 'missing', null, 'new', 240, [], 'l-northwind'),
]

export const SEED_CAMPAIGNS: Campaign[] = [
  {
    id: 'c-q4-ops',
    name: 'Q4 Operations Leaders — DACH',
    industry: 'Industrial automation',
    geography: 'Germany, Austria, Switzerland',
    companySize: '200–1000',
    titles: 'Head of Operations, COO',
    dailyLimit: 40,
    sent: 148,
    replies: 19,
    meetings: 6,
    status: 'active',
    sequence: [
      { step: 1, channel: 'Email', delayDays: 0, subject: 'A shorter path from signal to signed scope' },
      { step: 2, channel: 'Email', delayDays: 3, subject: 'Following up on operations capacity' },
      { step: 3, channel: 'Email', delayDays: 7, subject: 'One question before I close the loop' },
    ],
    createdAt: minutesAgo(60 * 24 * 9),
  },
  {
    id: 'c-clinical',
    name: 'Clinical Ops — North America',
    industry: 'Digital health',
    geography: 'United States, Canada',
    companySize: '100–500',
    titles: 'VP Clinical Operations, Director of Care',
    dailyLimit: 25,
    sent: 62,
    replies: 8,
    meetings: 3,
    status: 'active',
    sequence: [
      { step: 1, channel: 'Email', delayDays: 0, subject: 'Care coordination without the extra headcount' },
      { step: 2, channel: 'Email', delayDays: 4, subject: 'A follow-up with the benchmark you asked about' },
    ],
    createdAt: minutesAgo(60 * 24 * 4),
  },
  {
    id: 'c-security',
    name: 'Security Revenue Teams',
    industry: 'Cybersecurity',
    geography: 'EMEA',
    companySize: '50–300',
    titles: 'Head of Revenue, CRO',
    dailyLimit: 20,
    sent: 0,
    replies: 0,
    meetings: 0,
    status: 'draft',
    sequence: [{ step: 1, channel: 'Email', delayDays: 0, subject: 'Pipeline quality for security teams' }],
    createdAt: minutesAgo(120),
  },
]

export const SEED_MEETINGS: Meeting[] = [
  { id: 'm-1', leadId: 'l-lumen', company: 'Lumen Health', contact: 'Priya Raman', when: 'Thu 10:30', duration: 30, timezone: 'America/New_York', status: 'confirmed', owner: 'AZON Director' },
  { id: 'm-2', leadId: 'l-northwind', company: 'Northwind Robotics', contact: 'Lena Brandt', when: 'Fri 14:00', duration: 45, timezone: 'Europe/Berlin', status: 'proposed', owner: 'Meeting Scheduler' },
  { id: 'm-3', leadId: 'l-kestrel', company: 'Kestrel Security', contact: 'Noa Levi', when: 'Mon 09:15', duration: 30, timezone: 'Asia/Jerusalem', status: 'confirmed', owner: 'AZON Director' },
  { id: 'm-4', leadId: 'l-solace', company: 'Solace Energy', contact: 'Iker Sala', when: 'Tue 16:00', duration: 30, timezone: 'Europe/Madrid', status: 'cancelled', owner: 'Meeting Scheduler' },
]

export const SEED_APPROVALS: Approval[] = [
  {
    id: 'a-1',
    kind: 'outreach',
    agentId: 'outreach',
    leadId: 'l-northwind',
    leadName: 'Northwind Robotics',
    subject: 'A shorter path from signal to signed scope',
    body:
      'Hi Lena,\n\nYour team is running 420 people across three plants, and the operations notes you published last quarter mention manual hand-offs between planning and procurement. That is usually where a week disappears.\n\nWe map those hand-offs in two weeks and leave you with a working scope. Worth a short call?\n\n— AZON AI (demo draft, not sent)',
    createdAt: minutesAgo(6),
    status: 'pending',
  },
  {
    id: 'a-2',
    kind: 'campaign',
    agentId: 'outreach',
    leadId: 'l-kestrel',
    leadName: 'Kestrel Security',
    subject: 'Campaign: Security Revenue Teams',
    body:
      'Sequence of 3 emails, 20 sends/day cap, EMEA only. Requires a connected provider and a human owner before anything leaves the workspace.',
    createdAt: minutesAgo(26),
    status: 'pending',
  },
]

export const SEED_TASKS: Task[] = [
  { id: 't-1', runId: 'run-seed', leadId: 'l-northwind', leadName: 'Northwind Robotics', stage: 'meeting', agentId: 'scheduler', status: 'completed', startedAt: minutesAgo(14), endedAt: minutesAgo(13), output: 'Two slots proposed, awaiting confirmation', error: null, attempt: 1 },
  { id: 't-2', runId: 'run-seed', leadId: 'l-quanta', leadName: 'Quanta Labs', stage: 'contact', agentId: 'contact_finder', status: 'failed', startedAt: minutesAgo(19), endedAt: minutesAgo(18), output: null, error: 'No contact record available from configured sources', attempt: 1 },
  { id: 't-3', runId: 'run-seed', leadId: 'l-solace', leadName: 'Solace Energy', stage: 'personalize', agentId: 'personalizer', status: 'completed', startedAt: minutesAgo(27), endedAt: minutesAgo(26), output: 'Draft prepared — 96 words, one research signal referenced', error: null, attempt: 1 },
  { id: 't-4', runId: 'run-seed', leadId: 'l-kestrel', leadName: 'Kestrel Security', stage: 'outreach', agentId: 'outreach', status: 'awaiting_approval', startedAt: minutesAgo(33), endedAt: null, output: null, error: null, attempt: 1 },
]

export const SEED_EVENTS: ActivityEvent[] = [
  { id: 'e-1', ts: minutesAgo(3), agentId: 'reply_analyzer', type: 'reply', status: 'completed', message: 'Reply Analyzer classified a reply from Northwind Robotics as interested', taskId: 't-1', leadId: 'l-northwind' },
  { id: 'e-2', ts: minutesAgo(6), agentId: 'outreach', type: 'approval', status: 'awaiting_approval', message: 'Outreach draft for Northwind Robotics is waiting for human approval', taskId: 't-4', leadId: 'l-northwind' },
  { id: 'e-3', ts: minutesAgo(9), agentId: 'personalizer', type: 'draft', status: 'completed', message: 'Personalizer drafted an email for Northwind Robotics', taskId: 't-3', leadId: 'l-northwind' },
  { id: 'e-4', ts: minutesAgo(12), agentId: 'contact_finder', type: 'contact', status: 'completed', message: 'Contact Finder found a stakeholder at Northwind Robotics (unverified)', taskId: null, leadId: 'l-northwind' },
  { id: 'e-5', ts: minutesAgo(16), agentId: 'qualifier', type: 'score', status: 'completed', message: 'Qualifier assigned a score of 86 to Northwind Robotics', taskId: null, leadId: 'l-northwind' },
  { id: 'e-6', ts: minutesAgo(18), agentId: 'contact_finder', type: 'failure', status: 'failed', message: 'Contact lookup failed for Quanta Labs — no source returned a contact', taskId: 't-2', leadId: 'l-quanta' },
  { id: 'e-7', ts: minutesAgo(21), agentId: 'enricher', type: 'enrichment', status: 'completed', message: 'Enricher updated company data for Quanta Labs', taskId: null, leadId: 'l-quanta' },
  { id: 'e-8', ts: minutesAgo(24), agentId: 'researcher', type: 'research', status: 'completed', message: 'Researcher completed a company profile for Quanta Labs', taskId: null, leadId: 'l-quanta' },
  { id: 'e-9', ts: minutesAgo(28), agentId: 'scout', type: 'discovery', status: 'completed', message: 'Scout discovered Quanta Labs (Switzerland)', taskId: null, leadId: 'l-quanta' },
  { id: 'e-10', ts: minutesAgo(31), agentId: 'scheduler', type: 'meeting', status: 'completed', message: 'Meeting Scheduler confirmed a booking with Lumen Health', taskId: null, leadId: 'l-lumen' },
  { id: 'e-11', ts: minutesAgo(36), agentId: 'director', type: 'system', status: 'completed', message: 'AZON Director opened the DACH operations campaign run', taskId: null, leadId: null },
]
