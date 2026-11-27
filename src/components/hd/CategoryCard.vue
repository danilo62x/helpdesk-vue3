<template>
  <RouterLink
    :to="`/kb?cat=${category.id}`"
    class="surface-card group flex items-start gap-4 rounded-2xl border p-5 transition hover:border-brand-300 hover:shadow-theme-md"
  >
    <span
      class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 transition group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/15"
    >
      <IconBase :name="category.icon" :size="22" />
    </span>
    <div>
      <h3 class="text-base font-semibold text-heading">{{ t(`categories.${category.nameKey}`) }}</h3>
      <p class="mt-0.5 text-sm text-muted">{{ t('kb.articleCount', { count }, count) }}</p>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import type { Category } from '@/data/types'

defineProps<{
  category: Category
  count: number
}>()

const { t } = useI18n()
</script>
