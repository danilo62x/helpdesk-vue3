<template>
  <form :class="compact ? 'w-full' : 'mx-auto w-full max-w-2xl'" @submit.prevent="submit">
    <div class="relative">
      <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
        <IconBase name="search" :size="20" />
      </span>
      <input
        v-model="q"
        :placeholder="t('kb.searchPlaceholder')"
        class="h-14 w-full rounded-2xl border border-themed bg-card-bg pl-12 pr-28 text-base text-body shadow-theme-sm outline-none surface-card focus:border-brand-300 focus-ring"
        @input="onInput"
      />
      <button
        type="submit"
        class="absolute right-2 top-1/2 flex h-10 -translate-y-1/2 items-center rounded-xl bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {{ t('common.search') }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    /** initial query value (e.g. when used on the /kb page) */
    initial?: string
    /** when true, the parent controls search via @search and no navigation happens */
    controlled?: boolean
    compact?: boolean
  }>(),
  { initial: '', controlled: false, compact: false }
)

const emit = defineEmits<{ (e: 'search', q: string): void }>()

const { t } = useI18n()
const router = useRouter()
const q = ref(props.initial)

function onInput() {
  if (props.controlled) emit('search', q.value)
}

function submit() {
  if (props.controlled) emit('search', q.value)
  else router.push(`/kb?q=${encodeURIComponent(q.value)}`)
}
</script>
