import type { Agent, Approval, Campaign, Lead, Meeting } from './types'

export interface Metrics {
  activeAgents: number
  totalAgents: number
  leads: number
  qualified: number
  enriched: number
  emailsSent: number
  replies: number
  meetings: number
  approvals: number
}

export function computeMetrics(s: {
  agents: Agent[]
  leads: Lead[]
  campaigns: Campaign[]
  meetings: Meeting[]
  approvals: Approval[]
}): Metrics {
  const unique = s.leads.filter((l) => !l.duplicateOf)
  return {
    activeAgents: s.agents.filter((a) =>
      ['working', 'researching', 'delegating', 'outreach', 'waiting_approval'].includes(a.status),
    ).length,
    totalAgents: s.agents.length,
    leads: unique.length,
    qualified: unique.filter((l) => (l.score ?? 0) >= 70).length,
    enriched: unique.filter((l) => l.verifiedFields.length > 1).length,
    emailsSent: s.campaigns.reduce((n, c) => n + c.sent, 0),
    replies: s.campaigns.reduce((n, c) => n + c.replies, 0),
    meetings: s.meetings.filter((m) => m.status === 'confirmed').length,
    approvals: s.approvals.filter((a) => a.status === 'pending').length,
  }
}
