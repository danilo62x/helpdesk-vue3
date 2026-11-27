<template>
  <RouterLink
    v-if="compact"
    :to="`/kb/${article.slug}`"
    class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-gray-50 dark:hover:bg-gray-800"
  >
    <IconBase name="file-text" :size="16" class="text-brand-500" />
    <span class="flex-1 font-medium text-body">{{ article.title }}</span>
    <IconBase name="chevron-right" :size="14" class="text-gray-400" />
  </RouterLink>

  <RouterLink
    v-else
    :to="`/kb/${article.slug}`"
    class="surface-card group flex flex-col rounded-2xl border p-5 transition hover:border-brand-300 hover:shadow-theme-md"
  >
    <span
      class="inline-flex items-center gap-1.5 self-start rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
    >
      <IconBase :name="cat.icon" :size="12" />
      {{ t(`categories.${cat.nameKey}`) }}
    </span>
    <h3 class="mt-3 text-base font-semibold text-heading group-hover:text-brand-600">{{ article.title }}</h3>
    <p class="mt-1.5 line-clamp-2 flex-1 text-sm text-muted">{{ article.excerpt }}</p>
    <div class="mt-4 flex items-center gap-4 text-xs text-muted">
      <span class="inline-flex items-center gap-1">
        <IconBase name="eye" :size="13" /> {{ article.views.toLocaleString() }}
      </span>
      <span class="inline-flex items-center gap-1">
        <IconBase name="check-circle" :size="13" /> {{ article.helpful }}
      </span>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { getCategory } from '@/data/catalog'
import type { Article } from '@/data/types'

const props = withDefaults(
  defineProps<{
    article: Article
    compact?: boolean
  }>(),
  { compact: false }
)

const { t } = useI18n()
const cat = computed(() => getCategory(props.article.categoryId))
</script>
