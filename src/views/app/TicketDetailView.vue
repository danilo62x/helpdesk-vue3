<template>
  <div v-if="!ticket" class="surface-card rounded-2xl border">
    <EmptyState icon="help" :title="t('ticketDetail.notFound')" :description="t('ticketDetail.notFoundDesc')">
      <template #action>
        <RouterLink to="/app/tickets" class="inline-flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white">
          {{ t('ticketDetail.backToQueue') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else>
    <PageHeader
      :title="ticket.subject"
      :crumbs="[
        { label: t('tickets.title'), href: '/app/tickets', icon: 'message-circle' },
        { label: ticket.ref },
      ]"
    >
      <template #action>
        <div class="flex gap-2">
          <button
            v-if="ticket.status !== 'resolved' && ticket.status !== 'closed'"
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-lg bg-success-500 px-4 text-sm font-medium text-white hover:bg-success-600"
            @click="markResolved"
          >
            <IconBase name="check-circle" :size="16" /> {{ t('ticketDetail.resolve') }}
          </button>
          <RouterLink
            to="/app/tickets"
            class="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="arrow-right" :size="16" class="rotate-180" /> {{ t('ticketDetail.backToQueue') }}
          </RouterLink>
        </div>
      </template>
    </PageHeader>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <!-- Main -->
      <div class="space-y-5 lg:col-span-2">
        <div class="surface-card rounded-2xl border p-5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-sm text-muted">{{ ticket.ref }}</span>
            <StatusPill :status="ticket.status" />
            <PriorityPill :priority="ticket.priority" />
            <SlaBadge :ticket="ticket" show-target />
            <span class="ml-auto inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
              <IconBase :name="cat.icon" :size="12" /> {{ t(`categories.${cat.nameKey}`) }}
            </span>
            <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white" :style="{ backgroundColor: team.color }">
              {{ t(`teams.${team.nameKey}`) }}
            </span>
          </div>
          <p class="mt-4 text-sm leading-relaxed text-body">{{ ticket.description }}</p>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="mb-4 text-sm font-semibold text-heading">{{ t('ticketDetail.conversation') }}</h3>
          <TicketThread :messages="ticket.messages" />
        </div>

        <ReplyBox @reply="onReply" @note="onNote" />
      </div>

      <!-- Side panel -->
      <div class="lg:col-span-1">
        <TicketSidePanel :ticket="ticket" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useTicketStore } from '@/stores/tickets'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { getCategory, getTeam } from '@/data/catalog'
import { getAgent } from '@/data/mock'
import PageHeader from '@/components/app/PageHeader.vue'
import StatusPill from '@/components/hd/StatusPill.vue'
import PriorityPill from '@/components/hd/PriorityPill.vue'
import SlaBadge from '@/components/hd/SlaBadge.vue'
import TicketThread from '@/components/hd/TicketThread.vue'
import ReplyBox from '@/components/hd/ReplyBox.vue'
import TicketSidePanel from '@/components/hd/TicketSidePanel.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
const route = useRoute()
const store = useTicketStore()
const ui = useUiStore()
const auth = useAuthStore()

const ticketId = computed(() => Number(route.params.id))
const ticket = computed(() => store.tickets.find((tk) => tk.id === ticketId.value))

usePageTitle(() => (ticket.value ? ticket.value.subject : t('ticketDetail.notFound')))

const cat = computed(() => getCategory(ticket.value?.categoryId ?? ''))
const team = computed(() => getTeam(ticket.value?.teamId ?? ''))
const author = computed(() => ({
  name: auth.user?.name ?? 'Agente',
  avatar: getAgent(ticket.value?.agentId ?? null)?.avatar,
  type: 'agent' as const,
}))

function markResolved() {
  if (!ticket.value) return
  store.setStatus(ticket.value.id, 'resolved')
  ui.notifySuccess(t('ticketDetail.markedResolved'))
}

function onReply(body: string) {
  if (!ticket.value) return
  store.addReply(ticket.value.id, body, author.value)
  ui.notifySuccess(t('ticketDetail.replySent'))
}

function onNote(body: string) {
  if (!ticket.value) return
  store.addInternalNote(ticket.value.id, body, author.value)
  ui.notifySuccess(t('ticketDetail.noteAdded'))
}
</script>
