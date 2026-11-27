<template>
  <div>
    <PageHeader :title="t('tickets.title')" :subtitle="t('tickets.subtitle')">
      <template #action>
        <RouterLink
          to="/abrir-chamado"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" :size="16" /> {{ t('tickets.new') }}
        </RouterLink>
      </template>
    </PageHeader>

    <div class="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div v-for="s in summary" :key="s.key" class="surface-card rounded-xl border p-4">
        <p class="text-xs text-muted">{{ t(`tickets.summary.${s.key}`) }}</p>
        <p class="mt-1 text-2xl font-bold" :class="s.color">{{ s.value }}</p>
      </div>
    </div>

    <FilterBar />

    <TicketTable :tickets="rows" :page-size="10" @bulk-status="onBulkStatus" @bulk-assign="onBulkAssign" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useTicketStore } from '@/stores/tickets'
import { useUiStore } from '@/stores/ui'
import { filterTickets, computeMetrics } from '@/data/query'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/hd/FilterBar.vue'
import TicketTable from '@/components/hd/TicketTable.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('tickets.title'))

const store = useTicketStore()
const ui = useUiStore()

const rows = computed(() => filterTickets(store.tickets, store.filters))
const m = computed(() => computeMetrics(store.tickets))

const summary = computed(() => [
  { key: 'open', value: m.value.open, color: 'text-brand-600' },
  { key: 'breached', value: m.value.breached, color: 'text-error-600' },
  { key: 'unassigned', value: m.value.unassigned, color: 'text-warning-600' },
  { key: 'resolvedToday', value: m.value.resolvedToday, color: 'text-success-600' },
])

function onBulkStatus(ids: number[]) {
  ids.forEach((id) => store.setStatus(id, 'resolved'))
  ui.notifySuccess(t('tickets.bulk.resolved', { count: ids.length }))
}

function onBulkAssign(ids: number[]) {
  ids.forEach((id) => store.assign(id, 1))
  ui.notifySuccess(t('tickets.bulk.assigned', { count: ids.length }))
}
</script>
