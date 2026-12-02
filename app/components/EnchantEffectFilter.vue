<!-- components/EnchantEffectFilter.vue -->
<!-- 効果での絞り込み入力（チップ＋サジェスト＋AND/OR）。スロット内検索・横断検索で共用。 -->
<template>
  <div ref="filterRoot" class="ef-filter" @focusout="onFocusOut">
    <div class="ef-input-wrap">
      <Search :size="15" class="ef-icon" aria-hidden="true" />
      <div v-if="terms.length > 0" class="ef-chips">
        <span v-for="(t, i) in terms" :key="`${t}-${i}`" class="ef-chip">
          <span>{{ t }}</span>
          <button type="button" class="ef-chip-x" :aria-label="`${t} を外す`" @click="remove(i)">
            <X :size="11" aria-hidden="true" />
          </button>
        </span>
      </div>
      <input
        :value="searchText"
        class="ef-input"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        :aria-expanded="hasVisibleSuggestions"
        :aria-controls="suggestionListId"
        :aria-activedescendant="activeSuggestionId"
        :placeholder="placeholder"
        :aria-label="ariaLabelledby ? undefined : ariaLabel"
        :aria-labelledby="ariaLabelledby"
        @input="onInput"
        @focus="openSuggestions"
        @compositionstart="isComposing = true"
        @compositionend="onCompositionEnd"
        @keydown.down.prevent="moveActiveSuggestion(1)"
        @keydown.up.prevent="moveActiveSuggestion(-1)"
        @keydown.enter.prevent="onEnter"
        @keydown.esc.prevent="closeSuggestions"
      >
    </div>
    <ul v-if="hasVisibleSuggestions" :id="suggestionListId" class="ef-suggest" role="listbox">
      <li v-for="(s, index) in suggestions" :key="s" role="presentation">
        <button
          :id="suggestionOptionId(index)"
          type="button"
          role="option"
          tabindex="-1"
          class="ef-suggest-item"
          :class="{ active: activeSuggestionIndex === index }"
          :aria-selected="activeSuggestionIndex === index"
          @mouseenter="activeSuggestionIndex = index"
          @mousedown.prevent
          @click="add(s)"
        >{{ s }}</button>
      </li>
    </ul>
    <div v-if="activeCount >= 2" class="ef-mode" role="group" aria-label="複数条件の検索方法">
      <span class="ef-mode-label">複数条件</span>
      <button type="button" class="ef-mode-btn" :class="{ active: mode === 'and' }" :aria-pressed="mode === 'and'" @click="emit('update:mode', 'and')">すべて含む</button>
      <button type="button" class="ef-mode-btn" :class="{ active: mode === 'or' }" :aria-pressed="mode === 'or'" @click="emit('update:mode', 'or')">いずれか</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { Search, X } from 'lucide-vue-next'
import { normalizeSearchText } from '~/utils/searchText'

const props = withDefaults(defineProps<{
  terms: string[]
  searchText: string
  mode: 'and' | 'or'
  suggestions: string[]
  placeholder?: string
  ariaLabel?: string
  ariaLabelledby?: string
}>(), {
  ariaLabel: 'エンチャント効果で絞り込み',
})

const emit = defineEmits<{
  (e: 'update:terms', value: string[]): void
  (e: 'update:searchText', value: string): void
  (e: 'update:mode', value: 'and' | 'or'): void
}>()

const showSuggest = ref(false)
const activeSuggestionIndex = ref(-1)
const filterRoot = ref<HTMLElement | null>(null)
const suggestionListId = `ef-suggestions-${useId()}`
// 日本語IMEの変換中フラグ。変換確定の Enter を「効果の確定」と誤認しないために使う
const isComposing = ref(false)

const activeCount = computed(() => props.terms.length + (props.searchText.trim() ? 1 : 0))
const hasVisibleSuggestions = computed(() => showSuggest.value && props.suggestions.length > 0)
const activeSuggestionId = computed(() => (
  hasVisibleSuggestions.value && activeSuggestionIndex.value >= 0
    ? suggestionOptionId(activeSuggestionIndex.value)
    : undefined
))

function suggestionOptionId(index: number) {
  return `${suggestionListId}-option-${index}`
}

function openSuggestions() {
  showSuggest.value = true
}

function closeSuggestions() {
  showSuggest.value = false
  activeSuggestionIndex.value = -1
}

function onFocusOut(event: FocusEvent) {
  const nextTarget = event.relatedTarget as Node | null
  if (!nextTarget || !filterRoot.value?.contains(nextTarget)) closeSuggestions()
}

function moveActiveSuggestion(direction: 1 | -1) {
  if (isComposing.value || props.suggestions.length === 0) return
  showSuggest.value = true
  const lastIndex = props.suggestions.length - 1
  if (activeSuggestionIndex.value < 0) {
    activeSuggestionIndex.value = direction === 1 ? 0 : lastIndex
    return
  }
  activeSuggestionIndex.value = (activeSuggestionIndex.value + direction + props.suggestions.length) % props.suggestions.length
}

function onInput(event: Event) {
  if (isComposing.value) return
  emit('update:searchText', (event.target as HTMLInputElement).value)
  showSuggest.value = true
  activeSuggestionIndex.value = -1
}

function onCompositionEnd(event: Event) {
  isComposing.value = false
  emit('update:searchText', (event.target as HTMLInputElement).value)
  showSuggest.value = true
  activeSuggestionIndex.value = -1
}

/** Enter押下。IME変換確定のEnterでは効果を追加しない */
function onEnter() {
  if (isComposing.value) return
  if (hasVisibleSuggestions.value && activeSuggestionIndex.value >= 0) {
    const selectedSuggestion = props.suggestions[activeSuggestionIndex.value]
    if (selectedSuggestion !== undefined) {
      add(selectedSuggestion)
    }
    return
  }
  commit()
}

function add(effect: string) {
  const value = effect.trim()
  if (!value) return
  const norm = normalizeSearchText(value)
  if (!props.terms.some(t => normalizeSearchText(t) === norm)) {
    emit('update:terms', [...props.terms, value])
  }
  emit('update:searchText', '')
  closeSuggestions()
}

function remove(index: number) {
  emit('update:terms', props.terms.filter((_, i) => i !== index))
}

function commit() {
  if (props.searchText.trim()) add(props.searchText)
}

watch(() => props.suggestions.length, (length) => {
  if (activeSuggestionIndex.value >= length) activeSuggestionIndex.value = length - 1
})
</script>

<style lang="scss" scoped>
.ef-filter {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  position: relative;
}

.ef-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  min-width: 0;
}

.ef-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.15rem 0.2rem 0.15rem 0.5rem;
  background: rgba(255, 242, 245, 0.95);
  border: 1px solid rgba(224, 109, 138, 0.35);
  border-radius: 999px;
  color: #8b4258;
  font-size: 0.76rem;
  font-weight: 600;
}

.ef-chip-x {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0.1rem;
  border: none;
  background: transparent;
  color: #a85c74;
  cursor: pointer;
  border-radius: 999px;

  &:hover { color: var(--color-primary, #cb312f); }

  &:focus-visible {
    outline: 2px solid var(--color-primary, #cb312f);
    outline-offset: 1px;
  }
}

.ef-input-wrap {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.3rem;
  padding: 0.28rem 0.6rem;
  background: #fff;
  border: 1px solid rgba(224, 109, 138, 0.22);
  border-radius: 6px;

  &:focus-within {
    border-color: var(--color-primary, #cb312f);
    box-shadow: 0 0 0 2px rgba(224, 109, 138, 0.14);
  }
}

.ef-icon { flex-shrink: 0; color: #b5738a; }

.ef-input {
  flex: 1 1 10rem;
  min-width: 8rem;
  min-height: 1.72rem;
  border: none;
  background: transparent;
  color: var(--color-text, #333);
  font-family: inherit;
  font-size: 0.82rem;

  &:focus { outline: 0; }
}

.ef-suggest {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 20;
  margin: 0.2rem 0 0;
  padding: 0.25rem;
  list-style: none;
  max-height: 15rem;
  overflow-y: auto;
  background: #fff;
  border: 1px solid rgba(224, 109, 138, 0.25);
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
}

.ef-suggest-item {
  display: block;
  width: 100%;
  padding: 0.4rem 0.6rem;
  border: none;
  background: transparent;
  color: var(--color-text, #333);
  font-size: 0.8rem;
  text-align: left;
  cursor: pointer;
  border-radius: 5px;

  &:hover,
  &.active {
    background: rgba(255, 242, 245, 0.95);
    color: #8b4258;
  }
}

.ef-mode {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.ef-mode-label {
  color: var(--color-text-light, #8b7a82);
  font-size: 0.72rem;
  font-weight: 700;
}

.ef-mode-btn {
  padding: 0.2rem 0.55rem;
  border: 1px solid rgba(224, 109, 138, 0.3);
  border-radius: 999px;
  background: #fff;
  color: #8b4258;
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;

  &.active {
    background: var(--color-primary, #cb312f);
    border-color: var(--color-primary, #cb312f);
    color: #fff;
  }
}
</style>
