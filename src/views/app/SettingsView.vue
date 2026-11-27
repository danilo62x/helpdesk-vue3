<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />
    <div class="surface-card rounded-2xl border p-6">
      <Tabs v-model="tab" :tabs="tabItems">
        <!-- Profile -->
        <template #tab-0>
          <Form
            :initial-values="profileInitial"
            class="max-w-xl space-y-4"
            @submit="onProfileSubmit"
          >
            <div class="flex items-center gap-4">
              <Avatar :name="user?.name" size="lg" />
              <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ t('settings.profile.changePhoto') }}
              </button>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <FormField name="name" :label="t('settings.profile.name')" />
              <FormField name="email" :label="t('settings.profile.email')" type="email" />
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <FormField name="role" :label="t('settings.profile.role')" />
              <FormField name="team" :label="t('settings.profile.team')" />
            </div>
            <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('settings.profile.save') }}
            </button>
          </Form>
        </template>

        <!-- SLA -->
        <template #tab-1>
          <div>
            <p class="mb-4 text-sm text-muted">{{ t('settings.sla.desc') }}</p>
            <div class="overflow-x-auto rounded-xl border border-themed">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-b border-themed text-muted">
                    <th class="px-4 py-3 font-medium">{{ t('settings.sla.priority') }}</th>
                    <th class="px-4 py-3 font-medium">{{ t('settings.sla.firstResponse') }}</th>
                    <th class="px-4 py-3 font-medium">{{ t('settings.sla.resolution') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in PRIORITIES" :key="p" class="border-b border-themed last:border-0">
                    <td class="px-4 py-3"><PriorityPill :priority="p" /></td>
                    <td class="px-4 py-3 text-body">{{ t('settings.sla.hoursValue', { count: SLA_TARGETS[p].response }, SLA_TARGETS[p].response) }}</td>
                    <td class="px-4 py-3 text-body">{{ t('settings.sla.hoursValue', { count: SLA_TARGETS[p].resolution }, SLA_TARGETS[p].resolution) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="mt-6 rounded-xl border border-themed p-5">
              <h4 class="flex items-center gap-2 text-sm font-semibold text-heading">
                <IconBase name="clock" :size="16" /> {{ t('settings.sla.businessHours') }}
              </h4>
              <p class="mt-1 text-sm text-muted">{{ t('settings.sla.businessHoursValue') }}</p>
            </div>
          </div>
        </template>

        <!-- Queues -->
        <template #tab-2>
          <div class="space-y-6">
            <div>
              <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('settings.queues.teams') }}</h4>
              <ul class="space-y-2">
                <li v-for="tm in TEAMS" :key="tm.id" class="flex items-center gap-3 rounded-xl border border-themed p-3">
                  <span class="h-3 w-3 rounded-full" :style="{ backgroundColor: tm.color }" />
                  <span class="flex-1 text-sm font-medium text-heading">{{ t(`teams.${tm.nameKey}`) }}</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('settings.queues.categories') }}</h4>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="c in CATEGORIES"
                  :key="c.id"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-sm text-body"
                >
                  <IconBase :name="c.icon" :size="14" /> {{ t(`categories.${c.nameKey}`) }}
                </span>
              </div>
            </div>
          </div>
        </template>

        <!-- Notifications -->
        <template #tab-3>
          <div class="max-w-xl">
            <div
              v-for="k in (['newTicket', 'assigned', 'slaBreach', 'csat'] as const)"
              :key="k"
              class="flex items-center justify-between border-b border-themed py-4 last:border-0"
            >
              <div>
                <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${k}`) }}</p>
                <p class="text-xs text-muted">{{ t(`settings.notifications.${k}Desc`) }}</p>
              </div>
              <SwitchToggle v-model="notif[k]" />
            </div>
            <button
              type="button"
              class="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
              @click="ui.notifySuccess(t('settings.notifications.saved'))"
            >
              {{ t('common.save') }}
            </button>
          </div>
        </template>
      </Tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Form } from 'vee-validate'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES, PRIORITIES, SLA_TARGETS, TEAMS } from '@/data/catalog'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import Avatar from '@/components/ui/Avatar.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'
import PriorityPill from '@/components/hd/PriorityPill.vue'
import FormField from '@/components/ui/FormField.vue'

const { t } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()
const user = computed(() => auth.user)

const tab = ref(0)
const notif = ref({ newTicket: true, assigned: true, slaBreach: true, csat: false })

const tabItems = computed<TabItem[]>(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.sla'), icon: 'shield-check' },
  { label: t('settings.tabs.queues'), icon: 'layers' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
])

const profileInitial = computed(() => ({
  name: user.value?.name ?? '',
  email: user.value?.email ?? '',
  role: user.value?.role ?? '',
  team: user.value?.team ?? '',
}))

function onProfileSubmit(values: Record<string, any>) {
  auth.updateProfile(values)
  ui.notifySuccess(t('settings.profile.saved'))
}
</script>
