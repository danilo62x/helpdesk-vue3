<template>
  <div v-if="tickets.length === 0" class="surface-card rounded-xl border">
    <EmptyState icon="help" :title="t('tickets.empty.title')" :description="t('tickets.empty.desc')" />
  </div>

  <div v-else class="surface-card overflow-hidden rounded-xl border">
    <div
      v-if="selectedIds.length > 0"
      class="flex flex-wrap items-center gap-3 border-b border-themed bg-brand-50/60 px-5 py-3 text-sm dark:bg-brand-500/10"
    >
      <span class="font-medium text-heading">{{ t('tickets.bulk.selected', { count: selectedIds.length }) }}</span>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-themed bg-card-bg px-3 py-1.5 font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="onBulkStatusClick"
      >
        <IconBase name="check-circle" :size="15" /> {{ t('tickets.bulk.resolve') }}
      </button>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-themed bg-card-bg px-3 py-1.5 font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="onBulkAssignClick"
      >
        <IconBase name="user" :size="15" /> {{ t('tickets.bulk.assignMe') }}
      </button>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead>
          <tr v-for="hg in table.getHeaderGroups()" :key="hg.id" class="border-b border-themed">
            <th v-for="header in hg.headers" :key="header.id" class="px-5 py-3 font-medium text-muted">
              <button
                v-if="!header.isPlaceholder"
                type="button"
                class="flex items-center gap-1"
                :class="header.column.getCanSort() ? 'cursor-pointer select-none' : 'cursor-default'"
                @click="header.column.getToggleSortingHandler()?.($event)"
              >
                <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
                <IconBase v-if="header.column.getIsSorted() === 'asc'" name="arrow-up" :size="14" />
                <IconBase v-else-if="header.column.getIsSorted() === 'desc'" name="arrow-down" :size="14" />
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in table.getRowModel().rows"
            :key="row.id"
            class="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
            @click="router.push(`/app/tickets/${row.original.id}`)"
          >
            <td v-for="cell in row.getVisibleCells()" :key="cell.id" class="px-5 py-3 text-body">
              <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 border-t border-themed p-4 text-sm text-muted">
      <span>
        {{ table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1 }}–{{
          Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, tickets.length)
        }}
        / {{ tickets.length }}
      </span>
      <div class="flex items-center gap-1">
        <button
          type="button"
          class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
          :disabled="!table.getCanPreviousPage()"
          @click="table.previousPage()"
        >
          {{ t('common.previous') }}
        </button>
        <button
          type="button"
          class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
          :disabled="!table.getCanNextPage()"
          @click="table.nextPage()"
        >
          {{ t('common.next') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  FlexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useVueTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/vue-table'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import StatusPill from './StatusPill.vue'
import PriorityPill from './PriorityPill.vue'
import SlaBadge from './SlaBadge.vue'
import { CHANNEL_ICON } from '@/data/catalog'
import { getAgent, getRequester } from '@/data/mock'
import { fromNow } from '@/lib/format'
import type { Ticket } from '@/data/types'

const props = withDefaults(
  defineProps<{
    tickets: Ticket[]
    pageSize?: number
  }>(),
  { pageSize: 10 }
)

const emit = defineEmits<{
  (e: 'bulk-status', ids: number[]): void
  (e: 'bulk-assign', ids: number[]): void
}>()

const { t, locale } = useI18n()
const router = useRouter()

const sorting = ref<SortingState>([])
const rowSelection = ref<RowSelectionState>({})

const columns = computed<ColumnDef<Ticket, any>[]>(() => [
  {
    id: 'select',
    header: ({ table }) =>
      h('input', {
        type: 'checkbox',
        'aria-label': 'select all',
        class: 'h-4 w-4 rounded border-themed accent-brand-500',
        checked: table.getIsAllRowsSelected(),
        onChange: table.getToggleAllRowsSelectedHandler(),
      }),
    cell: ({ row }) =>
      h('input', {
        type: 'checkbox',
        'aria-label': 'select row',
        class: 'h-4 w-4 rounded border-themed accent-brand-500',
        checked: row.getIsSelected(),
        onChange: row.getToggleSelectedHandler(),
        onClick: (e: MouseEvent) => e.stopPropagation(),
      }),
    enableSorting: false,
  },
  {
    accessorKey: 'subject',
    header: t('tickets.columns.subject'),
    cell: ({ row }) => {
      const tk = row.original
      const req = getRequester(tk.requesterId)
      return h('div', { class: 'min-w-[220px]' }, [
        h('p', { class: 'font-medium text-heading' }, tk.subject),
        h('p', { class: 'mt-0.5 flex items-center gap-1.5 text-xs text-muted' }, [
          h('span', { class: 'font-mono' }, tk.ref),
          h('span', '·'),
          h('span', req.name),
        ]),
      ])
    },
  },
  {
    accessorKey: 'status',
    header: t('tickets.columns.status'),
    cell: ({ row }) => h(StatusPill, { status: row.original.status }),
  },
  {
    accessorKey: 'priority',
    header: t('tickets.columns.priority'),
    cell: ({ row }) => h(PriorityPill, { priority: row.original.priority }),
  },
  {
    accessorKey: 'channel',
    header: t('tickets.columns.channel'),
    cell: ({ row }) =>
      h('span', { class: 'inline-flex items-center gap-1.5 text-muted' }, [
        h(IconBase, { name: CHANNEL_ICON[row.original.channel], size: 15 }),
        h('span', { class: 'text-xs' }, t(`channels.${row.original.channel}`)),
      ]),
  },
  {
    accessorKey: 'agentId',
    header: t('tickets.columns.agent'),
    cell: ({ row }) => {
      const agent = getAgent(row.original.agentId)
      return agent
        ? h('div', { class: 'flex items-center gap-2' }, [
            h(Avatar, {
              src: agent.avatar,
              name: agent.name,
              size: 'xs',
              status: agent.online ? 'online' : 'offline',
            }),
            h('span', { class: 'text-xs text-body' }, agent.name),
          ])
        : h('span', { class: 'text-xs text-muted' }, t('tickets.unassigned'))
    },
  },
  {
    id: 'sla',
    header: t('tickets.columns.sla'),
    cell: ({ row }) => h(SlaBadge, { ticket: row.original }),
  },
  {
    accessorKey: 'updatedAt',
    header: t('tickets.columns.updated'),
    cell: ({ row }) =>
      h('span', { class: 'whitespace-nowrap text-xs text-muted' }, fromNow(row.original.updatedAt, locale.value)),
  },
])

const table = useVueTable({
  get data() {
    return props.tickets
  },
  get columns() {
    return columns.value
  },
  state: {
    get sorting() {
      return sorting.value
    },
    get rowSelection() {
      return rowSelection.value
    },
  },
  onSortingChange: (updater) => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
  },
  onRowSelectionChange: (updater) => {
    rowSelection.value = typeof updater === 'function' ? updater(rowSelection.value) : updater
  },
  getRowId: (r) => String(r.id),
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  initialState: { pagination: { pageSize: props.pageSize } },
})

const selectedIds = computed(() => Object.keys(rowSelection.value).map(Number))

function onBulkStatusClick() {
  emit('bulk-status', selectedIds.value)
  rowSelection.value = {}
}
function onBulkAssignClick() {
  emit('bulk-assign', selectedIds.value)
  rowSelection.value = {}
}
</script>
