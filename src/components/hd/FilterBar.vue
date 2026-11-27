<template>
  <div class="surface-card mb-4 flex flex-wrap items-center gap-3 rounded-xl border p-3">
    <div class="relative min-w-[220px] flex-1">
      <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
        <IconBase name="search" :size="16" />
      </span>
      <input
        :value="store.filters.query ?? ''"
        :placeholder="t('tickets.searchPlaceholder')"
        class="h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body focus-ring"
        @input="store.setFilters({ query: ($event.target as HTMLInputElement).value })"
      />
    </div>

    <select
      :value="store.filters.status ?? ''"
      :class="selectCls"
      @change="store.setFilters({ status: ($event.target as HTMLSelectElement).value as any })"
    >
      <option value="">{{ t('tickets.filters.allStatuses') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`statuses.${s}`) }}</option>
    </select>

    <select
      :value="store.filters.priority ?? ''"
      :class="selectCls"
      @change="store.setFilters({ priority: ($event.target as HTMLSelectElement).value as any })"
    >
      <option value="">{{ t('tickets.filters.allPriorities') }}</option>
      <option v-for="p in PRIORITIES" :key="p" :value="p">{{ t(`priorities.${p}`) }}</option>
    </select>

    <select
      :value="store.filters.teamId ?? ''"
      :class="selectCls"
      @change="store.setFilters({ teamId: ($event.target as HTMLSelectElement).value })"
    >
      <option value="">{{ t('tickets.filters.allTeams') }}</option>
      <option v-for="tm in TEAMS" :key="tm.id" :value="tm.id">{{ t(`teams.${tm.nameKey}`) }}</option>
    </select>

    <select
      :value="store.filters.agentId ?? ''"
      :class="selectCls"
      @change="onAgentChange(($event.target as HTMLSelectElement).value)"
    >
      <option value="">{{ t('tickets.filters.allAgents') }}</option>
      <option v-for="a in AGENTS" :key="a.id" :value="a.id">{{ a.name }}</option>
    </select>

    <select
      :value="store.filters.channel ?? ''"
      :class="selectCls"
      @change="store.setFilters({ channel: ($event.target as HTMLSelectElement).value as any })"
    >
      <option value="">{{ t('tickets.filters.allChannels') }}</option>
      <option v-for="c in CHANNELS" :key="c" :value="c">{{ t(`channels.${c}`) }}</option>
    </select>

    <button
      v-if="hasActive"
      type="button"
      class="inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-muted hover:text-body"
      @click="store.resetFilters()"
    >
      <IconBase name="x" :size="14" /> {{ t('tickets.filters.clear') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { CHANNELS, PRIORITIES, STATUSES, TEAMS } from '@/data/catalog'
import { AGENTS } from '@/data/mock'
import { useTicketStore } from '@/stores/tickets'

const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

const { t } = useI18n()
const store = useTicketStore()

const hasActive = computed(() => {
  const f = store.filters
  return !!f.query || !!f.status || !!f.priority || !!f.teamId || f.agentId != null || !!f.channel
})

function onAgentChange(val: string) {
  store.setFilters({ agentId: val ? Number(val) : null })
}
</script>
