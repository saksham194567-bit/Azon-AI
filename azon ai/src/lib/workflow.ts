import type { AgentId, AgentStatus, EventType, Lead, StageId } from './types'

export interface StageDef {
  id: StageId
  agentId: AgentId
  label: string
  status: AgentStatus
  eventType: EventType
  duration: number
  requiresApproval?: boolean
  task: (lead: Lead) => string
  output: (lead: Lead) => string
  event: (lead: Lead) => string
}

const contact = (lead: Lead) => lead.contactName ?? 'the buying committee'

export const PIPELINE: StageDef[] = [
  {
    id: 'discover',
    agentId: 'scout',
    label: 'Discover',
    status: 'working',
    eventType: 'discovery',
    duration: 3200,
    task: (lead) => `Scanning ${lead.industry} accounts in ${lead.country}`,
    output: (lead) => `Lead record opened for ${lead.company}`,
    event: (lead) => `Scout discovered ${lead.company} (${lead.country})`,
  },
  {
    id: 'research',
    agentId: 'researcher',
    label: 'Research',
    status: 'researching',
    eventType: 'research',
    duration: 4200,
    task: (lead) => `Building a company profile for ${lead.company}`,
    output: (lead) => `Company profile ready for ${lead.company}`,
    event: (lead) => `Researcher completed a company profile for ${lead.company}`,
  },
  {
    id: 'enrich',
    agentId: 'enricher',
    label: 'Enrich',
    status: 'working',
    eventType: 'enrichment',
    duration: 3000,
    task: (lead) => `Filling firmographic gaps for ${lead.company}`,
    output: (lead) => `Firmographics recorded for ${lead.company} (provenance stored)`,
    event: (lead) => `Enricher updated company data for ${lead.company}`,
  },
  {
    id: 'qualify',
    agentId: 'qualifier',
    label: 'Qualify',
    status: 'working',
    eventType: 'score',
    duration: 2600,
    task: (lead) => `Scoring ${lead.company} against ICP weights`,
    output: (lead) => `ICP score ${lead.score ?? 0}/100 with breakdown`,
    event: (lead) => `Qualifier assigned a score of ${lead.score ?? 0} to ${lead.company}`,
  },
  {
    id: 'contact',
    agentId: 'contact_finder',
    label: 'Contact',
    status: 'working',
    eventType: 'contact',
    duration: 3000,
    task: (lead) => `Mapping stakeholders at ${lead.company}`,
    output: () => 'Contact candidate recorded — availability marked unverified',
    event: (lead) => `Contact Finder found a stakeholder at ${lead.company} (unverified)`,
  },
  {
    id: 'personalize',
    agentId: 'personalizer',
    label: 'Personalize',
    status: 'working',
    eventType: 'draft',
    duration: 3600,
    task: (lead) => `Drafting a first-touch message for ${contact(lead)}`,
    output: (lead) => `Draft prepared for ${lead.company}`,
    event: (lead) => `Personalizer drafted an email for ${lead.company}`,
  },
  {
    id: 'outreach',
    agentId: 'outreach',
    label: 'Outreach',
    status: 'outreach',
    eventType: 'outreach',
    duration: 3000,
    requiresApproval: true,
    task: (lead) => `Preparing an authorised send for ${lead.company}`,
    output: (lead) => `Send queued through the demo adapter for ${lead.company}`,
    event: (lead) => `Outreach Agent prepared a campaign for ${lead.company}`,
  },
  {
    id: 'followup',
    agentId: 'follow_up',
    label: 'Follow-up',
    status: 'working',
    eventType: 'outreach',
    duration: 2600,
    task: (lead) => `Scheduling the next touch for ${lead.company}`,
    output: () => 'Follow-up scheduled in 3 days (stops on reply or opt-out)',
    event: (lead) => `Follow-Up Agent organised the next action for ${lead.company}`,
  },
  {
    id: 'reply',
    agentId: 'reply_analyzer',
    label: 'Reply',
    status: 'researching',
    eventType: 'reply',
    duration: 3000,
    task: (lead) => `Classifying the response from ${lead.company}`,
    output: () => 'Reply classified as interested',
    event: (lead) => `Reply Analyzer classified a reply from ${lead.company} as interested`,
  },
  {
    id: 'meeting',
    agentId: 'scheduler',
    label: 'Meeting',
    status: 'working',
    eventType: 'meeting',
    duration: 2800,
    task: (lead) => `Offering availability to ${contact(lead)}`,
    output: (lead) => `Meeting confirmed with ${lead.company}`,
    event: (lead) => `Meeting Scheduler confirmed a booking with ${lead.company}`,
  },
]

export const stageById = (id: StageId) => PIPELINE.find((s) => s.id === id)!

export const STAGE_LABEL: Record<StageId, string> = PIPELINE.reduce(
  (acc, stage) => ({ ...acc, [stage.id]: stage.label }),
  {} as Record<StageId, string>,
)
