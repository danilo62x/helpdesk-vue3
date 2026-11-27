<template>
  <div class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-md font-bold text-heading">{{ t('about.title') }}</h1>
      <p class="mx-auto mt-4 max-w-2xl text-base text-muted">{{ t('about.subtitle') }}</p>
    </div>

    <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
      <div v-for="s in stats" :key="s.key" class="surface-card rounded-2xl border p-6 text-center">
        <p class="text-3xl font-bold text-brand-600">{{ s.value }}</p>
        <p class="mt-1 text-sm text-muted">{{ t(`about.stats.${s.key}`) }}</p>
      </div>
    </div>

    <div class="mt-16">
      <h2 class="text-2xl font-bold text-heading">{{ t('about.valuesTitle') }}</h2>
      <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div v-for="(v, i) in VALUES" :key="v" class="surface-card flex gap-4 rounded-2xl border p-5">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="VALUE_ICONS[i]" :size="20" />
          </span>
          <div>
            <h3 class="text-base font-semibold text-heading">{{ t(`about.values.${v}.title`) }}</h3>
            <p class="mt-1 text-sm text-muted">{{ t(`about.values.${v}.desc`) }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="surface-card mt-16 flex flex-col items-center gap-4 rounded-3xl border bg-brand-500 px-8 py-12 text-center text-white">
      <h2 class="text-2xl font-bold">{{ t('about.ctaTitle') }}</h2>
      <RouterLink to="/abrir-chamado" class="mt-2 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-brand-600 hover:bg-brand-50">
        <IconBase name="plus" :size="16" /> {{ t('home.openTicket') }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('about.title'))

const VALUE_ICONS = ['zap', 'shield-check', 'smile', 'message-circle']
const VALUES = ['speed', 'trust', 'empathy', 'clarity'] as const

const stats = [
  { value: '99.9%', key: 'uptime' },
  { value: '1h', key: 'response' },
  { value: '4.8/5', key: 'csat' },
  { value: '120k+', key: 'tickets' },
]
</script>
