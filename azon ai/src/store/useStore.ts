import { create } from 'zustand'
import { AGENT_SEED } from '../lib/agents'
import { PIPELINE } from '../lib/workflow'
import { SEED_APPROVALS, SEED_CAMPAIGNS, SEED_EVENTS, SEED_LEADS, SEED_MEETINGS, SEED_TASKS } from '../lib/seed'
import { uid } from '../lib/format'
import type {
  ActivityEvent,
  Agent,
  AgentId,
  AgentStatus,
  Approval,
  Campaign,
  EventType,
  Handoff,
  Lead,
  Meeting,
  PageId,
  RunLogEntry,
  Settings,
  Task,
  WorkflowRun,
} from '../lib/types'

let stageTimer: ReturnType<typeof setTimeout> | null = null
const settleTimers = new Set<ReturnType<typeof setTimeout>>()

const clearStageTimer = () => {
  if (stageTimer) clearTimeout(stageTimer)
  stageTimer = null
}

const later = (fn: () => void, ms: number) => {
  const t = setTimeout(() => {
    settleTimers.delete(t)
    fn()
  }, ms)
  settleTimers.add(t)
}

const DEFAULT_SETTINGS: Settings = {
  workspace: 'AZON Revenue Lab',
  demoMode: true,
  autoRun: true,
  reducedMotion: false,
  quality: 'balanced',
  requireApproval: true,
  dailyLimit: 40,
  agentOverrides: {},
}

const NEW_LEAD_POOL = [
  { company: 'Halden Systems', domain: 'haldensystems.example', industry: 'Industrial software', employees: 340, country: 'Sweden' },
  { company: 'Juniper Works', domain: 'juniperworks.example', industry: 'Design services', employees: 120, country: 'United Kingdom' },
  { company: 'Ostara Grid', domain: 'ostaragrid.example', industry: 'Energy infrastructure', employees: 780, country: 'Denmark' },
  { company: 'Nimbus Retail', domain: 'nimbusretail.example', industry: 'Retail', employees: 560, country: 'United States' },
  { company: 'Pactum Legal', domain: 'pactumlegal.example', industry: 'Legal services', employees: 95, country: 'Ireland' },
]

const scoreLead = (lead: Lead) => {
  const size = Math.min(24, Math.round(Math.log10(lead.employees + 10) * 8))
  const industryWeight = /software|automation|health|fintech|energy/i.test(lead.industry) ? 18 : 10
  const contactWeight = lead.contactName ? 12 : 0
  const emailWeight = lead.email ? 8 : 0
  return Math.min(96, 46 + size + industryWeight + contactWeight + emailWeight)
}

export interface AppState {
  page: PageId
  selectedAgent: AgentId | null
  inspectorTab: 'overview' | 'activity'
  agents: Agent[]
  leads: Lead[]
  tasks: Task[]
  events: ActivityEvent[]
  approvals: Approval[]
  campaigns: Campaign[]
  meetings: Meeting[]
  run: WorkflowRun | null
  activeTaskId: string | null
  handoff: Handoff | null
  settings: Settings
  pausedAll: boolean
  autoLoop: boolean
  initialized: boolean
  toast: { id: string; message: string; tone: 'info' | 'success' | 'warn' | 'error' } | null

  setPage: (page: PageId) => void
  selectAgent: (id: AgentId | null) => void
  setInspectorTab: (tab: 'overview' | 'activity') => void
  updateSettings: (patch: Partial<Settings>) => void
  renameAgent: (id: AgentId, name: string, role: string) => void
  showToast: (message: string, tone?: 'info' | 'success' | 'warn' | 'error') => void
  dismissToast: () => void
  init: () => void
  startWorkflow: (leadId?: string) => void
  stopWorkflow: () => void
  pauseAll: () => void
  resumeAll: () => void
  approve: (approvalId: string, decision: 'approved' | 'rejected') => void
  retryTask: (taskId: string) => void
  toggleAgentPause: (id: AgentId) => void
  addLead: (lead: Partial<Lead> & { company: string }) => Lead
  importLeads: (leads: Lead[]) => number
  createCampaign: (input: Partial<Campaign> & { name: string }) => Campaign
  setCampaignStatus: (id: string, status: Campaign['status']) => void
  confirmMeeting: (id: string) => void
  _beginStage: () => void
  _finishStage: (taskId: string) => void
  _finishRun: (note: string) => void
  _emit: (e: {
    agentId: AgentId
    type: EventType
    status: Task['status']
    message: string
    leadId: string | null
    taskId: string | null
  }) => void
}

export const useStore = create<AppState>((set, get) => ({
  page: 'command',
  selectedAgent: null,
  inspectorTab: 'overview',
  agents: AGENT_SEED.map((a) => ({ ...a })),
  leads: SEED_LEADS,
  tasks: SEED_TASKS,
  events: SEED_EVENTS,
  approvals: SEED_APPROVALS,
  campaigns: SEED_CAMPAIGNS,
  meetings: SEED_MEETINGS,
  run: null,
  activeTaskId: null,
  handoff: null,
  settings: DEFAULT_SETTINGS,
  pausedAll: false,
  autoLoop: true,
  initialized: false,
  toast: null,

  setPage: (page) => set({ page }),
  selectAgent: (id) => set({ selectedAgent: id, inspectorTab: 'overview' }),
  setInspectorTab: (tab) => set({ inspectorTab: tab }),
  updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
  renameAgent: (id, name, role) =>
    set((s) => ({
      agents: s.agents.map((a) => (a.id === id ? { ...a, name: name || a.name, role: role || a.role } : a)),
      settings: { ...s.settings, agentOverrides: { ...s.settings.agentOverrides, [id]: { name, role } } },
    })),
  showToast: (message, tone = 'info') => set({ toast: { id: uid('toast'), message, tone } }),
  dismissToast: () => set({ toast: null }),

  _emit: (e) =>
    set((s) => ({
      events: [{ id: uid('ev'), ts: Date.now(), ...e }, ...s.events].slice(0, 400),
    })),

  init: () => {
    if (get().initialized) return
    set({ initialized: true })
    if (get().settings.demoMode && get().settings.autoRun) {
      later(() => {
        if (!get().run && get().autoLoop) get().startWorkflow()
      }, 1600)
    }
  },

  startWorkflow: (leadId) => {
    const state = get()
    if (state.run && ['running', 'paused', 'awaiting_approval'].includes(state.run.status)) return
    const existing = leadId
      ? state.leads.find((l) => l.id === leadId)
      : state.leads.find((l) => l.stage === 'new' && !l.duplicateOf)
    const poolIndex = state.leads.filter((l) => l.stage === 'new' && !l.duplicateOf).length % NEW_LEAD_POOL.length
    const chosen =
      existing ??
      get().addLead({
        ...NEW_LEAD_POOL[poolIndex],
        source: 'Demo simulation',
      })
    const run: WorkflowRun = {
      id: uid('run'),
      leadId: chosen.id,
      leadName: chosen.company,
      status: 'running',
      stageIndex: 0,
      startedAt: Date.now(),
      finishedAt: null,
      history: [],
    }
    set((s) => ({
      run,
      pausedAll: false,
      autoLoop: true,
      agents: s.agents.map((a) =>
        a.id === 'director'
          ? { ...a, status: 'working' as AgentStatus, currentTask: `Opening run for ${chosen.company}`, lastActive: Date.now() }
          : a,
      ),
    }))
    get()._emit({
      agentId: 'director',
      type: 'system',
      status: 'running',
      message: `AZON Director opened a run for ${chosen.company}`,
      leadId: chosen.id,
      taskId: null,
    })
    later(() => get()._beginStage(), 650)
  },

  stopWorkflow: () => {
    clearStageTimer()
    settleTimers.forEach((t) => clearTimeout(t))
    settleTimers.clear()
    const { run } = get()
    set((s) => ({
      run: run ? { ...run, status: 'idle', finishedAt: Date.now() } : null,
      autoLoop: false,
      activeTaskId: null,
      handoff: null,
      agents: s.agents.map((a) =>
        ['working', 'researching', 'delegating', 'outreach'].includes(a.status)
          ? { ...a, status: 'idle' as AgentStatus, currentTask: null, currentStage: null, paused: false }
          : a,
      ),
      tasks: s.tasks.map((t) =>
        t.status === 'running' || t.status === 'queued' ? { ...t, status: 'stopped' as const, endedAt: Date.now() } : t,
      ),
    }))
    get()._emit({
      agentId: 'director',
      type: 'system',
      status: 'stopped',
      message: 'Workflow stopped by operator',
      leadId: null,
      taskId: null,
    })
    get().showToast('Workflow stopped. Running tasks were halted.', 'warn')
  },

  pauseAll: () => {
    clearStageTimer()
    set((s) => ({
      pausedAll: true,
      run: s.run && s.run.status === 'running' ? { ...s.run, status: 'paused' } : s.run,
      agents: s.agents.map((a) =>
        ['working', 'researching', 'delegating', 'outreach'].includes(a.status) ? { ...a, paused: true } : a,
      ),
    }))
    get()._emit({
      agentId: 'director',
      type: 'system',
      status: 'stopped',
      message: 'All agents paused by operator',
      leadId: null,
      taskId: null,
    })
    get().showToast('All agents paused.', 'warn')
  },

  resumeAll: () => {
    const { run, activeTaskId } = get()
    set((s) => ({
      pausedAll: false,
      autoLoop: true,
      run: run && run.status === 'paused' ? { ...run, status: 'running' } : run,
      agents: s.agents.map((a) => ({ ...a, paused: false })),
    }))
    if (run && run.status === 'paused') {
      if (activeTaskId) {
        const task = get().tasks.find((t) => t.id === activeTaskId)
        const stage = task ? PIPELINE.find((p) => p.id === task.stage) : null
        stageTimer = setTimeout(() => get()._finishStage(activeTaskId), stage ? Math.round(stage.duration * 0.35) : 1200)
      } else {
        later(() => get()._beginStage(), 400)
      }
    } else if (!run && get().settings.demoMode) {
      later(() => get().startWorkflow(), 600)
    }
    get()._emit({
      agentId: 'director',
      type: 'system',
      status: 'running',
      message: 'All agents resumed by operator',
      leadId: null,
      taskId: null,
    })
    get().showToast('Agents resumed.', 'success')
  },

  toggleAgentPause: (id) => {
    const agent = get().agents.find((a) => a.id === id)
    if (!agent) return
    const pausing = !agent.paused
    set((s) => ({ agents: s.agents.map((a) => (a.id === id ? { ...a, paused: pausing } : a)) }))
    get()._emit({
      agentId: id,
      type: 'system',
      status: pausing ? 'stopped' : 'running',
      message: `${agent.name} ${pausing ? 'paused' : 'resumed'} by operator`,
      leadId: null,
      taskId: null,
    })
    get().showToast(`${agent.name} ${pausing ? 'paused' : 'resumed'}.`, pausing ? 'warn' : 'success')
  },

  approve: (approvalId, decision) => {
    const approval = get().approvals.find((a) => a.id === approvalId)
    if (!approval || approval.status !== 'pending') return
    set((s) => ({
      approvals: s.approvals.map((a) => (a.id === approvalId ? { ...a, status: decision } : a)),
      agents: s.agents.map((a) =>
        a.id === approval.agentId ? { ...a, status: decision === 'approved' ? ('working' as AgentStatus) : ('idle' as AgentStatus), currentTask: null } : a,
      ),
    }))
    get()._emit({
      agentId: approval.agentId,
      type: 'approval',
      status: decision === 'approved' ? 'completed' : 'stopped',
      message:
        decision === 'approved'
          ? `Human approved the outreach for ${approval.leadName}`
          : `Human rejected the outreach for ${approval.leadName}`,
      leadId: approval.leadId,
      taskId: null,
    })
    const { run } = get()
    if (decision === 'rejected') {
      set((s) => ({
        run: run ? { ...run, status: 'idle', finishedAt: Date.now() } : null,
        agents: s.agents.map((a) => ({ ...a, status: a.status === 'waiting_approval' ? ('idle' as AgentStatus) : a.status, currentTask: null })),
      }))
      get().showToast('Outreach rejected. Run closed without sending.', 'warn')
      later(() => {
        if (get().autoLoop && get().settings.demoMode) get().startWorkflow()
      }, 3200)
      return
    }
    if (run && run.status === 'awaiting_approval') {
      set({ run: { ...run, status: 'running', stageIndex: run.stageIndex + 1 } })
      later(() => get()._beginStage(), 700)
    }
    get().showToast('Outreach approved. Sequence continues.', 'success')
  },

  retryTask: (taskId) => {
    const task = get().tasks.find((t) => t.id === taskId)
    if (!task) return
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, status: 'running' as const, startedAt: Date.now(), endedAt: null, error: null, attempt: t.attempt + 1 }
          : t,
      ),
      agents: s.agents.map((a) =>
        a.id === task.agentId
          ? { ...a, status: 'working' as AgentStatus, currentTask: `Retrying ${task.stage}`, failed: Math.max(0, a.failed - 1) }
          : a,
      ),
    }))
    get()._emit({
      agentId: task.agentId,
      type: 'system',
      status: 'running',
      message: `Retry requested for ${task.stage} — ${task.leadName}`,
      leadId: task.leadId,
      taskId,
    })
    later(() => {
      set((s) => ({
        tasks: s.tasks.map((t) =>
          t.id === taskId ? { ...t, status: 'completed' as const, endedAt: Date.now(), output: 'Retry succeeded' } : t,
        ),
        agents: s.agents.map((a) =>
          a.id === task.agentId ? { ...a, status: 'completed' as AgentStatus, currentTask: null, completed: a.completed + 1 } : a,
        ),
      }))
      get()._emit({
        agentId: task.agentId,
        type: 'system',
        status: 'completed',
        message: `${task.stage} retry succeeded for ${task.leadName}`,
        leadId: task.leadId,
        taskId,
      })
      later(() => {
        set((s) => ({
          agents: s.agents.map((a) => (a.id === task.agentId && a.status === 'completed' ? { ...a, status: 'idle' as AgentStatus } : a)),
        }))
      }, 1600)
    }, 2600)
    get().showToast('Retry started.', 'info')
  },

  addLead: (input) => {
    const lead: Lead = {
      id: uid('lead'),
      company: input.company,
      domain: input.domain ?? '',
      industry: input.industry ?? 'Unclassified',
      employees: input.employees ?? 0,
      country: input.country ?? 'Unknown',
      contactName: input.contactName ?? null,
      title: input.title ?? null,
      email: input.email ?? null,
      emailStatus: input.emailStatus ?? (input.email ? 'unverified' : 'missing'),
      score: input.score ?? null,
      stage: input.stage ?? 'new',
      source: input.source ?? 'Manual entry',
      verifiedFields: input.verifiedFields ?? ['company'],
      duplicateOf: input.duplicateOf ?? null,
      updatedAt: Date.now(),
    }
    set((s) => ({ leads: [lead, ...s.leads] }))
    return lead
  },

  importLeads: (leads) => {
    const current = get().leads
    const fresh = leads.map((l) => {
      const dupe = current.find(
        (e) => e.company.toLowerCase() === l.company.toLowerCase() || (l.domain && e.domain.toLowerCase() === l.domain.toLowerCase()),
      )
      return dupe ? { ...l, duplicateOf: dupe.id } : l
    })
    set((s) => ({ leads: [...fresh, ...s.leads] }))
    get()._emit({
      agentId: 'scout',
      type: 'discovery',
      status: 'completed',
      message: `CSV import added ${fresh.length} lead${fresh.length === 1 ? '' : 's'} (${fresh.filter((f) => f.duplicateOf).length} flagged as duplicates)`,
      leadId: null,
      taskId: null,
    })
    return fresh.length
  },

  createCampaign: (input) => {
    const campaign: Campaign = {
      id: uid('camp'),
      name: input.name,
      industry: input.industry ?? 'All industries',
      geography: input.geography ?? 'Global',
      companySize: input.companySize ?? 'Any',
      titles: input.titles ?? '',
      dailyLimit: input.dailyLimit ?? get().settings.dailyLimit,
      sent: 0,
      replies: 0,
      meetings: 0,
      status: 'draft',
      sequence: input.sequence ?? [
        { step: 1, channel: 'Email', delayDays: 0, subject: 'First touch' },
        { step: 2, channel: 'Email', delayDays: 3, subject: 'Follow-up' },
      ],
      createdAt: Date.now(),
    }
    set((s) => ({ campaigns: [campaign, ...s.campaigns] }))
    get()._emit({
      agentId: 'outreach',
      type: 'outreach',
      status: 'queued',
      message: `Outreach Agent created campaign “${campaign.name}” (draft, nothing sent)`,
      leadId: null,
      taskId: null,
    })
    return campaign
  },

  setCampaignStatus: (id, status) => {
    set((s) => ({ campaigns: s.campaigns.map((c) => (c.id === id ? { ...c, status } : c)) }))
    get().showToast(`Campaign ${status}.`, status === 'active' ? 'success' : 'info')
  },

  confirmMeeting: (id) => {
    set((s) => ({ meetings: s.meetings.map((m) => (m.id === id ? { ...m, status: 'confirmed' } : m)) }))
    get()._emit({
      agentId: 'scheduler',
      type: 'meeting',
      status: 'completed',
      message: 'Meeting Scheduler recorded a confirmed booking',
      leadId: null,
      taskId: null,
    })
    get().showToast('Meeting confirmed.', 'success')
  },

  _beginStage: () => {
    const { run, leads, agents } = get()
    if (!run) return
    const stage = PIPELINE[run.stageIndex]
    const lead = leads.find((l) => l.id === run.leadId)
    if (!stage || !lead) {
      get()._finishRun('Run closed — lead record missing')
      return
    }
    const taskId = uid('task')
    const task: Task = {
      id: taskId,
      runId: run.id,
      leadId: lead.id,
      leadName: lead.company,
      stage: stage.id,
      agentId: stage.agentId,
      status: 'running',
      startedAt: Date.now(),
      endedAt: null,
      output: null,
      error: null,
      attempt: 1,
    }
    const previous = run.stageIndex > 0 ? PIPELINE[run.stageIndex - 1].agentId : 'director'
    const entry: RunLogEntry = {
      id: uid('log'),
      stage: stage.id,
      agentId: stage.agentId,
      status: 'running',
      at: Date.now(),
      note: stage.task(lead),
    }
    const targetName = agents.find((x) => x.id === stage.agentId)?.name ?? stage.agentId
    set((s) => ({
      tasks: [task, ...s.tasks].slice(0, 250),
      activeTaskId: taskId,
      handoff: { id: uid('handoff'), from: previous, to: stage.agentId, startedAt: Date.now(), label: stage.label },
      run: { ...run, status: 'running', history: [...run.history, entry].slice(-40) },
      agents: s.agents.map((a) => {
        if (a.id === stage.agentId) {
          return {
            ...a,
            status: stage.status,
            currentTask: stage.task(lead),
            currentStage: stage.id,
            lastActive: Date.now(),
            paused: false,
          }
        }
        if (a.id === 'director') {
          return {
            ...a,
            status: 'delegating' as AgentStatus,
            currentTask: `Delegating ${stage.label.toLowerCase()} to ${targetName}`,
            lastActive: Date.now(),
          }
        }
        return a
      }),
    }))
    get()._emit({
      agentId: stage.agentId,
      type: stage.eventType,
      status: 'running',
      message: stage.task(lead),
      leadId: lead.id,
      taskId,
    })
    clearStageTimer()
    stageTimer = setTimeout(() => get()._finishStage(taskId), stage.duration)
    later(() => {
      set((s) => ({
        agents: s.agents.map((a) => (a.id === 'director' && a.status === 'delegating' ? { ...a, status: 'working' as AgentStatus } : a)),
      }))
    }, 1500)
  },

  _finishStage: (taskId) => {
    const { run, leads, tasks, settings } = get()
    if (!run) return
    const stage = PIPELINE[run.stageIndex]
    const task = tasks.find((t) => t.id === taskId)
    const lead = leads.find((l) => l.id === run.leadId)
    if (!stage || !lead || !task) return

    const leadPatch: Partial<Lead> = { updatedAt: Date.now() }
    if (stage.id === 'discover') leadPatch.stage = 'new'
    if (stage.id === 'research') leadPatch.verifiedFields = Array.from(new Set([...lead.verifiedFields, 'profile']))
    if (stage.id === 'enrich') leadPatch.verifiedFields = Array.from(new Set([...lead.verifiedFields, 'firmographics']))
    if (stage.id === 'qualify') leadPatch.score = lead.score ?? scoreLead(lead)
    if (stage.id === 'contact') {
      if (!lead.contactName) leadPatch.contactName = 'Contact record pending review'
      leadPatch.emailStatus = lead.emailStatus === 'missing' ? 'missing' : 'unverified'
    }
    if (stage.id === 'personalize') leadPatch.stage = 'qualified'
    if (stage.id === 'outreach') leadPatch.stage = 'contacted'
    if (stage.id === 'reply') leadPatch.stage = 'replied'
    if (stage.id === 'meeting') leadPatch.stage = 'meeting'

    const merged = { ...lead, ...leadPatch } as Lead
    const output = stage.output(merged)

    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status: 'completed' as const, endedAt: Date.now(), output } : t)),
      leads: s.leads.map((l) => (l.id === lead.id ? { ...l, ...leadPatch } : l)),
      agents: s.agents.map((a) =>
        a.id === stage.agentId
          ? {
              ...a,
              status: 'completed' as AgentStatus,
              completed: a.completed + 1,
              currentTask: null,
              currentStage: stage.id,
              lastActive: Date.now(),
            }
          : a,
      ),
      run: {
        ...run,
        history: [
          ...run.history,
          { id: uid('log'), stage: stage.id, agentId: stage.agentId, status: 'completed' as const, at: Date.now(), note: output },
        ].slice(-40),
      },
      activeTaskId: null,
    }))

    get()._emit({
      agentId: stage.agentId,
      type: stage.eventType,
      status: 'completed',
      message: stage.event(lead),
      leadId: lead.id,
      taskId,
    })

    if (stage.id === 'outreach') {
      set((s) => ({
        campaigns: s.campaigns.map((c, i) => (i === 0 && c.status === 'active' ? { ...c, sent: c.sent + 1 } : c)),
      }))
    }
    if (stage.id === 'reply') {
      set((s) => ({
        campaigns: s.campaigns.map((c, i) => (i === 0 && c.status === 'active' ? { ...c, replies: c.replies + 1 } : c)),
      }))
    }
    if (stage.id === 'meeting') {
      set((s) => ({
        meetings: [
          {
            id: uid('meet'),
            leadId: lead.id,
            company: lead.company,
            contact: merged.contactName ?? 'Unassigned',
            when: 'Proposed — next available slot',
            duration: 30,
            timezone: 'UTC',
            status: 'proposed' as const,
            owner: 'Meeting Scheduler',
          },
          ...s.meetings,
        ],
      }))
    }

    later(() => {
      set((s) => ({
        agents: s.agents.map((a) => (a.id === stage.agentId && a.status === 'completed' ? { ...a, status: 'idle' as AgentStatus } : a)),
      }))
    }, 2200)

    if (stage.requiresApproval && settings.requireApproval) {
      const approval: Approval = {
        id: uid('approval'),
        kind: 'outreach',
        agentId: stage.agentId,
        leadId: lead.id,
        leadName: lead.company,
        subject: `First touch — ${lead.company}`,
        body: `Hi ${merged.contactName ?? 'there'},\n\n${output}.\n\nThis draft was generated in demonstration mode and has not been sent. Approve to simulate the send through the demo adapter.\n\n— AZON AI`,
        createdAt: Date.now(),
        status: 'pending',
      }
      set((s) => ({
        approvals: [approval, ...s.approvals],
        run: s.run ? { ...s.run, status: 'awaiting_approval' } : s.run,
        agents: s.agents.map((a) =>
          a.id === stage.agentId ? { ...a, status: 'waiting_approval' as AgentStatus, currentTask: 'Awaiting human approval before send' } : a,
        ),
      }))
      get()._emit({
        agentId: stage.agentId,
        type: 'approval',
        status: 'awaiting_approval',
        message: `Outreach for ${lead.company} is waiting for human approval`,
        leadId: lead.id,
        taskId,
      })
      get().showToast('Outreach paused for approval.', 'warn')
      return
    }

    if (run.stageIndex + 1 >= PIPELINE.length) {
      get()._finishRun(`Run completed for ${lead.company}`)
    } else {
      const next = get().run
      if (next) set({ run: { ...next, stageIndex: run.stageIndex + 1 } })
      later(() => get()._beginStage(), 750)
    }
  },

  _finishRun: (note) => {
    const { run } = get()
    set((s) => ({
      run: run ? { ...run, status: 'completed', finishedAt: Date.now() } : null,
      handoff: null,
      activeTaskId: null,
      agents: s.agents.map((a) =>
        a.id === 'director'
          ? {
              ...a,
              status: 'completed' as AgentStatus,
              currentTask: null,
              completed: a.completed + 1,
              lastActive: Date.now(),
            }
          : a,
      ),
    }))
    get()._emit({
      agentId: 'director',
      type: 'system',
      status: 'completed',
      message: note,
      leadId: run?.leadId ?? null,
      taskId: null,
    })
    later(() => {
      set((s) => ({
        agents: s.agents.map((a) => (a.id === 'director' && a.status === 'completed' ? { ...a, status: 'idle' as AgentStatus } : a)),
      }))
      if (get().autoLoop && get().settings.demoMode && !get().pausedAll) {
        get().startWorkflow()
      }
    }, 3400)
  },
}))
