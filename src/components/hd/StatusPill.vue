<template>
  <Badge :color="STATUS_COLOR[status]" dot>
    {{ t(`statuses.${status}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { STATUS_COLOR } from '@/data/catalog'
import type { TicketStatus } from '@/data/types'

defineProps<{ status: TicketStatus }>()

const { t } = useI18n()
</script>
