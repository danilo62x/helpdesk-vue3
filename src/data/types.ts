// Domain model for the Help Desk template. Human-readable labels render via i18n
// keys (statuses, priorities, channels, categories); raw values (names, emails,
// subjects, message bodies) live in the mock data and stores directly.

export type TicketStatus = 'open' | 'pending' | 'waiting' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TicketChannel = 'email' | 'chat' | 'portal'

/** A requester is the customer/end-user who opened the ticket. */
export interface Requester {
  id: number
  name: string
  email: string
  company: string
  avatar: string
}

/** A support agent who handles tickets. */
export interface Agent {
  id: number
  name: string
  email: string
  avatar: string
  /** team / queue id this agent belongs to */
  teamId: string
  role: string
  online: boolean
}

/** A team / queue (Suporte N1, N2, Financeiro…). */
export interface Team {
  id: string
  /** i18n key suffix under `teams.<nameKey>` */
  nameKey: string
  color: string
}

/** A ticket category. */
export interface Category {
  id: string
  /** i18n key suffix under `categories.<nameKey>` */
  nameKey: string
  icon: string
}

export type MessageKind = 'reply' | 'note'

/** A single message in a ticket thread. */
export interface TicketMessage {
  id: number
  /** 'agent' | 'requester' | 'system' */
  authorType: 'agent' | 'requester' | 'system'
  authorName: string
  authorAvatar?: string
  body: string
  /** ISO timestamp */
  at: string
  /** internal notes are visible to agents only */
  kind: MessageKind
  attachments?: Attachment[]
}

export interface Attachment {
  name: string
  size: string
  type: string
}

export interface Ticket {
  id: number
  /** human reference, e.g. "#10234" */
  ref: string
  subject: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  channel: TicketChannel
  categoryId: string
  teamId: string
  /** assigned agent id, or null when unassigned */
  agentId: number | null
  requesterId: number
  tags: string[]
  createdAt: string
  updatedAt: string
  /** SLA: due date for the first response (ISO) */
  firstResponseDue: string
  /** SLA: due date for resolution (ISO) */
  resolutionDue: string
  /** whether the first response has already been sent */
  firstResponded: boolean
  /** CSAT rating 1-5 once the ticket is resolved/closed, else null */
  satisfaction: number | null
  messages: TicketMessage[]
}

/** A canned response / macro the agent can insert in the reply box. */
export interface Macro {
  id: string
  /** i18n key suffix under `macros.<titleKey>` */
  titleKey: string
  /** i18n key suffix under `macros.<bodyKey>` */
  bodyKey: string
}

/** A knowledge-base article. */
export interface Article {
  id: number
  slug: string
  title: string
  excerpt: string
  /** markdown-ish body rendered as paragraphs */
  body: string
  categoryId: string
  author: string
  updatedAt: string
  views: number
  helpful: number
  notHelpful: number
  published: boolean
}
