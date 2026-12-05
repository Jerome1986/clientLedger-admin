<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const pageTitle = computed(() => {
  const title = route.meta.title
  return typeof title === 'string' ? title : '页面功能'
})
</script>

<template>
  <div>{{ pageTitle }}</div>
</template>
