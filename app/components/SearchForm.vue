<template>
  <div id="searchform" class="relative rounded-md">
    <form @submit.prevent="submitSearch">
      <div class="w-full flex">
        <label for="header-search" class="sr-only">記事を検索</label>
        <input
          id="header-search"
          type="text"
          v-model="searchValue"
          class="w-full text-sm border-b outline-none py-1 px-1 use_icon"
          placeholder="記事を検索"
          name="search"
          autocomplete="off"
          maxlength="200"
          :aria-describedby="searchValue.length >= 180 ? 'search-char-warning' : undefined"
        >
        <span
          v-if="searchValue.length >= 180"
          id="search-char-warning"
          class="sr-only"
          role="status"
          aria-live="polite"
        >
          残り{{ 200 - searchValue.length }}文字
        </span>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { navigateTo } from '#app';

const MAX_SEARCH_LENGTH = 200;

const props = defineProps({
  initialValue: {
    type: String,
    default: '',
  },
});

const searchValue = ref(props.initialValue);

const submitSearch = () => {
  // 空白のみの検索を防止
  const trimmed = searchValue.value.trim();
  if (!trimmed) return;

  // 長さ制限を超える場合は切り詰め
  const safeValue = trimmed.slice(0, MAX_SEARCH_LENGTH);
  navigateTo(`/search?q=${encodeURIComponent(safeValue)}`);
};
</script>

<style lang="scss">
/* ... (省略) ... */
</style>
