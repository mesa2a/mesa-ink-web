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
      <div v-if="body.trim()" class="draft-preview-content">
        <MDC v-slot="{ body: parsed, data }" :value="body">
          <MDCRenderer v-if="parsed" :body="parsed" :data="data" :components="previewComponents" />
        </MDC>
      </div>
      <div v-else class="preview-empty">
        <FileText :size="32" />
        <p>左のエディターに入力すると<br />ここにプレビューが表示されます。</p>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, type AsyncComponentLoader, type Component, type DefineComponent } from 'vue'
import { Eye, FileText } from 'lucide-vue-next'
import { DEFAULT_RO_PAPER_CONDITION, type RoPaperCondition } from '~/utils/roPaper'

// MDCは記事中の属性から各部品に必要なpropsを渡す。
const previewBlock = (load: AsyncComponentLoader<Component>) => defineAsyncComponent(load) as DefineComponent
const previewComponents = {
  'character-dialog': previewBlock(() => import('~/components/content/CharacterDialog.vue')),
  'cardinal-survey-dashboard': previewBlock(() => import('~/components/content/CardinalSurveyDashboard.vue')),
  table: previewBlock(() => import('~/components/content/ProseTable.vue')),
}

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
