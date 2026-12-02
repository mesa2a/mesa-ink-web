<!-- components/ToolDataStatus.vue -->
<!--
  ツールの大容量 JSON 取得中のローディング表示と、取得失敗時のエラー表示＋再試行を担う共通コンポーネント。
  各ツールで `<ToolDataStatus :pending="pending" :error="error" @retry="refresh" />` として使う。
  pending / error のいずれでもない（＝取得成功）ときは何も描画しない。
-->
<template>
  <div v-if="error" class="tool-data-status tool-data-status--error" role="alert">
    <p class="tool-data-status__title">データを読み込めませんでした</p>
    <p class="tool-data-status__desc">
      通信環境が不安定か、データの配信に問題が発生している可能性があります。少し待ってから再度お試しください。
    </p>
    <button type="button" class="tool-data-status__retry" @click="$emit('retry')">
      再読み込み
    </button>
  </div>

  <div v-else-if="pending" class="tool-data-status tool-data-status--loading" role="status" aria-live="polite">
    <span class="tool-data-status__spinner" aria-hidden="true"></span>
    <p class="tool-data-status__loading-text">{{ loadingText }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  pending?: boolean
  error?: unknown
  loadingText?: string
}>(), {
  pending: false,
  loadingText: '大きなデータを読み込んでいます…',
})

defineEmits<{ retry: [] }>()
</script>

<style scoped>
.tool-data-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  text-align: center;
  padding: 2.5rem 1.25rem;
  margin: 1rem 0;
  border-radius: 0.75rem;
}

.tool-data-status--loading {
  color: #6b5563;
}

.tool-data-status__spinner {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  border: 3px solid rgba(178, 59, 92, 0.25);
  border-top-color: #b23b5c;
  animation: tool-data-spin 0.8s linear infinite;
}

@keyframes tool-data-spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .tool-data-status__spinner {
    animation-duration: 2s;
  }
}

.tool-data-status__loading-text {
  font-size: 0.9rem;
  margin: 0;
}

.tool-data-status--error {
  background: rgba(203, 49, 47, 0.06);
  border: 1px solid rgba(203, 49, 47, 0.25);
  color: #7a3b3b;
}

.tool-data-status__title {
  font-weight: 700;
  font-size: 1rem;
  margin: 0;
}

.tool-data-status__desc {
  font-size: 0.86rem;
  line-height: 1.6;
  margin: 0;
  max-width: 32rem;
}

.tool-data-status__retry {
  margin-top: 0.25rem;
  padding: 0.55rem 1.5rem;
  min-height: 44px;
  border: none;
  border-radius: 999px;
  background: #b23b5c;
  color: #fff;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.tool-data-status__retry:hover {
  background: #9c3355;
}

.tool-data-status__retry:focus-visible {
  outline: 3px solid rgba(178, 59, 92, 0.5);
  outline-offset: 2px;
}
</style>
