<template>
  <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
    <h1 class="text-title-sm font-bold text-heading">{{ t('track.title') }}</h1>
    <p class="mt-2 text-sm text-muted">{{ t('track.subtitle') }}</p>

    <form class="surface-card mt-8 flex flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-end" @submit.prevent="search">
      <div class="flex-1">
        <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('track.ref') }}</label>
        <input
          v-model="ref"
          placeholder="10234"
          class="h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring"
        />
      </div>
      <div class="flex-1">
        <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('track.email') }}</label>
        <input
          v-model="email"
          type="email"
          placeholder="voce@empresa.com"
          class="h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring"
        />
      </div>
      <button type="submit" class="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
        <IconBase name="search" :size="16" /> {{ t('track.search') }}
      </button>
    </form>

    <div
      v-if="searched && !ticket"
      class="surface-card mt-6 flex items-center gap-3 rounded-2xl border border-error-200 p-5 text-sm text-error-600 dark:border-error-500/30"
    >
      <IconBase name="info" :size="18" /> {{ t('track.notFound') }}
    </div>

    <div v-if="ticket" class="mt-8 space-y-6">
      <div class="surface-card rounded-2xl border p-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="font-mono text-sm text-muted">{{ ticket.ref }}</p>
            <h2 class="mt-1 text-xl font-bold text-heading">{{ ticket.subject }}</h2>
            <p class="mt-1 text-sm text-muted">
              {{ t(`categories.${getCategory(ticket.categoryId).nameKey}`) }} ·
              {{ t('track.openedOn', { date: formatDate(ticket.createdAt, locale) }) }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <StatusPill :status="ticket.status" />
            <PriorityPill :priority="ticket.priority" />
            <SlaBadge :ticket="ticket" />
          </div>
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-6">
        <h3 class="mb-4 text-sm font-semibold text-heading">{{ t('track.conversation') }}</h3>
        <TicketThread :messages="ticket.messages.filter((mm) => mm.kind === 'reply')" />

        <div class="mt-6 border-t border-themed pt-5">
          <textarea
            v-model="reply"
            :rows="3"
            :placeholder="t('track.replyPlaceholder')"
            class="w-full resize-none rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body focus-ring"
          />
          <div class="mt-3 flex justify-end">
            <button
              type="button"
              :disabled="!reply.trim()"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
              @click="sendReply"
            >
              <IconBase name="arrow-right" :size="16" /> {{ t('track.send') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref as vref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useTicketStore } from '@/stores/tickets'
import { useUiStore } from '@/stores/ui'
import { getRequester } from '@/data/mock'
import { getCategory } from '@/data/catalog'
import { formatDate } from '@/lib/format'
import StatusPill from '@/components/hd/StatusPill.vue'
import PriorityPill from '@/components/hd/PriorityPill.vue'
import SlaBadge from '@/components/hd/SlaBadge.vue'
import TicketThread from '@/components/hd/TicketThread.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Ticket } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('track.title'))

const route = useRoute()
const store = useTicketStore()
const ui = useUiStore()

const ref = vref((route.query.ref as string) ?? '')
const email = vref('')
const found = vref<Ticket | null>(null)
const searched = vref(false)
const reply = vref('')

// live ticket from store (so replies render)
const ticket = computed(() => (found.value ? store.tickets.find((tk) => tk.id === found.value!.id) ?? null : null))

function search() {
  searched.value = true
  const tk = store.getByRef(ref.value)
  found.value = tk ?? null
}

function sendReply() {
  if (!reply.value.trim() || !ticket.value) return
  const req = getRequester(ticket.value.requesterId)
  store.addReply(ticket.value.id, reply.value.trim(), {
    name: req.name || email.value || 'Cliente',
    avatar: req.avatar,
    type: 'requester',
  })
  reply.value = ''
  ui.notifySuccess(t('track.replySent'))
}

onMounted(() => {
  if (route.query.ref) search()
})
</script>
