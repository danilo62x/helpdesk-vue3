<template>
  <div class="space-y-4">
    <template v-for="msg in messages" :key="msg.id">
      <div
        v-if="msg.kind === 'note'"
        class="rounded-2xl border border-warning-200 bg-warning-50/70 p-4 dark:border-warning-500/30 dark:bg-warning-500/10"
      >
        <div class="mb-1.5 flex items-center gap-2 text-xs">
          <IconBase name="lock" :size="13" class="text-warning-600" />
          <span class="font-semibold text-warning-700 dark:text-warning-500">{{ t('ticketDetail.internalNote') }}</span>
          <span class="text-muted">· {{ msg.authorName }} · {{ fromNow(msg.at, locale) }}</span>
        </div>
        <p class="whitespace-pre-line text-sm text-body">{{ msg.body }}</p>
      </div>

      <div v-else class="flex gap-3" :class="msg.authorType === 'agent' ? 'flex-row-reverse' : ''">
        <Avatar :src="msg.authorAvatar" :name="msg.authorName" size="sm" />
        <div class="max-w-[80%]" :class="msg.authorType === 'agent' ? 'items-end text-right' : ''">
          <div
            class="mb-1 flex items-center gap-2 text-xs text-muted"
            :class="msg.authorType === 'agent' ? 'flex-row-reverse' : ''"
          >
            <span class="font-medium text-heading">{{ msg.authorName }}</span>
            <span>{{ fromNow(msg.at, locale) }}</span>
            <span
              v-if="msg.authorType === 'agent'"
              class="rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
            >
              {{ t('ticketDetail.agentTag') }}
            </span>
          </div>
          <div
            class="rounded-2xl px-4 py-3 text-sm whitespace-pre-line"
            :class="
              msg.authorType === 'agent'
                ? 'rounded-tr-sm bg-brand-500 text-white'
                : 'surface-card rounded-tl-sm border text-body'
            "
          >
            {{ msg.body }}
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { fromNow } from '@/lib/format'
import type { TicketMessage } from '@/data/types'

defineProps<{ messages: TicketMessage[] }>()

const { t, locale } = useI18n()
</script>
