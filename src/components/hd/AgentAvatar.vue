<template>
  <Avatar
    v-if="!showName"
    :src="agent.avatar"
    :name="agent.name"
    :size="size"
    :status="agent.online ? 'online' : 'offline'"
  />
  <div v-else class="flex items-center gap-2.5">
    <Avatar :src="agent.avatar" :name="agent.name" :size="size" :status="agent.online ? 'online' : 'offline'" />
    <div class="min-w-0">
      <p class="truncate text-sm font-medium text-heading">{{ agent.name }}</p>
      <p v-if="showRole" class="truncate text-xs text-muted">{{ agent.role }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import Avatar, { type AvatarSize } from '@/components/ui/Avatar.vue'
import type { Agent } from '@/data/types'

withDefaults(
  defineProps<{
    agent: Agent
    size?: AvatarSize
    showName?: boolean
    showRole?: boolean
  }>(),
  { size: 'sm', showName: false, showRole: false }
)
</script>
