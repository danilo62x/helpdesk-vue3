<template>
  <div
    class="rounded-2xl border p-4 transition"
    :class="
      mode === 'note'
        ? 'border-warning-300 bg-warning-50/50 dark:border-warning-500/30 dark:bg-warning-500/5'
        : 'surface-card'
    "
  >
    <div class="mb-3 flex items-center justify-between">
      <div class="flex gap-1 rounded-lg border border-themed p-0.5">
        <button
          type="button"
          class="rounded-md px-3 py-1.5 text-xs font-medium transition"
          :class="mode === 'reply' ? 'bg-brand-500 text-white' : 'text-muted hover:text-body'"
          @click="mode = 'reply'"
        >
          {{ t('ticketDetail.reply') }}
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition"
          :class="mode === 'note' ? 'bg-warning-500 text-white' : 'text-muted hover:text-body'"
          @click="mode = 'note'"
        >
          <IconBase name="lock" :size="12" /> {{ t('ticketDetail.note') }}
        </button>
      </div>

      <div ref="menuRef" class="relative">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="macroOpen = !macroOpen"
        >
          <IconBase name="zap" :size="14" /> {{ t('ticketDetail.macros') }}
          <IconBase name="chevron-down" :size="12" />
        </button>
        <div
          v-if="macroOpen"
          class="surface-card absolute right-0 z-20 mt-2 w-72 rounded-xl border py-1 shadow-theme-lg"
        >
          <button
            v-for="macro in MACROS"
            :key="macro.id"
            type="button"
            class="block w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="insertMacro(macro.bodyKey)"
          >
            <span class="font-medium text-heading">{{ t(`macros.${macro.titleKey}.title`) }}</span>
            <span class="mt-0.5 line-clamp-1 block text-xs text-muted">{{ t(`macros.${macro.bodyKey}.body`) }}</span>
          </button>
        </div>
      </div>
    </div>

    <textarea
      v-model="body"
      :rows="4"
      :placeholder="mode === 'reply' ? t('ticketDetail.replyPlaceholder') : t('ticketDetail.notePlaceholder')"
      class="w-full resize-none rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted focus-ring"
    />

    <div class="mt-3 flex items-center justify-between">
      <div class="flex items-center gap-2 text-muted">
        <button
          type="button"
          class="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
          :aria-label="t('ticketDetail.attach')"
        >
          <IconBase name="package" :size="18" />
        </button>
      </div>
      <button
        type="button"
        :disabled="!body.trim()"
        class="inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
        :class="mode === 'note' ? 'bg-warning-500 hover:bg-warning-600' : 'bg-brand-500 hover:bg-brand-600'"
        @click="send"
      >
        <IconBase :name="mode === 'note' ? 'lock' : 'arrow-right'" :size="16" />
        {{ mode === 'reply' ? t('ticketDetail.send') : t('ticketDetail.addNote') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { MACROS } from '@/data/catalog'

const emit = defineEmits<{
  (e: 'reply', body: string): void
  (e: 'note', body: string): void
}>()

const { t } = useI18n()

type Mode = 'reply' | 'note'
const mode = ref<Mode>('reply')
const body = ref('')
const macroOpen = ref(false)
const menuRef = ref<HTMLElement | null>(null)

function insertMacro(bodyKey: string) {
  const text = t(`macros.${bodyKey}.body`)
  body.value = body.value ? `${body.value}\n\n${text}` : text
  macroOpen.value = false
}

function send() {
  const text = body.value.trim()
  if (!text) return
  if (mode.value === 'reply') emit('reply', text)
  else emit('note', text)
  body.value = ''
}

function onClickOutside(e: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) macroOpen.value = false
}

onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))
</script>
