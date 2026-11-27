import { defineStore } from 'pinia'
import { ref } from 'vue'
import { TICKETS } from '@/data/mock'
import { SLA_TARGETS } from '@/data/catalog'
import type { Ticket, TicketMessage, TicketPriority, TicketStatus } from '@/data/types'
import type { TicketFilters } from '@/data/query'

let msgSeq = 100000
let ticketSeq = 10257

const nowIso = () => new Date().toISOString()
const hoursFromNow = (h: number) => new Date(Date.now() + h * 3600_000).toISOString()

/** Draft of a customer-side new ticket, persisted so the portal form survives reloads. */
export interface NewTicketDraft {
  subject: string
  categoryId: string
  priority: TicketPriority
  description: string
  email: string
}

const EMPTY_DRAFT: NewTicketDraft = { subject: '', categoryId: '', priority: 'medium', description: '', email: '' }

const EMPTY_FILTERS: TicketFilters = {
  query: '',
  status: '',
  priority: '',
  teamId: '',
  agentId: null,
  channel: '',
}

function patchTicket(tickets: Ticket[], id: number, fn: (t: Ticket) => Ticket): Ticket[] {
  return tickets.map((t) => (t.id === id ? fn(t) : t))
}

export const useTicketStore = defineStore(
  'hd-tickets',
  () => {
    const tickets = ref<Ticket[]>([...TICKETS])
    const filters = ref<TicketFilters>({ ...EMPTY_FILTERS })
    const draft = ref<NewTicketDraft>({ ...EMPTY_DRAFT })

    function getById(id: number): Ticket | undefined {
      return tickets.value.find((t) => t.id === id)
    }

    function getByRef(ref: string): Ticket | undefined {
      const clean = ref.trim().replace(/^#?/, '#').toLowerCase()
      return tickets.value.find(
        (t) =>
          t.ref.toLowerCase() === clean ||
          t.ref.toLowerCase() === `#${ref.trim().replace(/^#/, '').toLowerCase()}`
      )
    }

    /** Open a brand-new ticket from the public portal; returns the created ticket. */
    function createTicket(input: {
      subject: string
      description: string
      categoryId: string
      priority: TicketPriority
      requesterName: string
      requesterEmail: string
    }): Ticket {
      const id = ++ticketSeq
      const sla = SLA_TARGETS[input.priority]
      const ticket: Ticket = {
        id,
        ref: `#${id}`,
        subject: input.subject,
        description: input.description,
        status: 'open',
        priority: input.priority,
        channel: 'portal',
        categoryId: input.categoryId,
        teamId: 'n1',
        agentId: null,
        requesterId: 0,
        tags: [],
        createdAt: nowIso(),
        updatedAt: nowIso(),
        firstResponseDue: hoursFromNow(sla.response),
        resolutionDue: hoursFromNow(sla.resolution),
        firstResponded: false,
        satisfaction: null,
        messages: [
          {
            id: ++msgSeq,
            authorType: 'requester',
            authorName: input.requesterName || input.requesterEmail,
            body: input.description,
            at: nowIso(),
            kind: 'reply',
          },
        ],
      }
      tickets.value = [ticket, ...tickets.value]
      return ticket
    }

    function addReply(
      id: number,
      body: string,
      author: { name: string; avatar?: string; type?: TicketMessage['authorType'] }
    ) {
      tickets.value = patchTicket(tickets.value, id, (t) => ({
        ...t,
        firstResponded: author.type === 'agent' ? true : t.firstResponded,
        updatedAt: nowIso(),
        messages: [
          ...t.messages,
          {
            id: ++msgSeq,
            authorType: author.type ?? 'agent',
            authorName: author.name,
            authorAvatar: author.avatar,
            body,
            at: nowIso(),
            kind: 'reply',
          },
        ],
      }))
    }

    function addInternalNote(id: number, body: string, author: { name: string; avatar?: string }) {
      tickets.value = patchTicket(tickets.value, id, (t) => ({
        ...t,
        updatedAt: nowIso(),
        messages: [
          ...t.messages,
          {
            id: ++msgSeq,
            authorType: 'agent',
            authorName: author.name,
            authorAvatar: author.avatar,
            body,
            at: nowIso(),
            kind: 'note',
          },
        ],
      }))
    }

    function setStatus(id: number, status: TicketStatus) {
      tickets.value = patchTicket(tickets.value, id, (t) => ({ ...t, status, updatedAt: nowIso() }))
    }

    function setPriority(id: number, priority: TicketPriority) {
      tickets.value = patchTicket(tickets.value, id, (t) => {
        const sla = SLA_TARGETS[priority]
        return { ...t, priority, updatedAt: nowIso(), resolutionDue: hoursFromNow(sla.resolution) }
      })
    }

    function assign(id: number, agentId: number | null) {
      tickets.value = patchTicket(tickets.value, id, (t) => ({ ...t, agentId, updatedAt: nowIso() }))
    }

    function setTeam(id: number, teamId: string) {
      tickets.value = patchTicket(tickets.value, id, (t) => ({ ...t, teamId, updatedAt: nowIso() }))
    }

    function addTag(id: number, tag: string) {
      const clean = tag.trim().toLowerCase()
      if (!clean) return
      tickets.value = patchTicket(tickets.value, id, (t) =>
        t.tags.includes(clean) ? t : { ...t, tags: [...t.tags, clean], updatedAt: nowIso() }
      )
    }

    function removeTag(id: number, tag: string) {
      tickets.value = patchTicket(tickets.value, id, (t) => ({ ...t, tags: t.tags.filter((x) => x !== tag) }))
    }

    function setFilters(patch: Partial<TicketFilters>) {
      filters.value = { ...filters.value, ...patch }
    }
    function resetFilters() {
      filters.value = { ...EMPTY_FILTERS }
    }
    function setDraft(patch: Partial<NewTicketDraft>) {
      draft.value = { ...draft.value, ...patch }
    }
    function clearDraft() {
      draft.value = { ...EMPTY_DRAFT }
    }

    function reset() {
      tickets.value = [...TICKETS]
      filters.value = { ...EMPTY_FILTERS }
      draft.value = { ...EMPTY_DRAFT }
    }

    return {
      tickets,
      filters,
      draft,
      getById,
      getByRef,
      createTicket,
      addReply,
      addInternalNote,
      setStatus,
      setPriority,
      assign,
      setTeam,
      addTag,
      removeTag,
      setFilters,
      resetFilters,
      setDraft,
      clearDraft,
      reset,
    }
  },
  {
    persist: {
      key: 'hd-tickets',
      pick: ['tickets', 'filters', 'draft'],
    },
  }
)
