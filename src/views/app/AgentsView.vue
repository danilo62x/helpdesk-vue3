<template>
  <div>
    <PageHeader :title="t('agents.title')" :subtitle="t('agents.subtitle')">
      <template #action>
        <button type="button" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <IconBase name="plus" :size="16" /> {{ t('agents.invite') }}
        </button>
      </template>
    </PageHeader>

    <div class="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div v-for="{ team, count } in teamCounts" :key="team.id" class="surface-card rounded-xl border p-4">
        <div class="flex items-center gap-2">
          <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: team.color }" />
          <p class="text-sm font-medium text-heading">{{ t(`teams.${team.nameKey}`) }}</p>
        </div>
        <p class="mt-2 text-2xl font-bold text-heading">{{ count }}</p>
        <p class="text-xs text-muted">{{ t('agents.membersCount', { count }, count) }}</p>
      </div>
    </div>

    <DataTable :columns="columns" :data="AGENTS" :page-size="10" />
  </div>
</template>

<script setup lang="ts">
import { h, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useTicketStore } from '@/stores/tickets'
import { AGENTS } from '@/data/mock'
import { TEAMS, getTeam } from '@/data/catalog'
import { agentLoad } from '@/data/query'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Agent } from '@/data/types'

const { t } = useI18n()
usePageTitle(() => t('agents.title'))

const store = useTicketStore()

const loadMap = computed(() => {
  const map = new Map<number, number>()
  agentLoad(store.tickets).forEach((l) => map.set(l.agentId, l.open))
  return map
})

const teamCounts = TEAMS.map((tm) => ({
  team: tm,
  count: AGENTS.filter((a) => a.teamId === tm.id).length,
}))

const columns = computed<ColumnDef<Agent, any>[]>(() => [
  {
    accessorKey: 'name',
    header: t('agents.columns.name'),
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h(Avatar, {
          src: row.original.avatar,
          name: row.original.name,
          size: 'sm',
          status: row.original.online ? 'online' : 'offline',
        }),
        h('div', [
          h('p', { class: 'font-medium text-heading' }, row.original.name),
          h('p', { class: 'text-xs text-muted' }, row.original.email),
        ]),
      ]),
  },
  {
    accessorKey: 'role',
    header: t('agents.columns.role'),
    cell: ({ row }) => h('span', { class: 'text-muted' }, row.original.role),
  },
  {
    accessorKey: 'teamId',
    header: t('agents.columns.team'),
    cell: ({ row }) => t(`teams.${getTeam(row.original.teamId).nameKey}`),
  },
  {
    id: 'load',
    header: t('agents.columns.load'),
    cell: ({ row }) => h('span', { class: 'font-semibold text-heading' }, String(loadMap.value.get(row.original.id) ?? 0)),
  },
  {
    accessorKey: 'online',
    header: t('agents.columns.status'),
    cell: ({ row }) =>
      h(Badge, { color: row.original.online ? 'success' : 'gray', dot: true }, () =>
        row.original.online ? t('agents.online') : t('agents.offline')
      ),
  },
])
</script>
