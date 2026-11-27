<template>
  <div class="space-y-5">
    <!-- Requester -->
    <section class="surface-card rounded-2xl border p-5">
      <h3 class="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('ticketDetail.requester') }}</h3>
      <div class="flex items-center gap-3">
        <Avatar :src="req.avatar" :name="req.name" size="md" />
        <div class="min-w-0">
          <p class="truncate font-medium text-heading">{{ req.name }}</p>
          <p class="truncate text-xs text-muted">{{ req.email }}</p>
        </div>
      </div>
      <div class="mt-3 flex items-center gap-2 text-sm text-muted">
        <IconBase name="briefcase" :size="15" /> {{ req.company }}
      </div>
    </section>

    <!-- Properties -->
    <section class="surface-card space-y-4 rounded-2xl border p-5">
      <h3 class="text-xs font-semibold uppercase tracking-wide text-muted">{{ t('ticketDetail.properties') }}</h3>

      <div>
        <label :class="labelCls">{{ t('tickets.columns.status') }}</label>
        <select :value="ticket.status" :class="fieldCls" @change="onStatus(($event.target as HTMLSelectElement).value)">
          <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`statuses.${s}`) }}</option>
        </select>
      </div>

      <div>
        <label :class="labelCls">{{ t('tickets.columns.priority') }}</label>
        <select :value="ticket.priority" :class="fieldCls" @change="onPriority(($event.target as HTMLSelectElement).value)">
          <option v-for="p in PRIORITIES" :key="p" :value="p">{{ t(`priorities.${p}`) }}</option>
        </select>
      </div>

      <div>
        <label :class="labelCls">{{ t('ticketDetail.assignee') }}</label>
        <select :value="ticket.agentId ?? ''" :class="fieldCls" @change="onAssign(($event.target as HTMLSelectElement).value)">
          <option value="">{{ t('tickets.unassigned') }}</option>
          <option v-for="a in AGENTS" :key="a.id" :value="a.id">{{ a.name }}</option>
        </select>
      </div>

      <div>
        <label :class="labelCls">{{ t('ticketDetail.queue') }}</label>
        <select :value="ticket.teamId" :class="fieldCls" @change="onTeam(($event.target as HTMLSelectElement).value)">
          <option v-for="tm in TEAMS" :key="tm.id" :value="tm.id">{{ t(`teams.${tm.nameKey}`) }}</option>
        </select>
      </div>

      <div>
        <label :class="labelCls">{{ t('ticketDetail.channel') }}</label>
        <p class="flex items-center gap-2 text-sm text-body">
          <IconBase :name="CHANNEL_ICON[ticket.channel]" :size="15" /> {{ t(`channels.${ticket.channel}`) }}
        </p>
      </div>
    </section>

    <!-- Tags -->
    <section class="surface-card rounded-2xl border p-5">
      <h3 class="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('ticketDetail.tags') }}</h3>
      <div class="flex flex-wrap gap-1.5">
        <span v-if="ticket.tags.length === 0" class="text-sm text-muted">{{ t('ticketDetail.noTags') }}</span>
        <span
          v-for="tag in ticket.tags"
          :key="tag"
          class="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
        >
          {{ tag }}
          <button
            type="button"
            class="text-gray-400 hover:text-error-500"
            aria-label="remove tag"
            @click="store.removeTag(ticket.id, tag)"
          >
            <IconBase name="x" :size="11" />
          </button>
        </span>
      </div>
      <form class="mt-3 flex gap-2" @submit.prevent="onAddTag">
        <input
          v-model="tagInput"
          :placeholder="t('ticketDetail.addTag')"
          class="h-9 flex-1 rounded-lg border border-themed bg-transparent px-2.5 text-sm text-body focus-ring"
        />
        <button
          type="submit"
          class="rounded-lg border border-themed px-3 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="plus" :size="15" />
        </button>
      </form>
    </section>

    <!-- Dates -->
    <section class="surface-card space-y-2 rounded-2xl border p-5 text-sm">
      <h3 class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('ticketDetail.dates') }}</h3>
      <div class="flex items-center justify-between">
        <span class="text-muted">{{ t('ticketDetail.created') }}</span>
        <span class="text-body">{{ formatDate(ticket.createdAt, locale) }}</span>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-muted">{{ t('ticketDetail.updated') }}</span>
        <span class="text-body">{{ formatDate(ticket.updatedAt, locale) }}</span>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-muted">{{ t('ticketDetail.resolutionDue') }}</span>
        <span class="text-body">{{ formatDate(ticket.resolutionDue, locale) }}</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { CHANNEL_ICON, PRIORITIES, STATUSES, TEAMS } from '@/data/catalog'
import { AGENTS, getRequester } from '@/data/mock'
import { formatDate } from '@/lib/format'
import { useTicketStore } from '@/stores/tickets'
import { useUiStore } from '@/stores/ui'
import type { Ticket, TicketPriority, TicketStatus } from '@/data/types'

const props = defineProps<{ ticket: Ticket }>()

const fieldCls = 'h-9 w-full rounded-lg border border-themed bg-transparent px-2.5 text-sm text-body focus-ring'
const labelCls = 'mb-1 block text-xs font-medium uppercase tracking-wide text-muted'

const { t, locale } = useI18n()
const store = useTicketStore()
const ui = useUiStore()

const req = computed(() => getRequester(props.ticket.requesterId))
const tagInput = ref('')

function onStatus(val: string) {
  store.setStatus(props.ticket.id, val as TicketStatus)
  ui.notifySuccess(t('ticketDetail.statusChanged'))
}
function onPriority(val: string) {
  store.setPriority(props.ticket.id, val as TicketPriority)
  ui.notifySuccess(t('ticketDetail.priorityChanged'))
}
function onAssign(val: string) {
  store.assign(props.ticket.id, val ? Number(val) : null)
  ui.notifySuccess(t('ticketDetail.assigned'))
}
function onTeam(val: string) {
  store.setTeam(props.ticket.id, val)
  ui.notifySuccess(t('ticketDetail.queueChanged'))
}
function onAddTag() {
  store.addTag(props.ticket.id, tagInput.value)
  tagInput.value = ''
}
</script>
