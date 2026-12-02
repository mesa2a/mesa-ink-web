<!-- components/ro/EquipBuilderSummary.vue -->
<template>
  <!-- ビルドまとめ -->
  <div v-if="hasSelectedEnchants" class="eb-summary">
    <h3 class="eb-summary-title">選択中のエンチャント一覧</h3>
    <table class="eb-summary-table">
      <thead>
        <tr>
          <th>部位</th>
          <th>装備</th>
          <th>スロット</th>
          <th>エンチャント</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="(group, gi) in enchantsByEquip" :key="gi">
          <tr
            v-for="(ench, i) in group.enchants"
            :key="`${gi}-${i}`"
            :class="{ 'eb-summary-group-start': i === 0 }"
          >
            <td v-if="i === 0" :rowspan="group.enchants.length" class="eb-summary-part">{{ group.slotLabel }}</td>
            <td v-if="i === 0" :rowspan="group.enchants.length" class="eb-summary-equip">{{ group.equipName }}</td>
            <td class="eb-summary-slot">{{ ench.enchantLabel }}</td>
            <td
              class="eb-summary-effect"
              :class="{ 'has-detail': hasDetailText(ench.effect) }"
              :aria-describedby="tooltipDescriptionId(ench.effect)"
              tabindex="0"
              @click.stop="emit('toggle-tooltip', ench.effect, $event)"
              @mouseenter="emit('show-tooltip', ench.effect, $event)"
              @mousemove="emit('move-tooltip', $event)"
              @mouseleave="emit('hide-tooltip')"
              @focus="emit('show-tooltip', ench.effect, $event)"
              @blur="emit('hide-tooltip')"
            >{{ ench.effect }}</td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>

  <!-- 詠唱・クールタイム削減 -->
  <div v-if="skillTimingRows.length > 0" class="eb-summary eb-timing">
    <h3 class="eb-summary-title">詠唱・クールタイム</h3>
    <p class="eb-timing-note">選択中のエンチャント効果から、対象スキルの固定詠唱とクールタイムの削減を計算します（本来値 → 削減後）。</p>
    <table class="eb-summary-table eb-timing-table">
      <thead>
        <tr>
          <th>スキル</th>
          <th>固定詠唱</th>
          <th>クールタイム</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in skillTimingRows" :key="row.skill">
          <td class="eb-timing-skill">{{ row.skill }}</td>
          <td class="eb-timing-cell">
            <template v-if="row.fixedCast.base !== null">
              <span class="eb-timing-base">{{ formatSeconds(row.fixedCast.base) }}</span>
              <template v-if="row.fixedCast.hasReduction && row.fixedCast.reduced !== null && row.fixedCast.deltaSec !== null">
                <span class="eb-timing-arrow">→</span>
                <span class="eb-timing-reduced">{{ formatSeconds(row.fixedCast.reduced) }}</span>
                <span class="eb-timing-delta">(-{{ formatSeconds(row.fixedCast.deltaSec) }})</span>
              </template>
            </template>
            <span v-else-if="row.fixedCast.hasReduction" class="eb-timing-unknown">基準値未登録</span>
            <span v-else class="eb-timing-none">—</span>
          </td>
          <td class="eb-timing-cell">
            <template v-if="row.cooldown.base !== null">
              <span class="eb-timing-base">{{ formatSeconds(row.cooldown.base) }}</span>
              <template v-if="row.cooldown.hasReduction && row.cooldown.reduced !== null && row.cooldown.deltaSec !== null">
                <span class="eb-timing-arrow">→</span>
                <span class="eb-timing-reduced">{{ formatSeconds(row.cooldown.reduced) }}</span>
                <span class="eb-timing-delta">(-{{ formatSeconds(row.cooldown.deltaSec) }})</span>
              </template>
            </template>
            <span v-else-if="row.cooldown.hasReduction" class="eb-timing-unknown">基準値未登録</span>
            <span v-else class="eb-timing-none">—</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <div v-if="ratorioExportHasBuild" class="eb-ratorio-board">
    <div class="eb-ratorio-header">
      <div>
        <h3 class="eb-ratorio-title">ROラトリオHub連携</h3>
        <p class="eb-ratorio-text">
          選択中の装備をROラトリオHubで開くためのURLを作成します。精錬可能な部位は+10で反映します。職業は上の絞り込みで指定した内容を引き継ぎます（ステータスはROラトリオ側で調整してください）。
        </p>
      </div>
      <span class="eb-ratorio-count">反映 {{ ratorioExport.reflectedCount }}件</span>
    </div>
    <label class="eb-ratorio-job">
      <span class="eb-ratorio-job-label">職業</span>
      <span class="eb-ratorio-job-value">{{ ratorioJobLabel }}</span>
    </label>
    <div class="eb-ratorio-actions">
      <a
        class="eb-ratorio-btn primary"
        :class="{ disabled: !ratorioExport.url }"
        :href="ratorioExport.url || undefined"
        target="_blank"
        rel="noopener noreferrer"
        @click="emit('guard-ratorio-link', $event)"
      >
        ROラトリオHubで開く
      </a>
      <button
        type="button"
        class="eb-ratorio-btn"
        :disabled="!ratorioExport.url"
        @click="emit('copy-ratorio-url')"
      >
        URLをコピー
      </button>
      <span v-if="ratorioCopyMessage" class="eb-ratorio-copy">{{ ratorioCopyMessage }}</span>
    </div>
    <div v-if="ratorioExportWarnings.length" class="eb-ratorio-warning">
      <p>次の項目は、らとりお側のデータ名と対応できなかったためURLには入れていません。</p>
      <ul>
        <li v-for="warning in ratorioExportWarnings" :key="warning">{{ warning }}</li>
      </ul>
    </div>
  </div>

  <div v-if="allSelectedCards.length > 0" class="eb-summary">
    <h3 class="eb-summary-title">選択中のカード一覧</h3>
    <table class="eb-summary-table">
      <thead>
        <tr>
          <th>部位</th>
          <th>装備</th>
          <th>カード</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, i) in allSelectedCards" :key="i">
          <td>{{ item.slotLabel }}</td>
          <td>{{ item.equipName }}</td>
          <td
            class="eb-summary-effect"
            :class="{ 'has-detail': hasDetailText(item.cardName) }"
            :aria-describedby="tooltipDescriptionId(item.cardName)"
            tabindex="0"
            @click.stop="emit('toggle-tooltip', item.cardName, $event)"
            @mouseenter="emit('show-tooltip', item.cardName, $event)"
            @mousemove="emit('move-tooltip', $event)"
            @mouseleave="emit('hide-tooltip')"
            @focus="emit('show-tooltip', item.cardName, $event)"
            @blur="emit('hide-tooltip')"
          >{{ displayCardName(item.cardName) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { formatSeconds, type SkillTimingRow } from '~/utils/skillTiming'

export interface EnchantSummaryGroup {
  slotLabel: string
  equipName: string
  enchants: { enchantLabel: string; effect: string }[]
}

export interface CardSummaryItem {
  slotLabel: string
  equipName: string
  cardName: string
}

defineProps<{
  hasSelectedEnchants: boolean
  enchantsByEquip: EnchantSummaryGroup[]
  skillTimingRows: SkillTimingRow[]
  ratorioExportHasBuild: boolean
  ratorioExport: { url: string; reflectedCount: number }
  ratorioJobLabel: string
  ratorioCopyMessage: string
  ratorioExportWarnings: string[]
  allSelectedCards: CardSummaryItem[]
  hasDetailText: (name?: string) => boolean
  tooltipDescriptionId: (name?: string) => string | undefined
  displayCardName: (name: string) => string
}>()

const emit = defineEmits<{
  'toggle-tooltip': [name: string, event: MouseEvent | FocusEvent | KeyboardEvent]
  'show-tooltip': [name: string, event: MouseEvent | FocusEvent | KeyboardEvent]
  'move-tooltip': [event: MouseEvent]
  'hide-tooltip': []
  'guard-ratorio-link': [event: MouseEvent]
  'copy-ratorio-url': []
}>()
</script>
