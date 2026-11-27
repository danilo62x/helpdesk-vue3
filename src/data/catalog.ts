import type { Category, Macro, Team, TicketPriority, TicketStatus, TicketChannel } from './types'

/** Teams / queues. Color is used for accents/pills. */
export const TEAMS: Team[] = [
  { id: 'n1', nameKey: 'n1', color: '#465fff' },
  { id: 'n2', nameKey: 'n2', color: '#0ba5ec' },
  { id: 'billing', nameKey: 'billing', color: '#f79009' },
  { id: 'success', nameKey: 'success', color: '#12b76a' },
]

export function getTeam(id: string): Team {
  return TEAMS.find((t) => t.id === id) ?? TEAMS[0]
}

/** Ticket categories. */
export const CATEGORIES: Category[] = [
  { id: 'account', nameKey: 'account', icon: 'user' },
  { id: 'billing', nameKey: 'billing', icon: 'credit-card' },
  { id: 'technical', nameKey: 'technical', icon: 'settings' },
  { id: 'bug', nameKey: 'bug', icon: 'zap' },
  { id: 'feature', nameKey: 'feature', icon: 'star' },
  { id: 'integration', nameKey: 'integration', icon: 'link' },
  { id: 'getting-started', nameKey: 'gettingStarted', icon: 'rocket' },
  { id: 'security', nameKey: 'security', icon: 'shield' },
]

export function getCategory(id: string): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]
}

/** Ordered status flow used in selects and the queue filter. */
export const STATUSES: TicketStatus[] = ['open', 'pending', 'waiting', 'resolved', 'closed']
export const PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'urgent']
export const CHANNELS: TicketChannel[] = ['email', 'chat', 'portal']

/** Badge color per status. */
export const STATUS_COLOR: Record<TicketStatus, 'brand' | 'success' | 'warning' | 'error' | 'gray'> = {
  open: 'brand',
  pending: 'warning',
  waiting: 'error',
  resolved: 'success',
  closed: 'gray',
}

/** Badge color per priority. */
export const PRIORITY_COLOR: Record<TicketPriority, 'gray' | 'brand' | 'warning' | 'error'> = {
  low: 'gray',
  medium: 'brand',
  high: 'warning',
  urgent: 'error',
}

/** SLA targets in hours: [firstResponse, resolution] keyed by priority. */
export const SLA_TARGETS: Record<TicketPriority, { response: number; resolution: number }> = {
  urgent: { response: 1, resolution: 4 },
  high: { response: 2, resolution: 8 },
  medium: { response: 4, resolution: 24 },
  low: { response: 8, resolution: 48 },
}

export const CHANNEL_ICON: Record<TicketChannel, string> = {
  email: 'mail',
  chat: 'message-circle',
  portal: 'globe',
}

/** Statuses that count as "open / active" for metrics. */
export const ACTIVE_STATUSES: TicketStatus[] = ['open', 'pending', 'waiting']

/** Canned responses available in the reply box. */
export const MACROS: Macro[] = [
  { id: 'greeting', titleKey: 'greeting', bodyKey: 'greeting' },
  { id: 'investigating', titleKey: 'investigating', bodyKey: 'investigating' },
  { id: 'moreInfo', titleKey: 'moreInfo', bodyKey: 'moreInfo' },
  { id: 'resolved', titleKey: 'resolved', bodyKey: 'resolved' },
  { id: 'closing', titleKey: 'closing', bodyKey: 'closing' },
]
