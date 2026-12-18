import type { EventType, TaskStatus } from './types'

export const EVENT_META: Record<EventType, { label: string; color: string }> = {
  discovery: { label: 'Discovery', color: '#7FB3F5' },
  research: { label: 'Research', color: '#9B8AF0' },
  enrichment: { label: 'Enrichment', color: '#6FC6D8' },
  score: { label: 'Score', color: '#B08BF0' },
  contact: { label: 'Contact', color: '#7E9DF0' },
  draft: { label: 'Draft', color: '#E7A97A' },
  outreach: { label: 'Outreach', color: '#F0B25C' },
  reply: { label: 'Reply', color: '#8FD6C0' },
  meeting: { label: 'Meeting', color: '#A8D9B8' },
  approval: { label: 'Approval', color: '#E8B25C' },
  failure: { label: 'Failure', color: '#F0716B' },
  system: { label: 'System', color: '#8A97AD' },
}

export const TASK_STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  queued: { label: 'Queued', color: '#8A97AD' },
  running: { label: 'Running', color: '#4C8DFF' },
  completed: { label: 'Completed', color: '#48C79A' },
  failed: { label: 'Failed', color: '#F0716B' },
  awaiting_approval: { label: 'Awaiting approval', color: '#E8B25C' },
  stopped: { label: 'Stopped', color: '#8A97AD' },
}
