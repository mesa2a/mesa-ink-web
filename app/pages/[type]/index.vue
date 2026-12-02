<!-- pages/[type]/index.vue -->
<template>
  <ArticleLinksList :type="type" />
</template>

<script setup>
import { useRoute } from 'vue-router'
import { createError } from '#app'

const route = useRoute()
const validTypes = ['article']
const type = route.params.type  // get the “type” from the URL

// 404 for anything but /article
if (!validTypes.includes(type)) {
  throw createError({
    statusCode: 404,
    message: 'ページが見つかりません',
    fatal: true
  })
}

useHead({
  title: '連載一覧 | めされよ！',
  meta: [
    { name: 'description', content: 'ITことば帖、IT語源ものがたり、セキュリティ事件簿、CSSアニメ図鑑。めされよ！の4つの連載の入口です。' }
  ]
})
</script>

<style scoped>
/* （必要に応じて） */
</style>
