<!-- components/ro/ArticleWriterPreview.vue -->
<template>
  <div class="preview-pane" :class="{ 'mobile-hidden': mobileHidden }">
    <div class="preview-bar">
      <span><Eye :size="15" /> プレビュー</span>
      <span class="preview-note">実際の表示に近い見た目です</span>
    </div>
    <article class="preview-paper article-notebook" :data-paper="paperCondition">
      <div v-if="eyecatch" class="preview-eyecatch">
        <img :src="eyecatch" alt="" @error="emit('image-error')" />
        <span v-if="imageLoadFailed">画像を読み込めませんでした</span>
      </div>
      <div class="preview-meta">
        <time>{{ formattedCreatedAt }}</time>
        <span v-for="tag in parsedTags" :key="tag">#{{ tag }}</span>
      </div>
      <h1>{{ title || '記事タイトル' }}</h1>
      <p v-if="description" class="preview-description">{{ description }}</p>
      <div v-if="body.trim()" class="draft-preview-content content_doc">
        <MDC :value="body" />
      </div>
      <div v-else class="preview-empty">
        <FileText :size="32" />
        <p>左のエディターに入力すると<br />ここにプレビューが表示されます。</p>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { Eye, FileText } from 'lucide-vue-next'
import { DEFAULT_RO_PAPER_CONDITION, type RoPaperCondition } from '~/utils/roPaper'

withDefaults(defineProps<{
  paperCondition?: RoPaperCondition
  mobileHidden: boolean
  eyecatch: string
  imageLoadFailed: boolean
  formattedCreatedAt: string
  parsedTags: string[]
  title: string
  description: string
  body: string
}>(), { paperCondition: DEFAULT_RO_PAPER_CONDITION })

const emit = defineEmits<{
  'image-error': []
}>()
</script>
