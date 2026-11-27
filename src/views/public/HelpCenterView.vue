<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden border-b border-themed bg-gradient-to-b from-brand-50 to-transparent dark:from-brand-500/10">
      <div class="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-28">
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">
          <IconBase name="headset" :size="14" /> {{ t('home.heroBadge') }}
        </span>
        <h1 class="mt-5 text-title-md font-bold text-heading sm:text-title-lg">{{ t('home.heroTitle') }}</h1>
        <p class="mx-auto mt-4 max-w-2xl text-base text-muted">{{ t('home.heroSubtitle') }}</p>
        <div class="mt-8">
          <KbSearchHero />
        </div>
        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <RouterLink to="/abrir-chamado" class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="plus" :size="16" /> {{ t('home.openTicket') }}
          </RouterLink>
          <RouterLink to="/acompanhar" class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed bg-card-bg px-5 text-sm font-medium text-body transition hover:bg-gray-50 surface-card dark:hover:bg-gray-800">
            <IconBase name="search" :size="16" /> {{ t('home.trackTicket') }}
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 class="text-2xl font-bold text-heading">{{ t('home.browseTitle') }}</h2>
      <p class="mt-1 text-sm text-muted">{{ t('home.browseSubtitle') }}</p>
      <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CategoryCard v-for="c in CATEGORIES" :key="c.id" :category="c" :count="articlesByCategory(published, c.id).length" />
      </div>
    </section>

    <!-- Popular articles -->
    <section class="border-t border-themed bg-card-bg/40">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold text-heading">{{ t('home.popularTitle') }}</h2>
            <p class="mt-1 text-sm text-muted">{{ t('home.popularSubtitle') }}</p>
          </div>
          <RouterLink to="/kb" class="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">
            {{ t('common.viewAll') }}
          </RouterLink>
        </div>
        <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ArticleCard v-for="a in popular" :key="a.id" :article="a" />
        </div>
      </div>
    </section>

    <!-- Contact CTA -->
    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="surface-card flex flex-col items-center gap-4 rounded-3xl border bg-brand-500 px-8 py-12 text-center text-white">
        <h2 class="text-2xl font-bold">{{ t('home.ctaTitle') }}</h2>
        <p class="max-w-lg text-sm text-white/80">{{ t('home.ctaSubtitle') }}</p>
        <div class="mt-2 flex flex-wrap justify-center gap-3">
          <RouterLink to="/abrir-chamado" class="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-brand-600 transition hover:bg-brand-50">
            <IconBase name="plus" :size="16" /> {{ t('home.openTicket') }}
          </RouterLink>
          <RouterLink to="/contato" class="inline-flex h-11 items-center gap-2 rounded-lg border border-white/40 px-5 text-sm font-medium text-white transition hover:bg-white/10">
            <IconBase name="mail" :size="16" /> {{ t('nav.contact') }}
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useKbStore } from '@/stores/kb'
import { CATEGORIES } from '@/data/catalog'
import { articlesByCategory } from '@/data/query'
import IconBase from '@/components/ui/IconBase.vue'
import KbSearchHero from '@/components/hd/KbSearchHero.vue'
import CategoryCard from '@/components/hd/CategoryCard.vue'
import ArticleCard from '@/components/hd/ArticleCard.vue'

const { t } = useI18n()
usePageTitle()

const kb = useKbStore()
const published = computed(() => kb.articles.filter((a) => a.published))
const popular = computed(() => [...published.value].sort((a, b) => b.views - a.views).slice(0, 6))
</script>
