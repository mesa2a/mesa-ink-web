<!-- components/ro/EquipBuilderSetEffects.vue -->
<template>
  <div v-if="selectedPieceCount > 0" class="eb-set-board">
    <button
      type="button"
      class="eb-set-board-header eb-collapse-header"
      :aria-expanded="open"
      @click="emit('update:open', !open)"
    >
      <span class="eb-collapse-caret" :class="{ open }">▶</span>
      <h3 class="eb-set-title">セット効果</h3>
      <span class="eb-set-count">発動 {{ activeSetEffects.length }} / 候補 {{ nearSetEffects.length }}</span>
    </button>

    <div v-show="open" class="eb-collapse-body">
      <div v-if="setEffectCandidates.length > 0" class="eb-set-columns">
        <section class="eb-set-section">
          <h4 class="eb-set-section-title">発動中</h4>
          <div v-if="activeSetEffects.length > 0" class="eb-set-list">
            <article
              v-for="effect in activeSetEffects"
              :key="effect.id"
              class="eb-set-card active"
            >
              <div class="eb-set-card-head">
                <span class="eb-set-badge">発動中</span>
                <span class="eb-set-source">発動元: {{ effect.sourceName }}</span>
              </div>
              <div class="eb-set-field-label">条件</div>
              <div class="eb-set-requires">
                <span
                  v-for="req in effect.requires"
                  :key="req.normalized"
                  class="eb-set-require met"
                >{{ req.name }}</span>
              </div>
              <div class="eb-set-field-label">効果</div>
              <p class="eb-set-effect-text">{{ effect.effectText || '効果文を抽出できませんでした。公式説明をご確認ください。' }}</p>
            </article>
          </div>
          <p v-else class="eb-set-empty">現在発動しているセット効果はありません</p>
        </section>

        <section class="eb-set-section">
          <h4 class="eb-set-section-title">あと少し</h4>
          <div v-if="nearSetEffects.length > 0" class="eb-set-list">
            <article
              v-for="effect in nearSetEffects"
              :key="effect.id"
              class="eb-set-card near"
            >
              <div class="eb-set-card-head">
                <span class="eb-set-badge near">あと {{ effect.missing.length }}</span>
                <span class="eb-set-source">発動元: {{ effect.sourceName }}</span>
              </div>
              <div class="eb-set-field-label">条件</div>
              <div class="eb-set-requires">
                <button
                  v-for="req in effect.requires.filter(r => !r.met && canAddRequirement(r))"
                  :key="`${req.normalized}-add`"
                  type="button"
                  class="eb-set-require missing addable"
                  title="ビルダーへ追加"
                  @click="emit('add-requirement', req)"
                >{{ req.name }}</button>
                <span
                  v-for="req in effect.requires"
                  v-show="req.met || !canAddRequirement(req)"
                  :key="req.normalized"
                  class="eb-set-require"
                  :class="{ met: req.met, missing: !req.met }"
                >{{ req.name }}</span>
              </div>
              <div class="eb-set-field-label">揃うと有効になる効果</div>
              <p class="eb-set-effect-text">{{ effect.effectText || '効果文を抽出できませんでした。公式説明をご確認ください。' }}</p>
            </article>
          </div>
          <p v-else class="eb-set-empty">あと少しで発動する候補はありません</p>
        </section>
      </div>

      <p v-else class="eb-set-empty">選択中の装備・エンチャントから検出できるセット効果はありません</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SetEffectCandidate, SetRequirement } from '~/utils/equipSetEffects'

defineProps<{
  selectedPieceCount: number
  open: boolean
  setEffectCandidates: SetEffectCandidate[]
  activeSetEffects: SetEffectCandidate[]
  nearSetEffects: SetEffectCandidate[]
  canAddRequirement: (req: SetRequirement) => boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'add-requirement': [req: SetRequirement]
}>()
</script>
