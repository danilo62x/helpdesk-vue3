<template>
  <Badge :color="PRIORITY_COLOR[priority]" :icon="ICON[priority]">
    {{ t(`priorities.${priority}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { PRIORITY_COLOR } from '@/data/catalog'
import type { TicketPriority } from '@/data/types'

defineProps<{ priority: TicketPriority }>()

const ICON: Record<TicketPriority, string> = {
  low: 'arrow-down',
  medium: 'minus',
  high: 'arrow-up',
  urgent: 'zap',
}

const { t } = useI18n()
</script>
