import type { Article, Ticket, TicketChannel, TicketPriority, TicketStatus } from './types'
import { ACTIVE_STATUSES, CATEGORIES, CHANNELS } from './catalog'
import { getRequester } from './mock'

// ---- Tickets: search / filter / paginate --------------------------------

export interface TicketFilters {
  query?: string
  status?: TicketStatus | ''
  priority?: TicketPriority | ''
  teamId?: string
  agentId?: number | null
  channel?: TicketChannel | ''
}

export function searchTickets(list: Ticket[], query: string): Ticket[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter((tk) => {
    const req = getRequester(tk.requesterId)
    return (
      tk.subject.toLowerCase().includes(q) ||
      tk.ref.toLowerCase().includes(q) ||
      tk.description.toLowerCase().includes(q) ||
      req.name.toLowerCase().includes(q) ||
      req.email.toLowerCase().includes(q) ||
      tk.tags.some((t) => t.toLowerCase().includes(q))
    )
  })
}

export function filterTickets(list: Ticket[], f: TicketFilters): Ticket[] {
  let out = list
  if (f.query) out = searchTickets(out, f.query)
  if (f.status) out = out.filter((t) => t.status === f.status)
  if (f.priority) out = out.filter((t) => t.priority === f.priority)
  if (f.teamId) out = out.filter((t) => t.teamId === f.teamId)
  if (f.agentId != null) out = out.filter((t) => t.agentId === f.agentId)
  if (f.channel) out = out.filter((t) => t.channel === f.channel)
  return out
}

export interface Page<T> {
  rows: T[]
  total: number
  page: number
  pageCount: number
}

/** Slice a list into a 1-based page. */
export function paginate<T>(list: T[], page: number, pageSize: number): Page<T> {
  const total = list.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const start = (safePage - 1) * pageSize
  return { rows: list.slice(start, start + pageSize), total, page: safePage, pageCount }
}

// ---- SLA computation ----------------------------------------------------

export type SlaState = 'on-time' | 'due-soon' | 'breached' | 'met'

export interface SlaInfo {
  /** the relevant SLA state for the badge */
  state: SlaState
  /** hours until due (negative = overdue) for the active deadline */
  hoursLeft: number
  /** which deadline is being tracked */
  target: 'response' | 'resolution'
  dueAt: string
}

/**
 * Compute SLA status for a ticket against `now`.
 * - While the first response is pending we track `firstResponseDue`.
 * - Otherwise we track `resolutionDue`.
 * - Resolved/closed tickets are considered "met".
 */
export function computeSla(t: Ticket, now = Date.now()): SlaInfo {
  const resolved = t.status === 'resolved' || t.status === 'closed'
  const tracking: 'response' | 'resolution' = t.firstResponded ? 'resolution' : 'response'
  const dueAt = tracking === 'response' ? t.firstResponseDue : t.resolutionDue
  const hoursLeft = (new Date(dueAt).getTime() - now) / 3600_000

  if (resolved) return { state: 'met', hoursLeft, target: tracking, dueAt }
  if (hoursLeft < 0) return { state: 'breached', hoursLeft, target: tracking, dueAt }
  if (hoursLeft <= 2) return { state: 'due-soon', hoursLeft, target: tracking, dueAt }
  return { state: 'on-time', hoursLeft, target: tracking, dueAt }
}

export function isToday(iso: string, now = new Date()): boolean {
  const d = new Date(iso)
  return d.toDateString() === now.toDateString()
}

// ---- Dashboard metrics --------------------------------------------------

export interface HelpdeskMetrics {
  open: number
  resolvedToday: number
  /** % of non-breached active tickets + met resolved ones */
  slaCompliance: number
  /** average CSAT score 0-5 */
  csat: number
  /** average first-response time in hours (derived from SLA targets, mock) */
  avgResponseHours: number
  /** average resolution time in hours (mock) */
  avgResolutionHours: number
  /** count of breached active tickets */
  breached: number
  unassigned: number
}

export function computeMetrics(tickets: Ticket[], now = Date.now()): HelpdeskMetrics {
  const active = tickets.filter((t) => ACTIVE_STATUSES.includes(t.status))
  const resolvedToday = tickets.filter(
    (t) => (t.status === 'resolved' || t.status === 'closed') && isToday(t.updatedAt)
  ).length

  const breached = active.filter((t) => computeSla(t, now).state === 'breached').length
  const slaTracked = tickets.filter((t) => t.status !== 'closed')
  const slaOk = slaTracked.filter((t) => computeSla(t, now).state !== 'breached').length
  const slaCompliance = slaTracked.length === 0 ? 100 : Math.round((slaOk / slaTracked.length) * 100)

  const rated = tickets.filter((t) => t.satisfaction != null)
  const csat =
    rated.length === 0 ? 0 : Math.round((rated.reduce((s, t) => s + (t.satisfaction ?? 0), 0) / rated.length) * 10) / 10

  return {
    open: active.length,
    resolvedToday,
    slaCompliance,
    csat,
    avgResponseHours: 1.4,
    avgResolutionHours: 6.8,
    breached,
    unassigned: tickets.filter((t) => t.agentId == null && ACTIVE_STATUSES.includes(t.status)).length,
  }
}

/** Volume of tickets by channel (for the donut chart). */
export function volumeByChannel(tickets: Ticket[]): { channel: TicketChannel; count: number }[] {
  return CHANNELS.map((channel) => ({
    channel,
    count: tickets.filter((t) => t.channel === channel).length,
  }))
}

/** Volume of tickets by category (for the bar chart). */
export function volumeByCategory(tickets: Ticket[]): { categoryId: string; nameKey: string; count: number }[] {
  return CATEGORIES.map((c) => ({
    categoryId: c.id,
    nameKey: c.nameKey,
    count: tickets.filter((t) => t.categoryId === c.id).length,
  })).filter((x) => x.count > 0)
}

/** Open ticket load per agent (for the dashboard list). */
export function agentLoad(tickets: Ticket[]): { agentId: number; open: number }[] {
  const map = new Map<number, number>()
  for (const t of tickets) {
    if (t.agentId == null) continue
    if (!ACTIVE_STATUSES.includes(t.status)) continue
    map.set(t.agentId, (map.get(t.agentId) ?? 0) + 1)
  }
  return Array.from(map.entries())
    .map(([agentId, open]) => ({ agentId, open }))
    .sort((a, b) => b.open - a.open)
}

// ---- Knowledge base -----------------------------------------------------

export function searchArticles(list: Article[], query: string): Article[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (a) => a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.body.toLowerCase().includes(q)
  )
}

export function articlesByCategory(list: Article[], categoryId: string): Article[] {
  return list.filter((a) => a.categoryId === categoryId)
}

export function relatedArticles(list: Article[], article: Article, limit = 3): Article[] {
  return list
    .filter((a) => a.id !== article.id && a.published && a.categoryId === article.categoryId)
    .slice(0, limit)
}
