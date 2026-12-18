export type AgentId =
  | 'director'
  | 'scout'
  | 'researcher'
  | 'enricher'
  | 'qualifier'
  | 'contact_finder'
  | 'personalizer'
  | 'outreach'
  | 'follow_up'
  | 'reply_analyzer'
  | 'scheduler'

export type Zone = 'command' | 'leadgen' | 'research' | 'outreach' | 'operations'

export type AgentStatus =
  | 'idle'
  | 'working'
  | 'researching'
  | 'delegating'
  | 'outreach'
  | 'waiting_approval'
  | 'completed'
  | 'failed'

export type StageId =
  | 'discover'
  | 'research'
  | 'enrich'
  | 'qualify'
  | 'contact'
  | 'personalize'
  | 'outreach'
  | 'followup'
  | 'reply'
  | 'meeting'

export type TaskStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'awaiting_approval'
  | 'stopped'

export type RunStatus = 'idle' | 'running' | 'paused' | 'awaiting_approval' | 'completed'

export interface Agent {
  id: AgentId
  name: string
  role: string
  zone: Zone
  /** x, z position on the office floor */
  position: [number, number]
  accent: string
  summary: string
  skills: string[]
  inputs: string[]
  outputs: string[]
  connectsTo: AgentId[]
  status: AgentStatus
  currentTask: string | null
  currentStage: StageId | null
  completed: number
  failed: number
  pending: number
  paused: boolean
  lastActive: number | null
}

export type EmailStatus = 'unverified' | 'guessed' | 'missing' | 'verified'

export interface Lead {
  id: string
  company: string
  domain: string
  industry: string
  employees: number
  country: string
  contactName: string | null
  title: string | null
  email: string | null
  emailStatus: EmailStatus
  score: number | null
  stage: StageId | 'new' | 'qualified' | 'contacted' | 'replied' | 'meeting'
  source: string
  verifiedFields: string[]
  duplicateOf: string | null
  updatedAt: number
}

export interface Task {
  id: string
  runId: string
  leadId: string
  leadName: string
  stage: StageId
  agentId: AgentId
  status: TaskStatus
  startedAt: number
  endedAt: number | null
  output: string | null
  error: string | null
  attempt: number
}

export type EventType =
  | 'discovery'
  | 'research'
  | 'enrichment'
  | 'score'
  | 'contact'
  | 'draft'
  | 'outreach'
  | 'reply'
  | 'meeting'
  | 'approval'
  | 'failure'
  | 'system'

export interface ActivityEvent {
  id: string
  ts: number
  agentId: AgentId
  type: EventType
  status: TaskStatus
  message: string
  taskId: string | null
  leadId: string | null
}

export interface Approval {
  id: string
  kind: 'outreach' | 'campaign'
  agentId: AgentId
  leadId: string
  leadName: string
  subject: string
  body: string
  createdAt: number
  status: 'pending' | 'approved' | 'rejected'
}

export interface Campaign {
  id: string
  name: string
  industry: string
  geography: string
  companySize: string
  titles: string
  dailyLimit: number
  sent: number
  replies: number
  meetings: number
  status: 'draft' | 'active' | 'paused' | 'completed'
  sequence: { step: number; channel: string; delayDays: number; subject: string }[]
  createdAt: number
}

export interface Meeting {
  id: string
  leadId: string
  company: string
  contact: string
  when: string
  duration: number
  timezone: string
  status: 'proposed' | 'confirmed' | 'cancelled'
  owner: string
}

export interface Handoff {
  id: string
  from: AgentId
  to: AgentId
  startedAt: number
  label: string
}

export interface RunLogEntry {
  id: string
  stage: StageId
  agentId: AgentId
  status: TaskStatus
  at: number
  note: string
}

export interface WorkflowRun {
  id: string
  leadId: string
  leadName: string
  status: RunStatus
  stageIndex: number
  startedAt: number
  finishedAt: number | null
  history: RunLogEntry[]
}

export type Quality = 'high' | 'balanced' | 'performance'

export interface Settings {
  workspace: string
  demoMode: boolean
  autoRun: boolean
  reducedMotion: boolean
  quality: Quality
  requireApproval: boolean
  dailyLimit: number
  agentOverrides: Partial<Record<AgentId, { name: string; role: string }>>
}

export type PageId =
  | 'command'
  | 'agents'
  | 'leadgen'
  | 'prospects'
  | 'outreach'
  | 'workflows'
  | 'meetings'
  | 'analytics'
  | 'logs'
  | 'settings'
