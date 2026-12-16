<template>
  <section class="paper-editor" aria-labelledby="existing-paper-title">
    <form class="meta-panel" @submit.prevent="save">
      <div class="panel-heading">
        <h2 id="existing-paper-title">既存記事のルーズリーフ</h2>
        <button type="button" class="text-button" :disabled="busy" @click="loadList">
          <RefreshCw :size="14" /> 再読込
        </button>
      </div>
      <label v-if="articles.length" class="field">
        <span>記事を選択</span>
        <select v-model="slug" :disabled="busy" @change="loadArticle">
          <optgroup v-for="group in groups" :key="group.label" :label="group.label">
            <option v-for="item in group.items" :key="item.slug" :value="item.slug">
              {{ item.createdAt }}　{{ item.title }}
            </option>
          </optgroup>
        </select>
      </label>
      <p v-else-if="!error && !loading">編集できる記事がありません。</p>
      <p v-if="loading" role="status">記事を読み込んでいます…</p>

      <template v-if="article">
        <div class="file-info">
          <span :class="{ archived: article.isArchived }">{{ article.isArchived ? '非公開' : '公開中' }}</span>
          <code>{{ article.slug }}.md</code>
        </div>
        <h3>{{ article.title }}</h3>
        <p class="current">保存済みの用紙　<strong>{{ labels[article.paperCondition] }}</strong></p>
        <RoPaperPicker v-model="paper" :disabled="busy" @update:model-value="saved = false" />
        <p class="hint">選択した記事のMarkdownに用紙の設定だけを保存します。本文・公開状態・更新日は変わりません。</p>
        <div class="paper-actions">
          <button class="secondary-action" type="reset" :disabled="busy || !changed" @click.prevent="resetPaper">
            <Undo2 :size="16" /> 元に戻す
          </button>
          <button class="primary-action" type="submit" :disabled="busy || !changed || !!error">
            <Save :size="16" /> {{ saving ? '保存中…' : '用紙を保存' }}
          </button>
        </div>
        <p v-if="!error" class="result" role="status">
          <template v-if="saved">「{{ labels[paper] }}」を保存しました。</template>
          <template v-else-if="changed">変更はまだ保存されていません。</template>
        </p>
      </template>
      <p v-if="error" role="alert">
        {{ error }}
        <button type="button" class="text-button" @click="loadList">最新の内容を読み込む</button>
      </p>
    </form>

    <ArticleWriterPreview
      v-if="article"
      :key="article.slug"
      :mobile-hidden="false"
      :paper-condition="paper"
      :eyecatch="article.eyecatch"
      :image-load-failed="imageFailed"
      :formatted-created-at="article.createdAt.replaceAll('-', '.')"
      :parsed-tags="article.tags"
      :title="article.title"
      :description="article.description"
      :body="article.body"
      @image-error="imageFailed = true"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { RefreshCw, Save, Undo2 } from 'lucide-vue-next'
import { DEFAULT_RO_PAPER_CONDITION, type RoPaperCondition } from '~/utils/roPaper'
import type { RoArticleDetail, RoArticleSummary } from '~~/server/lib/roPaperFiles'

const endpoint = '/api/ro/article-paper'
const labels: Record<RoPaperCondition, string> = { fresh: '新品', worn: '使い込み', tears: '涙の跡' }
const articles = shallowRef<RoArticleSummary[]>([])
const groups = computed(() => [
  { label: '公開中', items: articles.value.filter(item => !item.isArchived) },
  { label: '非公開', items: articles.value.filter(item => item.isArchived) },
].filter(group => group.items.length))
const slug = ref('')
const article = shallowRef<RoArticleDetail | null>(null)
const paper = ref<RoPaperCondition>(DEFAULT_RO_PAPER_CONDITION)
const loading = ref(false)
const saving = ref(false)
const saved = ref(false)
const imageFailed = ref(false)
const error = ref('')
const busy = computed(() => loading.value || saving.value)
const changed = computed(() => article.value && paper.value !== article.value.paperCondition)

function resetPaper() {
  if (article.value) paper.value = article.value.paperCondition
  saved.value = false
}

async function loadList() {
  loading.value = true
  error.value = ''
  article.value = null
  try {
    articles.value = await $fetch<RoArticleSummary[]>(endpoint)
    if (!articles.value.some(item => item.slug === slug.value)) {
      slug.value = groups.value[0]?.items[0]?.slug ?? ''
    }
    if (slug.value) await loadArticle()
  } catch {
    error.value = '記事一覧を取得できませんでした。ローカルの開発サーバーで開いてください。'
  } finally {
    loading.value = false
  }
}

async function loadArticle() {
  loading.value = true
  error.value = ''
  article.value = null
  imageFailed.value = false
  try {
    article.value = await $fetch<RoArticleDetail>(endpoint, { query: { slug: slug.value } })
    resetPaper()
  } catch {
    error.value = '記事を読み込めませんでした。ファイルの内容を確認してください。'
  } finally {
    loading.value = false
  }
}

async function save() {
  if (busy.value || !article.value || !changed.value || error.value) return
  saving.value = true
  const { slug, revision } = article.value
  try {
    article.value = await $fetch<RoArticleDetail>(endpoint, {
      method: 'POST', body: { slug, paperCondition: paper.value, revision },
    })
    saved.value = true
  } catch (cause) {
    error.value = (cause as { statusCode?: number }).statusCode === 409
      ? '編集中に記事が変更されたため、保存を中止しました。'
      : '保存できませんでした。記事の内容と書き込み権限を確認してください。'
  } finally {
    saving.value = false
  }
}

onMounted(loadList)
</script>

<style scoped>
.paper-editor {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  align-items: start;
  gap: 1rem;
  font-size: .86rem;
}
.panel-heading { gap: .5rem; }
.text-button { flex-shrink: 0; color: #98415e; }
.field select {
  width: 100%;
  min-width: 0;
  min-height: 2.9rem;
  padding: .6rem .75rem;
  border: 1px solid #dccdd1;
  border-radius: 8px;
  background: #fffdfb;
  color: #513d45;
  text-overflow: ellipsis;
}
.file-info, .paper-actions {
  display: flex;
  align-items: center;
  gap: .65rem;
}
.file-info { margin: .8rem 0; font-size: .76rem; color: #725d67; }
.file-info span {
  flex-shrink: 0;
  padding: .16rem .5rem;
  color: #416452;
  background: #e4f5eb;
  border-radius: 5px;
  font-weight: 700;
}
.file-info .archived { color: #79603d; background: #fff2d9; }
.file-info code, h3 { overflow-wrap: anywhere; }
h3 { color: #713e50; font-size: 1.08rem; font-weight: 700; line-height: 1.55; }
.current { margin: .5rem 0 1.35rem; color: #7a5f69; font-size: .8rem; }
.hint { color: #765e69; margin: 1rem 0; font-size: .8rem; line-height: 1.75; }
.paper-actions { justify-content: flex-end; border-top: 1px solid #f2e5e9; padding-top: 1rem; }
.result, [role="alert"] { margin-top: .8rem; font-size: .8rem; }
.result { color: #476857; min-height: 1.4em; text-align: right; }
[role="alert"] { color: #993455; }
.paper-editor :deep(.preview-pane) {
  border: 1px solid #e2d2ce;
  border-radius: 14px;
  overflow: auto;
  max-height: 72vh;
}
.paper-editor :deep(.preview-paper) { flex: none; }
.paper-editor :deep(.preview-bar) { position: sticky; top: 0; z-index: 3; }
@media (max-width: 1050px) {
  .paper-editor { grid-template-columns: minmax(0, 1fr); }
  .paper-editor :deep(.preview-pane) { max-height: none; }
}
@media (max-width: 600px) {
  .paper-actions button { flex: 1; min-width: 0; padding-inline: .3rem; }
}
</style>
