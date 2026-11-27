<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('kb.title') }}</h1>
      <p class="mt-2 text-sm text-muted">{{ t('kb.subtitle') }}</p>
      <div class="mt-6">
        <KbSearchHero :initial="query" controlled @search="query = $event" />
      </div>
    </div>

    <div class="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-4">
      <!-- Category sidebar -->
      <aside class="lg:col-span-1">
        <h3 class="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('kb.categories') }}</h3>
        <ul class="space-y-1">
          <li>
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition"
              :class="!cat ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'"
              @click="cat = ''"
            >
              <IconBase name="grid" :size="16" /> {{ t('kb.allCategories') }}
            </button>
          </li>
          <li v-for="c in CATEGORIES" :key="c.id">
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition"
              :class="cat === c.id ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'"
              @click="cat = c.id"
            >
              <IconBase :name="c.icon" :size="16" /> {{ t(`categories.${c.nameKey}`) }}
            </button>
          </li>
        </ul>
      </aside>

      <!-- Results -->
      <div class="lg:col-span-3">
        <p class="mb-4 text-sm text-muted">
          <template v-if="cat">{{ t(`categories.${getCategory(cat).nameKey}`) }} · </template>
          {{ t('kb.resultsCount', { count: results.length }, results.length) }}
        </p>
        <div v-if="results.length === 0" class="surface-card rounded-2xl border">
          <EmptyState icon="search" :title="t('kb.noResultsTitle')" :description="t('kb.noResultsDesc')" />
        </div>
        <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ArticleCard v-for="a in results" :key="a.id" :article="a" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useKbStore } from '@/stores/kb'
import { CATEGORIES, getCategory } from '@/data/catalog'
import { searchArticles } from '@/data/query'
import KbSearchHero from '@/components/hd/KbSearchHero.vue'
import ArticleCard from '@/components/hd/ArticleCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('kb.title'))

const route = useRoute()
const router = useRouter()
const kb = useKbStore()

const query = ref((route.query.q as string) ?? '')
const cat = ref((route.query.cat as string) ?? '')

watch([query, cat], () => {
  const q: Record<string, string> = {}
  if (query.value) q.q = query.value
  if (cat.value) q.cat = cat.value
  router.replace({ query: q })
})

const results = computed(() => {
  let out = kb.articles.filter((a) => a.published)
  if (cat.value) out = out.filter((a) => a.categoryId === cat.value)
  out = searchArticles(out, query.value)
  return out
})
</script>
