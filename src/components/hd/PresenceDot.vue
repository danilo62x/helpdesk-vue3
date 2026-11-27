<template>
  <span
    class="inline-block h-2.5 w-2.5 rounded-full"
    :class="online ? 'bg-success-500' : 'bg-gray-400'"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
defineProps<{ online: boolean }>()
</script>
