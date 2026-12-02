<!-- components/ro/EquipBuilderOverlays.vue -->
<template>
  <Teleport to="body">
    <div
      v-if="detailTooltip"
      :id="detailTooltipId"
      class="eb-enchant-tooltip"
      :style="{ left: `${detailTooltip.x}px`, top: `${detailTooltip.y}px` }"
      role="tooltip"
    >
      <div class="eb-enchant-tooltip-title">{{ detailTooltip.title }}</div>
      <p class="eb-enchant-tooltip-text">{{ detailTooltip.text }}</p>
    </div>
  </Teleport>

  <Teleport to="body">
    <div v-if="confirmState" class="eb-confirm-overlay" @click="emit('resolve-confirm', false)" />
    <div
      v-if="confirmState"
      :ref="(el) => emit('dialog-ref', el as HTMLElement | null)"
      class="eb-confirm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eb-confirm-message"
      @keydown.tab="emit('confirm-tab', $event)"
    >
      <p id="eb-confirm-message" class="eb-confirm-message">{{ confirmState.message }}</p>
      <div class="eb-confirm-actions">
        <button type="button" class="eb-confirm-btn" @click="emit('resolve-confirm', false)">キャンセル</button>
        <button
          :ref="(el) => emit('primary-ref', el as HTMLElement | null)"
          type="button"
          class="eb-confirm-btn primary"
          @click="emit('resolve-confirm', true)"
        >{{ confirmState.confirmLabel }}</button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{
  detailTooltip: { title: string; text: string; x: number; y: number } | null
  detailTooltipId: string
  confirmState: { message: string; confirmLabel: string } | null
}>()

const emit = defineEmits<{
  'resolve-confirm': [value: boolean]
  'confirm-tab': [event: KeyboardEvent]
  'dialog-ref': [el: HTMLElement | null]
  'primary-ref': [el: HTMLElement | null]
}>()
</script>
