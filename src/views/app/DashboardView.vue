<template>
  <div>
    <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: user?.name ?? '' })" />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('dashboard.kpis.open')" :value="m.open" icon="inbox" accent="brand" :hint="t('dashboard.kpis.unassigned', { count: m.unassigned }, m.unassigned)" />
      <KpiCard :title="t('dashboard.kpis.resolvedToday')" :value="m.resolvedToday" icon="check-circle" accent="success" trend="up" trend-value="8%" />
      <KpiCard :title="t('dashboard.kpis.sla')" :value="`${m.slaCompliance}%`" icon="shield-check" accent="info" :hint="t('dashboard.kpis.breached', { count: m.breached }, m.breached)" />
      <KpiCard :title="t('dashboard.kpis.csat')" :value="`${m.csat}/5`" icon="smile" accent="warning" trend="up" trend-value="0.2" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.volumeTitle') }}</h3>
          <div class="flex gap-1 rounded-lg border border-themed p-0.5 text-xs">
            <button
              v-for="p in (['week', 'month'] as const)"
              :key="p"
              type="button"
              class="rounded-md px-3 py-1.5 font-medium transition"
              :class="period === p ? 'bg-brand-500 text-white' : 'text-muted hover:text-body'"
              @click="period = p"
            >
              {{ t(`dashboard.period.${p}`) }}
            </button>
          </div>
        </div>
        <div class="mt-4">
          <ApexChart
            type="bar"
            :height="300"
            :series="[
              { name: t('dashboard.created'), data: vol.created },
              { name: t('dashboard.resolved'), data: vol.resolved },
            ]"
            :options="volumeOptions"
          />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.slaTitle') }}</h3>
        <div class="mt-2">
          <ApexChart type="radialBar" :height="260" :series="[m.slaCompliance]" :options="slaOptions" />
        </div>
        <div class="mt-2 grid grid-cols-2 gap-3 text-center">
          <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
            <p class="text-xs text-muted">{{ t('dashboard.avgResponse') }}</p>
            <p class="mt-1 text-lg font-bold text-heading">{{ m.avgResponseHours }}h</p>
          </div>
          <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
            <p class="text-xs text-muted">{{ t('dashboard.avgResolution') }}</p>
            <p class="mt-1 text-lg font-bold text-heading">{{ m.avgResolutionHours }}h</p>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.channelTitle') }}</h3>
        <div class="mt-4">
          <ApexChart type="donut" :height="280" :series="byChannel.map((c) => c.count)" :options="channelOptions" />
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.categoryTitle') }}</h3>
        <div class="mt-4">
          <ApexChart
            type="bar"
            :height="280"
            :series="[{ name: t('tickets.title'), data: byCategory.map((c) => c.count) }]"
            :options="categoryOptions"
          />
        </div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentTickets') }}</h3>
          <RouterLink to="/app/tickets" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
        </div>
        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="pb-2 pr-4 font-medium">{{ t('tickets.columns.subject') }}</th>
                <th class="pb-2 pr-4 font-medium">{{ t('tickets.columns.status') }}</th>
                <th class="pb-2 font-medium">{{ t('tickets.columns.sla') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tk in recent" :key="tk.id" class="border-b border-themed last:border-0">
                <td class="py-3 pr-4">
                  <RouterLink :to="`/app/tickets/${tk.id}`" class="font-medium text-heading hover:text-brand-600">{{ tk.subject }}</RouterLink>
                  <p class="text-xs text-muted">{{ tk.ref }} · {{ getRequester(tk.requesterId).name }}</p>
                </td>
                <td class="py-3 pr-4"><StatusPill :status="tk.status" /></td>
                <td class="py-3"><SlaBadge :ticket="tk" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.agentLoad') }}</h3>
        <ul class="mt-4 space-y-4">
          <template v-for="l in load" :key="l.agentId">
            <li v-if="getAgent(l.agentId)" class="flex items-center gap-3">
              <Avatar
                :src="getAgent(l.agentId)!.avatar"
                :name="getAgent(l.agentId)!.name"
                size="sm"
                :status="getAgent(l.agentId)!.online ? 'online' : 'offline'"
              />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-heading">{{ getAgent(l.agentId)!.name }}</p>
                <div class="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div class="h-full rounded-full bg-brand-500" :style="{ width: `${(l.open / maxLoad) * 100}%` }" />
                </div>
              </div>
              <span class="text-sm font-semibold text-heading">{{ l.open }}</span>
            </li>
          </template>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useTicketStore } from '@/stores/tickets'
import { VOLUME_SERIES, getAgent, getRequester } from '@/data/mock'
import { computeMetrics, volumeByChannel, volumeByCategory, agentLoad } from '@/data/query'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/hd/KpiCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import Avatar from '@/components/ui/Avatar.vue'
import StatusPill from '@/components/hd/StatusPill.vue'
import SlaBadge from '@/components/hd/SlaBadge.vue'

const { t } = useI18n()
usePageTitle(() => t('dashboard.title'))

const auth = useAuthStore()
const store = useTicketStore()
const user = computed(() => auth.user)
const period = ref<'week' | 'month'>('week')

const m = computed(() => computeMetrics(store.tickets))
const byChannel = computed(() => volumeByChannel(store.tickets))
const byCategory = computed(() => volumeByCategory(store.tickets))
const load = computed(() => agentLoad(store.tickets))
const maxLoad = computed(() => load.value[0]?.open || 1)
const vol = computed(() => VOLUME_SERIES[period.value])

const recent = computed(() =>
  [...store.tickets].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).slice(0, 6)
)

const volumeOptions = computed<ApexOptions>(() => ({
  chart: { type: 'bar', stacked: false },
  plotOptions: { bar: { columnWidth: '45%', borderRadius: 3 } },
  xaxis: { categories: vol.value.categories },
  legend: { show: true, position: 'top' },
  colors: ['#465fff', '#12b76a'],
}))

const channelOptions = computed<ApexOptions>(() => ({
  labels: byChannel.value.map((c) => t(`channels.${c.channel}`)),
  legend: { position: 'bottom' },
  colors: ['#465fff', '#0ba5ec', '#f79009'],
  dataLabels: { enabled: true },
}))

const categoryOptions = computed<ApexOptions>(() => ({
  chart: { type: 'bar' },
  plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '60%' } },
  xaxis: { categories: byCategory.value.map((c) => t(`categories.${c.nameKey}`)) },
  colors: ['#465fff'],
  dataLabels: { enabled: true },
  legend: { show: false },
}))

const slaOptions = computed<ApexOptions>(() => ({
  chart: { type: 'radialBar' },
  plotOptions: {
    radialBar: {
      hollow: { size: '62%' },
      dataLabels: {
        name: { offsetY: 18, fontSize: '13px' },
        value: { offsetY: -14, fontSize: '28px', fontWeight: 700, formatter: (v) => `${Math.round(Number(v))}%` },
      },
    },
  },
  labels: [t('dashboard.kpis.sla')],
  colors: ['#12b76a'],
}))
</script>
