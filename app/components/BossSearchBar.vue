<!-- components/BossSearchBar.vue -->
<template>
  <div class="boss-search-bar">
    <div class="boss-search-input-wrap">
      <Search :size="16" class="boss-search-icon" />
      <input
        :value="modelValue"
        type="search"
        :placeholder="placeholder ?? 'ボス名・フロア・耐性で検索…'"
        :aria-label="placeholder ?? 'ボス名・フロア・耐性で検索'"
        class="boss-search-input"
        @input="onInput"
        @compositionstart="isComposing = true"
        @compositionend="onCompositionEnd"
      />
      <button
        v-if="modelValue"
        type="button"
        class="boss-search-clear"
        aria-label="検索をクリア"
        @click="$emit('update:modelValue', '')"
      >
        <X :size="14" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search, X } from 'lucide-vue-next'

defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

// 日本語IMEの変換中は emit を抑止し、確定時にのみ親へ反映する
// （変換中の未確定文字ごとに更新すると一部ブラウザで変換が中断・重複するため）
const isComposing = ref(false)

function onInput(event: Event) {
  if (isComposing.value) return
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

function onCompositionEnd(event: Event) {
  isComposing.value = false
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<style lang="scss" scoped>
.boss-search-bar {
  max-width: 720px;
  margin: 0 auto;
  padding: 0 1rem 0.75rem;

  @media (max-width: 768px) {
    padding: 0 0.5rem 0.75rem;
  }
}

.boss-search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.boss-search-icon {
  position: absolute;
  left: 0.75rem;
  color: var(--color-primary, #d8587f);
  opacity: 0.82;
  pointer-events: none;
}

.boss-search-input {
  width: 100%;
  padding: 0.6rem 2.25rem 0.6rem 2.25rem;
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: 8px;
  font-size: 0.9rem;
  color: var(--color-text, #333);
  background: #fff;
  transition: border-color 0.2s, box-shadow 0.2s;

  &::placeholder {
    color: var(--color-text-light, #999);
  }

  &:focus {
    outline: none;
    border-color: var(--color-primary, #cb312f);
    box-shadow: 0 0 0 2px rgba(203, 49, 47, 0.15);
  }

  // ブラウザネイティブの×ボタンを非表示
  &::-webkit-search-cancel-button {
    -webkit-appearance: none;
    appearance: none;
  }
}

.boss-search-clear {
  position: absolute;
  right: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border: none;
  background: transparent;
  color: var(--color-text-light, #666);
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: var(--color-border, #e5e7eb);
    color: var(--color-primary, #b94466);
  }
}
</style>
