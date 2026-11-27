<template>
  <div v-if="!article" class="mx-auto max-w-3xl px-4 py-20">
    <EmptyState icon="file-text" :title="t('kb.notFoundTitle')" :description="t('kb.notFoundDesc')">
      <template #action>
        <RouterLink to="/kb" class="inline-flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white">
          {{ t('kb.backToKb') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
    <Breadcrumb
      :items="[
        { label: t('kb.title'), href: '/kb', icon: 'help' },
        { label: t(`categories.${cat.nameKey}`), href: `/kb?cat=${cat.id}` },
        { label: article.title },
      ]"
    />

    <article class="mt-6">
      <span class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        <IconBase :name="cat.icon" :size="12" /> {{ t(`categories.${cat.nameKey}`) }}
      </span>
      <h1 class="mt-4 text-3xl font-bold text-heading">{{ article.title }}</h1>
      <p class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span class="inline-flex items-center gap-1"><IconBase name="user" :size="13" /> {{ article.author }}</span>
        <span class="inline-flex items-center gap-1"><IconBase name="clock" :size="13" /> {{ t('kb.updatedOn', { date: formatDate(article.updatedAt, locale) }) }}</span>
        <span class="inline-flex items-center gap-1"><IconBase name="eye" :size="13" /> {{ article.views.toLocaleString() }}</span>
      </p>

      <div class="mt-8 space-y-4 text-[15px] leading-relaxed text-body">
        <p v-for="(para, i) in article.body.split('\n\n')" :key="i">{{ para }}</p>
      </div>
    </article>

    <!-- Helpful vote -->
    <div class="surface-card mt-10 flex flex-col items-center gap-4 rounded-2xl border p-6 text-center">
      <p class="text-sm font-semibold text-heading">{{ t('kb.wasHelpful') }}</p>
      <p v-if="myVote" class="text-sm text-success-600">{{ t('kb.voteThanks') }}</p>
      <div v-else class="flex gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-lg border border-themed px-5 py-2.5 text-sm font-medium text-body transition hover:border-success-300 hover:text-success-600"
          @click="kb.vote(article.id, 'up')"
        >
          <IconBase name="thumbs-up" :size="16" /> {{ t('kb.yes') }}
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-lg border border-themed px-5 py-2.5 text-sm font-medium text-body transition hover:border-error-300 hover:text-error-600"
          @click="kb.vote(article.id, 'down')"
        >
          <IconBase name="thumbs-down" :size="16" /> {{ t('kb.no') }}
        </button>
      </div>
      <p class="text-xs text-muted">
        {{ t('kb.helpfulStats', { helpful: article.helpful, total: article.helpful + article.notHelpful }) }}
      </p>
    </div>

    <!-- Related -->
    <section v-if="related.length > 0" class="mt-12">
      <h2 class="mb-4 text-lg font-bold text-heading">{{ t('kb.related') }}</h2>
      <div class="surface-card divide-y divide-themed rounded-2xl border">
        <ArticleCard v-for="a in related" :key="a.id" :article="a" compact />
      </div>
    </section>

    <div class="mt-10 rounded-2xl border border-dashed border-themed p-5 text-center">
      <p class="text-sm text-muted">{{ t('kb.stillNeedHelp') }}</p>
      <RouterLink to="/abrir-chamado" class="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">
        <IconBase name="plus" :size="16" /> {{ t('home.openTicket') }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useKbStore } from '@/stores/kb'
import { getCategory } from '@/data/catalog'
import { relatedArticles } from '@/data/query'
import { formatDate } from '@/lib/format'
import Breadcrumb from '@/components/ui/Breadcrumb.vue'
import ArticleCard from '@/components/hd/ArticleCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
const route = useRoute()
const kb = useKbStore()

const slug = computed(() => route.params.slug as string)
const article = computed(() => kb.articles.find((a) => a.slug === slug.value))

usePageTitle(() => article.value?.title)

const cat = computed(() => getCategory(article.value?.categoryId ?? ''))
const related = computed(() => (article.value ? relatedArticles(kb.articles, article.value) : []))
const myVote = computed(() => (article.value ? kb.voted[article.value.id] : undefined))

let viewed: number | null = null
watch(
  article,
  (a) => {
    if (a && viewed !== a.id) {
      viewed = a.id
      kb.registerView(a.id)
    }
  },
  { immediate: true }
)
</script>
