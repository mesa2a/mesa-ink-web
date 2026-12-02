<template>
  <Teleport to="body">
    <Transition name="search-overlay">
      <div
        v-if="open"
        class="search-overlay"
        data-testid="search-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-overlay-title"
        @click.self="close"
      >
        <div ref="panelRef" class="search-overlay-panel">
          <div class="search-overlay-head">
            <h2 id="search-overlay-title">記事を探す</h2>
            <button
              type="button"
              class="search-overlay-close"
              aria-label="閉じる"
              @click="close"
            >
              <XIcon aria-hidden="true" />
            </button>
          </div>

          <form class="search-overlay-form" @submit.prevent="submitSearch">
            <SearchIcon class="search-overlay-icon" aria-hidden="true" />
            <input
              ref="inputRef"
              v-model="searchValue"
              type="search"
              name="search"
              autocomplete="off"
              maxlength="200"
              placeholder="クラウド、パスワード、API..."
              aria-label="記事を検索"
              role="combobox"
              aria-autocomplete="list"
              aria-controls="search-overlay-suggestions-listbox"
              :aria-expanded="open"
              :aria-activedescendant="activeSuggestionId"
              @keydown="handleSearchKeydown"
            >
          </form>

          <SearchSuggestions
            ref="suggestionsRef"
            id="search-overlay-suggestions-listbox"
            :model-value="searchValue"
            :visible="true"
            :popular-tags="popularTags"
            :show-history="true"
            :is-mobile="isMobile"
            @select-keyword="navigateByKeyword"
            @select-tag="navigateByKeyword"
            @select-history="navigateByHistory"
            @close="close"
          />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { navigateTo } from '#app'
import { SearchIcon, XIcon } from 'lucide-vue-next'
import { useFocusTrap } from '~/composables/useFocusTrap'

interface SearchHistoryItem {
  keyword: string
  tags: string[]
}

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
}>()

const searchValue = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const suggestionsRef = ref<{
  activeDescendantId: string | undefined
  selectedIndex: number
  handleKeydown: (event: KeyboardEvent) => void
} | null>(null)
const isMobile = ref(false)
const popularTags = ['クラウド', 'パスワード', 'API', 'ブラウザー', 'セキュリティ']

const { activate, deactivate } = useFocusTrap()
let previousBodyOverflow = ''

const restoreBodyScroll = () => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = previousBodyOverflow
}

const close = () => {
  restoreBodyScroll()
  deactivate()
  emit('update:open', false)
}

const updateViewport = () => {
  if (typeof window === 'undefined') return
  if (typeof window.matchMedia !== 'function') {
    isMobile.value = false
    return
  }
  isMobile.value = window.matchMedia('(max-width: 640px)').matches
}

const navigateWithTransition = async (to: string) => {
  close()
  await navigateTo(to)
}

const submitSearch = async () => {
  const keyword = searchValue.value.trim()
  if (!keyword) return
  await navigateByKeyword(keyword)
}

const navigateByKeyword = async (keyword: string) => {
  const safeKeyword = keyword.trim().slice(0, 200)
  if (!safeKeyword) return
  await navigateWithTransition(`/search?q=${encodeURIComponent(safeKeyword)}`)
}

const navigateByHistory = async (historyItem: SearchHistoryItem) => {
  const keyword = historyItem.keyword || historyItem.tags?.[0] || ''
  await navigateByKeyword(keyword)
}

const activeSuggestionId = computed(() => suggestionsRef.value?.activeDescendantId)

const handleSearchKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    suggestionsRef.value?.handleKeydown(event)
    return
  }

  if (event.key === 'Enter') {
    if ((suggestionsRef.value?.selectedIndex ?? -1) >= 0) {
      suggestionsRef.value?.handleKeydown(event)
    } else {
      event.preventDefault()
      void submitSearch()
    }
  }
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.open) {
    close()
  }
}

watch(() => props.open, async (isOpen) => {
  if (!isOpen) {
    restoreBodyScroll()
    deactivate()
    return
  }
  updateViewport()
  await nextTick()
  if (panelRef.value) {
    activate(panelRef.value)
  }
  previousBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  inputRef.value?.focus()
})

if (typeof window !== 'undefined') {
  updateViewport()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', updateViewport, { passive: true })
}

onBeforeUnmount(() => {
  if (typeof window === 'undefined') return
  restoreBodyScroll()
  deactivate()
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', updateViewport)
})
</script>

<style scoped>
.search-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000000;
  display: flex;
  justify-content: center;
  padding: 5.5rem 1rem 1rem;
  background: rgba(43, 37, 40, 0.22);
  backdrop-filter: blur(14px);
}

.search-overlay-panel {
  width: min(720px, 100%);
  max-height: min(680px, calc(100vh - 7rem));
  overflow: hidden;
  border: 1px solid rgba(225, 29, 72, 0.14);
  border-radius: 12px;
  background: rgba(255, 250, 247, 0.94);
}

.search-overlay-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1rem 0.5rem;
}

.search-overlay-head h2 {
  margin: 0;
  color: var(--color-text);
  font-size: 1.05rem;
  font-weight: 700;
}

.search-overlay-close {
  display: inline-flex;
  width: 2.25rem;
  height: 2.25rem;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 9999px;
  color: var(--color-text-light);
  background: rgba(225, 29, 72, 0.08);
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.search-overlay-close:hover {
  color: var(--color-primary);
  background: rgba(225, 29, 72, 0.13);
  transform: translateY(-1px);
}

.search-overlay-close svg {
  width: 1.15rem;
  height: 1.15rem;
}

.search-overlay-form {
  position: relative;
  margin: 0 1rem 1rem;
}

.search-overlay-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  width: 1.25rem;
  height: 1.25rem;
  color: var(--color-primary);
  transform: translateY(-50%);
}

.search-overlay-form input {
  width: 100%;
  min-height: 3.4rem;
  border: 1px solid rgba(148, 113, 113, 0.2);
  border-radius: 10px;
  background: white;
  color: var(--color-text);
  font-size: 1rem;
  font-weight: 600;
  outline: none;
  padding: 0.8rem 1rem 0.8rem 3rem;
}

.search-overlay-form input:focus {
  border-color: rgba(225, 29, 72, 0.45);
}

:deep(.search-suggestions) {
  position: static;
  max-height: min(430px, calc(100vh - 14rem));
  border: 0;
  border-top: 1px solid rgba(148, 113, 113, 0.12);
  border-radius: 0;
  box-shadow: none;
}

:deep(.search-suggestions.mobile) {
  position: static;
  max-height: calc(100vh - 14rem);
}

:deep(.section-title) {
  letter-spacing: 0;
  background: rgba(255, 241, 242, 0.55);
}

:deep(.suggestion-item),
:deep(.history-item) {
  transition: background-color 0.16s ease, transform 0.16s ease;
}

:deep(.suggestion-item:hover),
:deep(.history-item:hover) {
  transform: translateX(2px);
}

.search-overlay-enter-active,
.search-overlay-leave-active {
  transition: opacity 0.18s ease;
}

.search-overlay-enter-active .search-overlay-panel,
.search-overlay-leave-active .search-overlay-panel {
  transition: transform 0.22s ease, opacity 0.22s ease;
}

.search-overlay-enter-from,
.search-overlay-leave-to {
  opacity: 0;
}

.search-overlay-enter-from .search-overlay-panel,
.search-overlay-leave-to .search-overlay-panel {
  opacity: 0;
  transform: translateY(-12px) scale(0.98);
}

@media (max-width: 640px) {
  .search-overlay {
    align-items: flex-start;
    padding: 4.75rem 0.75rem 1rem;
  }

  .search-overlay-panel {
    max-height: calc(100vh - 6rem);
    border-radius: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .search-overlay-enter-active,
  .search-overlay-leave-active,
  .search-overlay-enter-active .search-overlay-panel,
  .search-overlay-leave-active .search-overlay-panel {
    transition: none;
  }
}
</style>
