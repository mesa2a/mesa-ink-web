<template>
  <div class="smart-reading-compact">
    <!-- 1行レイアウト: モードボタン + メインボタン -->
    <div class="compact-row">
      <!-- モードセレクター（アイコンのみ） -->
      <div v-if="showModeSelector" class="compact-modes">
        <button
          v-for="mode in readingModes"
          :key="mode.id"
          @click="handleModeChange(mode.id)"
          class="compact-mode-btn"
          :class="{ active: currentMode === mode.id }"
          :title="mode.label"
          :aria-label="mode.label"
        >
          <component :is="mode.icon" class="compact-mode-icon" aria-hidden="true" />
        </button>
      </div>

      <!-- メインボタン -->
      <div class="button-wrapper">
        <NuxtLink
          :to="targetPath"
          class="compact-main-btn"
          :class="`button-status-${status}`"
          @mouseenter="showTooltip = true"
          @mouseleave="showTooltip = false"
        >
          <span class="compact-btn-icon"><component :is="buttonIcon" aria-hidden="true" /></span>
          <span class="compact-btn-text">{{ buttonText }}</span>

          <div v-if="status === 'progress'" class="progress-bar">
            <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
          </div>
        </NuxtLink>

        <!-- ツールチップ -->
        <Transition name="tooltip">
          <div v-if="showTooltip && lastReadTitle" class="tooltip">
            <div class="tooltip-content">
              <div class="tooltip-row">
                <span class="tooltip-label">前回:</span>
                <span class="tooltip-value">{{ lastReadTitle }}</span>
              </div>
              <div class="tooltip-row">
                <span class="tooltip-label">進捗:</span>
                <span class="tooltip-value">{{ readCount }}/{{ totalCount }}記事</span>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { BookOpenIcon, BookMarkedIcon, ListOrderedIcon, RotateCcwIcon, ShuffleIcon } from 'lucide-vue-next'
import { useCategoryProgress } from '~/composables/useCategoryProgress'

interface Props {
  articles: any[]
  category: string
  showModeSelector?: boolean
  currentMode?: 'sequential' | 'random' | 'review'
}

const props = withDefaults(defineProps<Props>(), {
  showModeSelector: false,
  currentMode: 'sequential'
})

const emit = defineEmits<{
  'mode-change': [mode: string]
}>()

// 進捗の読み書きは useCategoryProgress に一本化する
// （以前はこのコンポーネント専用の保存処理が重複実装されていた）
const {
  getCategoryProgress,
  getNextArticle,
  getLearningStatus,
  getProgressPercentage,
  setTotalArticles,
  loadProgress
} = useCategoryProgress()

const showTooltip = ref(false)

const categoryProgress = computed(() => getCategoryProgress(props.category))
const status = computed(() => getLearningStatus(props.category))
const progressPercentage = computed(() => getProgressPercentage(props.category))

// 読了数と総記事数
const readCount = computed(() => categoryProgress.value.readArticles.length)
const totalCount = computed(() => props.articles.length)

// ボタンアイコン（モード指定があればモードのアイコンを優先）
const buttonIcon = computed(() => {
  const mode = readingModes.find((m) => m.id === props.currentMode)
  if (mode && props.currentMode !== 'sequential') return mode.icon
  switch (status.value) {
    case 'new': return BookOpenIcon
    case 'progress': return BookMarkedIcon
    case 'complete': return RotateCcwIcon
    default: return BookOpenIcon
  }
})

// ボタンテキスト
const buttonText = computed(() => {
  switch (props.currentMode) {
    case 'random': return 'ランダムに読む'
    case 'review': return '復習する'
    default:
      switch (status.value) {
        case 'new': return '最初から読む'
        case 'progress': return `続きから読む (${readCount.value}/${totalCount.value})`
        case 'complete': return '復習する'
        default: return '最初から読む'
      }
  }
})

// 次に読む記事のパス
const targetPath = computed(() => {
  if (props.currentMode === 'random') {
    const unreadArticles = props.articles.filter(
      (a) => !categoryProgress.value.readArticles.includes(a.path)
    )
    const pool = unreadArticles.length > 0 ? unreadArticles : props.articles
    const randomIndex = Math.floor(Math.random() * pool.length)
    return pool[randomIndex]?.path || '#'
  } else if (props.currentMode === 'review') {
    return props.articles[0]?.path || '#'
  } else {
    const nextArticle = getNextArticle(props.category, props.articles)
    return nextArticle?.path || props.articles[0]?.path || '#'
  }
})

// 前回読んだ記事のタイトル
const lastReadTitle = computed(() => {
  if (!categoryProgress.value.lastReadPath) return null
  const lastArticle = props.articles.find((a) => a.path === categoryProgress.value.lastReadPath)
  return lastArticle?.title || null
})

// 読書モード
const readingModes = [
  { id: 'sequential', icon: ListOrderedIcon, label: '順番に読む' },
  { id: 'random', icon: ShuffleIcon, label: 'ランダム' },
  { id: 'review', icon: RotateCcwIcon, label: '復習モード' }
]

const handleModeChange = (mode: string) => {
  emit('mode-change', mode)
}

onMounted(() => {
  setTotalArticles(props.category, props.articles.length)
  loadProgress()
})
</script>

<style scoped lang="scss">
.smart-reading-compact {
  display: flex;
}

.compact-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--color-surface);
  border: 1px solid var(--tone-pink-line);
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-paper);
  padding: 4px;
}

/* モードセレクター（アイコンのみ） */
.compact-modes {
  display: flex;
  gap: 2px;
}

.compact-mode-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover {
    background: var(--tone-petal);
    color: var(--color-primary-dark);
    transform: scale(1.08);
  }

  &.active {
    background: var(--tone-petal);
    color: var(--color-primary);
  }
}

.compact-mode-icon {
  width: 1.1rem;
  height: 1.1rem;
  stroke-width: 2.2;
}


.button-wrapper {
  position: relative;
}

.compact-main-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 20px;
  color: white;
  text-decoration: none;
  border-radius: var(--radius-pill);
  font-weight: 700;
  font-size: 0.9rem;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease, filter 0.2s ease;
  position: relative;
  overflow: hidden;

  &:hover {
    filter: brightness(1.06);
    transform: translateY(-2px);
  }

  &:active {
    transform: scale(0.96);
  }

  &.button-status-new {
    background: var(--gradient-brand);
    box-shadow: 0 10px 20px -10px rgba(190, 18, 60, 0.7);
  }
  &.button-status-progress {
    background-color: var(--color-accent-dark);
    box-shadow: 0 10px 20px -10px rgba(217, 119, 6, 0.7);
  }
  &.button-status-complete {
    background-color: var(--color-success-dark);
    box-shadow: 0 10px 20px -10px rgba(5, 150, 105, 0.7);
  }
}

.compact-btn-icon {
  display: inline-flex;

  :deep(svg) {
    width: 1.05rem;
    height: 1.05rem;
    stroke-width: 2.2;
  }
}

.compact-btn-text {
  font-size: 0.9rem;
  white-space: nowrap;
}

/* プログレスバー */
.progress-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: 0 0 999px 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: rgba(255, 255, 255, 0.8);
  transition: width 0.3s ease;
}

/* ツールチップ */
.tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 6px;
  padding: 8px 12px;
  background-color: rgba(0, 0, 0, 0.85);
  color: white;
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  white-space: nowrap;
  z-index: 1000;

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-top-color: rgba(0, 0, 0, 0.85);
  }
}

.tooltip-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tooltip-row {
  display: flex;
  gap: 6px;
}

.tooltip-label {
  color: #9ca3af;
}

.tooltip-value {
  color: white;
  font-weight: 500;
}

.tooltip-enter-active,
.tooltip-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.tooltip-enter-from,
.tooltip-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(6px);
}

/* レスポンシブ */
@media (max-width: 640px) {
  .compact-main-btn {
    padding: 8px 14px;
  }

  .compact-btn-text {
    font-size: 0.82rem;
  }

  .tooltip {
    white-space: normal;
    max-width: 180px;
  }
}
</style>
