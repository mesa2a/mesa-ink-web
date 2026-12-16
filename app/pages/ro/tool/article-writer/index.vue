<template>
  <div class="writer-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'ツール一覧', to: '/ro/tool' }, { text: '記事作成アシスタント' }]" />
    </div>

    <header class="writer-hero">
      <div class="hero-copy">
        <span class="hero-kicker"><Sparkles :size="15" /> WRITING DESK</span>
        <h1>記事作成アシスタント</h1>
        <p v-if="existing">記事を選んで、ルーズリーフの状態だけを変更できます。</p>
        <p v-else>書くことだけに集中して、ブログで使えるMarkdownをすぐに完成させられます。</p>
      </div>
      <div v-if="!existing" class="save-state" aria-live="polite">
        <CloudCheck :size="17" /> 下書きは自動保存されます
      </div>
    </header>

    <main class="writer-shell">
      <div class="writer-modes" role="group" aria-label="作業の切り替え">
        <button type="button" :aria-pressed="!existing" @click="existing = false">
          <PencilLine :size="16" /> 新規記事・下書き
        </button>
        <button type="button" :aria-pressed="existing" @click="existing = true">
          <NotebookPen :size="16" /> 既存記事の用紙
        </button>
      </div>

      <ExistingArticlePaper v-if="existing" />
      <section v-if="!existing" class="meta-panel" aria-labelledby="article-settings-title">
        <div class="panel-heading">
          <div>
            <span class="step-label">STEP 1</span>
            <h2 id="article-settings-title">記事の基本情報</h2>
          </div>
          <button class="text-button danger" type="button" @click="resetDraft">
            <RotateCcw :size="15" /> 最初から
          </button>
        </div>

        <div class="meta-grid">
          <label class="field field-wide">
            <span>タイトル <b>必須</b></span>
            <input v-model="draft.title" type="text" maxlength="100" placeholder="例：新装備を実際に試してみました" />
          </label>

          <label class="field field-wide">
            <span>記事の説明</span>
            <input v-model="draft.description" type="text" maxlength="160" placeholder="一覧や検索結果に表示される短い紹介文" />
            <small>{{ draft.description.length }}/160文字</small>
          </label>

          <label class="field">
            <span>公開日</span>
            <input v-model="draft.createdAt" type="date" />
          </label>

          <label class="field">
            <span>記事番号</span>
            <input v-model.number="draft.articleNumber" type="number" min="1" step="1" inputmode="numeric" />
          </label>

          <label class="field field-wide">
            <span>タグ</span>
            <input v-model="draft.tags" type="text" placeholder="装備, 攻略, プレイ日記" />
            <small>カンマまたは読点で区切ります</small>
          </label>

          <label class="field field-wide">
            <span>アイキャッチ画像</span>
            <input v-model="draft.eyecatch" type="text" placeholder="/eyecatch/example.jpg または https://..." />
          </label>

          <RoPaperPicker v-model="draft.paperCondition" />
        </div>
      </section>

      <section v-if="!existing" class="compose-panel" aria-labelledby="compose-title">
        <div class="panel-heading compose-heading">
          <div>
            <span class="step-label">STEP 2</span>
            <h2 id="compose-title">本文を書く</h2>
          </div>
          <div class="article-stats" aria-label="記事の統計">
            <span>{{ bodyCharacterCount.toLocaleString() }}文字</span>
            <span>約{{ readingMinutes }}分</span>
          </div>
        </div>

        <div class="mobile-tabs" role="tablist" aria-label="編集表示の切り替え">
          <button :class="{ active: mobileView === 'edit' }" type="button" role="tab" @click="mobileView = 'edit'">
            <PencilLine :size="16" /> 編集
          </button>
          <button :class="{ active: mobileView === 'preview' }" type="button" role="tab" @click="mobileView = 'preview'">
            <Eye :size="16" /> プレビュー
          </button>
        </div>

        <div class="compose-grid">
          <div class="editor-pane" :class="{ 'mobile-hidden': mobileView !== 'edit' }">
            <div class="toolbar" aria-label="Markdown書式ツール">
              <button type="button" title="見出し2" @click="insertMarkdown('## ', '', '見出し')"><Heading2 :size="17" /><span>見出し</span></button>
              <button type="button" title="太字" @click="insertMarkdown('**', '**', '大事な言葉')"><Bold :size="17" /><span>太字</span></button>
              <button type="button" title="箇条書き" @click="insertMarkdown('- ', '', '項目')"><List :size="17" /><span>リスト</span></button>
              <button type="button" title="リンク" @click="insertMarkdown('[', '](https://)', 'リンク名')"><Link2 :size="17" /><span>リンク</span></button>
              <button type="button" title="会話" @click="insertDialog"><MessageCircle :size="17" /><span>会話</span></button>
              <button class="outline-button" type="button" @click="insertOutline"><WandSparkles :size="17" /><span>構成テンプレート</span></button>
            </div>
            <textarea
              ref="bodyEditor"
              v-model="draft.body"
              aria-label="記事本文（Markdown）"
              spellcheck="true"
              placeholder="ここから本文を書きはじめます。\n\n「構成テンプレート」を押すと、記事の骨組みをすぐに作れます。"
              @keydown.tab.prevent="insertTab"
            />
          </div>

          <ArticleWriterPreview
            :paper-condition="draft.paperCondition"
            :mobile-hidden="mobileView !== 'preview'"
            :eyecatch="draft.eyecatch"
            :image-load-failed="imageLoadFailed"
            :formatted-created-at="formattedCreatedAt"
            :parsed-tags="parsedTags"
            :title="draft.title"
            :description="draft.description"
            :body="draft.body"
            @image-error="onPreviewImageError"
          />
        </div>
      </section>

      <section v-if="!existing" class="export-panel" aria-labelledby="export-title">
        <div class="export-copy">
          <span class="step-label">STEP 3</span>
          <h2 id="export-title">できあがった記事を保存</h2>
          <p><code>{{ articleFileName }}</code> として <code>content/ro/blog</code> に置くだけで公開準備が完了します。</p>
        </div>
        <div class="export-actions">
          <button class="secondary-action" type="button" :disabled="!canExport" @click="copyMarkdown">
            <component :is="copyState === 'copied' ? Check : Copy" :size="18" />
            {{ copyState === 'copied' ? 'コピーしました' : 'Markdownをコピー' }}
          </button>
          <button class="primary-action" type="button" :disabled="!canExport" @click="downloadMarkdown">
            <Download :size="18" /> .mdをダウンロード
          </button>
        </div>
      </section>
    </main>

    <div class="toast" :class="{ visible: notice }" role="status" aria-live="polite">{{ notice }}</div>
  </div>
</template>

<script setup lang="ts">
import {
  Bold,
  Check,
  CloudCheck,
  Copy,
  Download,
  Eye,
  Heading2,
  Link2,
  List,
  MessageCircle,
  NotebookPen,
  PencilLine,
  RotateCcw,
  Sparkles,
  WandSparkles,
} from 'lucide-vue-next'
import {
  createArticleFileName,
  createArticleMarkdown,
  parseArticleTags,
  type ArticleDraft,
} from '~/utils/articleDraft'
import { DEFAULT_RO_PAPER_CONDITION, normalizeRoPaperCondition } from '~/utils/roPaper'

definePageMeta({
  layout: 'game',
  viewTransition: 'always',
})

useGameMeta({
  title: '記事作成アシスタント',
  description: 'プレビューを見ながらブログ記事を書き、Nuxt Content用のMarkdownを作成できるツールです。',
  path: '/ro/tool/article-writer',
})

const today = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())

const { data: latestArticle } = await useAsyncData('article-writer-latest-number', async () => {
  const articles = await queryCollection('roBlog')
    .select('article_number')
    .order('article_number', 'DESC')
    .limit(1)
    .all()
  return articles[0] ?? null
})

const defaultDraft = (): ArticleDraft => ({
  title: '',
  description: '',
  createdAt: today,
  updatedAt: '',
  tags: '',
  eyecatch: '',
  paperCondition: DEFAULT_RO_PAPER_CONDITION,
  articleNumber: (latestArticle.value?.article_number ?? 0) + 1,
  body: '',
})

const sanitizeDraft = (value: unknown): ArticleDraft => {
  const fallback = defaultDraft()
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback
  const stored = value as Partial<ArticleDraft>
  return {
    title: typeof stored.title === 'string' ? stored.title : fallback.title,
    description: typeof stored.description === 'string' ? stored.description : fallback.description,
    createdAt: typeof stored.createdAt === 'string' ? stored.createdAt : fallback.createdAt,
    updatedAt: typeof stored.updatedAt === 'string' ? stored.updatedAt : fallback.updatedAt,
    tags: typeof stored.tags === 'string' ? stored.tags : fallback.tags,
    eyecatch: typeof stored.eyecatch === 'string' ? stored.eyecatch : fallback.eyecatch,
    paperCondition: normalizeRoPaperCondition(stored.paperCondition),
    articleNumber: Number.isFinite(Number(stored.articleNumber)) ? Number(stored.articleNumber) : fallback.articleNumber,
    body: typeof stored.body === 'string' ? stored.body : fallback.body,
  }
}

const { data: draft, clear: clearStoredDraft, loadFromStorage } = useLocalStorage<ArticleDraft>(
  'ro-mesa-article-draft',
  defaultDraft(),
  { debounce: 450, sanitize: sanitizeDraft, version: 1 }
)

const existing = ref(false)
const bodyEditor = ref<HTMLTextAreaElement | null>(null)
const mobileView = ref<'edit' | 'preview'>('edit')
const copyState = ref<'idle' | 'copied'>('idle')
const notice = ref('')
const imageLoadFailed = ref(false)
let noticeTimer: ReturnType<typeof setTimeout> | undefined

const parsedTags = computed(() => parseArticleTags(draft.value.tags))
const articleFileName = computed(() => createArticleFileName(draft.value.createdAt))
const markdown = computed(() => createArticleMarkdown(draft.value))
const bodyCharacterCount = computed(() => draft.value.body.replace(/\s/g, '').length)
const readingMinutes = computed(() => bodyCharacterCount.value ? Math.max(1, Math.ceil(bodyCharacterCount.value / 500)) : 0)
const canExport = computed(() => Boolean(draft.value.title.trim() && draft.value.body.trim()))
const formattedCreatedAt = computed(() => {
  const [year, month, day] = draft.value.createdAt.split('-')
  return year && month && day ? `${year}.${month}.${day}` : '公開日未設定'
})

watch(() => draft.value.eyecatch, () => { imageLoadFailed.value = false })

onMounted(loadFromStorage)

const showNotice = (message: string) => {
  notice.value = message
  if (noticeTimer) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 2400)
}

const replaceSelection = (before: string, after: string, fallback: string) => {
  const editor = bodyEditor.value
  if (!editor) return
  const start = editor.selectionStart
  const end = editor.selectionEnd
  const selection = draft.value.body.slice(start, end) || fallback
  draft.value.body = `${draft.value.body.slice(0, start)}${before}${selection}${after}${draft.value.body.slice(end)}`
  nextTick(() => {
    editor.focus()
    editor.setSelectionRange(start + before.length, start + before.length + selection.length)
  })
}

const insertMarkdown = (before: string, after: string, fallback: string) => replaceSelection(before, after, fallback)

const insertTab = () => replaceSelection('  ', '', '')

const insertDialog = () => {
  replaceSelection(
    '::character-dialog{character="cd" emotion="normal" position="right"}\n',
    '\n::',
    'ここにセリフを書きます。'
  )
}

const insertOutline = () => {
  const template = `はじめに、今回のテーマを取り上げた理由や結論を短く書きます。

## この記事でわかること

- ポイント1
- ポイント2
- ポイント3

## 実際に試したこと

使ったものや手順を、順番に書きます。

## わかったこと

結果と、そこから気づいたことを書きます。

## まとめ

いちばん伝えたいことを短く振り返ります。`

  draft.value.body = draft.value.body.trim()
    ? `${draft.value.body.trim()}\n\n${template}`
    : template
  showNotice('記事の構成を追加しました')
  nextTick(() => bodyEditor.value?.focus())
}

const copyWithFallback = async (value: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = value
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}

const copyMarkdown = async () => {
  try {
    await copyWithFallback(markdown.value)
    copyState.value = 'copied'
    showNotice('Markdownをクリップボードにコピーしました')
    setTimeout(() => { copyState.value = 'idle' }, 2200)
  } catch {
    showNotice('コピーできませんでした。もう一度お試しください')
  }
}

const downloadMarkdown = () => {
  if (!canExport.value) return
  const blob = new Blob([markdown.value], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = articleFileName.value
  anchor.click()
  URL.revokeObjectURL(url)
  showNotice(`${articleFileName.value} をダウンロードしました`)
}

const resetDraft = () => {
  if ((draft.value.title || draft.value.body) && !window.confirm('保存中の下書きを消して、最初から作成しますか？')) return
  clearStoredDraft()
  draft.value = defaultDraft()
  mobileView.value = 'edit'
  showNotice('新しい下書きを用意しました')
}

const onPreviewImageError = () => {
  imageLoadFailed.value = true
}

onBeforeUnmount(() => {
  if (noticeTimer) clearTimeout(noticeTimer)
})
</script>

<style lang="scss">
@use '~/assets/css/article-writer.scss';
</style>
