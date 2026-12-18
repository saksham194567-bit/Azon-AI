import {
  Activity,
  Bot,
  CalendarClock,
  ChartNoAxesColumn,
  LayoutDashboard,
  Mail,
  Radar,
  Settings,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import type { PageId } from './types'

export const PAGE_META: Record<PageId, { title: string; subtitle: string; group: string }> = {
  command: { title: 'Command Center', subtitle: 'Live workforce, pipeline and revenue signals', group: 'Workspace' },
  agents: { title: 'AI Agents', subtitle: 'Eleven specialists, their roles and current state', group: 'Workspace' },
  leadgen: { title: 'Lead Generation', subtitle: 'Campaigns, ICP rules and discovery controls', group: 'Workspace' },
  prospects: { title: 'Prospects', subtitle: 'Searchable lead database with field provenance', group: 'Workspace' },
  outreach: { title: 'Outreach Campaigns', subtitle: 'Drafts, approvals, limits and reply handling', group: 'Operations' },
  workflows: { title: 'Workflows', subtitle: 'Event-driven pipeline with retry controls', group: 'Operations' },
  meetings: { title: 'Meetings', subtitle: 'Availability, proposals and confirmed bookings', group: 'Operations' },
  analytics: { title: 'Analytics', subtitle: 'Funnel, throughput and agent performance', group: 'Operations' },
  logs: { title: 'Activity Logs', subtitle: 'Every event emitted by the workforce', group: 'Operations' },
  settings: { title: 'Settings', subtitle: 'Workspace, agent identity and integrations', group: 'System' },
}

export const NAV_GROUPS: { label: string; items: { id: PageId; label: string; icon: LucideIcon }[] }[] = [
  {
    label: 'Workspace',
    items: [
      { id: 'command', label: 'Command Center', icon: LayoutDashboard },
      { id: 'agents', label: 'AI Agents', icon: Bot },
      { id: 'leadgen', label: 'Lead Generation', icon: Radar },
      { id: 'prospects', label: 'Prospects', icon: Users },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'outreach', label: 'Outreach Campaigns', icon: Mail },
      { id: 'workflows', label: 'Workflows', icon: Workflow },
      { id: 'meetings', label: 'Meetings', icon: CalendarClock },
      { id: 'analytics', label: 'Analytics', icon: ChartNoAxesColumn },
      { id: 'logs', label: 'Activity Logs', icon: Activity },
    ],
  },
]

export const SETTINGS_ITEM = { id: 'settings' as PageId, label: 'Settings', icon: Settings }
