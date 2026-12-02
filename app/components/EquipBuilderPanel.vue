<!-- components/EquipBuilderPanel.vue -->
<template>
  <div class="equip-builder-panel">
    <div v-if="pending" class="mm-search-empty">データを読み込み中...</div>

    <template v-else-if="enchantData">
      <section class="eb-utility-panel eb-build-utility" aria-labelledby="eb-build-utility-title">
        <div class="eb-utility-summary">
          <span id="eb-build-utility-title">ビルドの保存・読込</span>
          <span class="eb-utility-summary-meta">保存済み {{ savedBuildNames.length }} 件</span>
        </div>
        <div class="eb-build-manager">
          <div class="eb-build-manager-group">
            <label class="eb-build-field">
              <span class="eb-build-field-label">ビルド名</span>
              <input
                v-model="build.name"
                type="text"
                class="eb-build-name-input"
                placeholder="ビルド名"
                maxlength="40"
              >
            </label>
            <button type="button" class="eb-build-btn primary" @click="handleSaveBuild">保存</button>
            <button type="button" class="eb-build-btn" @click="handleNewBuild">新規</button>
          </div>
          <div class="eb-build-manager-group">
            <label class="eb-build-field">
              <span class="eb-build-field-label">保存済み</span>
              <select v-model="selectedSavedName" class="eb-build-select" :disabled="savedBuildNames.length === 0">
                <option value="">{{ savedBuildNames.length ? 'ビルドを選択' : '保存済みなし' }}</option>
                <option v-for="name in savedBuildNames" :key="name" :value="name">{{ name }}</option>
              </select>
            </label>
            <button type="button" class="eb-build-btn" :disabled="!selectedSavedName" @click="handleLoadBuild">読込</button>
            <button type="button" class="eb-build-btn danger" :disabled="!selectedSavedName" @click="handleDeleteBuild">削除</button>
          </div>
        </div>
      </section>

      <div
        v-if="builderImportMessage"
        class="eb-import-message"
        :class="{ warning: builderImportWarning }"
      >
        {{ builderImportMessage }}
      </div>

      <!-- 全部位横断の検索 -->
      <section class="eb-cross-search eb-utility-panel" aria-labelledby="eb-cross-search-title">
        <div class="eb-utility-summary eb-cross-summary">
          <span id="eb-cross-search-title" class="eb-cross-title">
            <span class="eb-scope-badge cross">横断</span>
            全部位から探す
          </span>
          <span class="eb-utility-summary-meta">部位が分からない場合</span>
        </div>
        <p class="eb-cross-desc">部位を問わず装備・効果を検索します。選ぶと、その装備の部位へ自動でセットされます。</p>
        <div class="eb-job-filter-row">
          <label class="eb-job-filter">
            <span class="eb-search-field-label">職業</span>
            <select v-model.number="selectedRatorioJobId" class="eb-job-filter-select">
              <option value="">指定なし（全候補）</option>
              <optgroup v-for="group in RATORIO_JOB_GROUPS" :key="group.label" :label="group.label">
                <option v-for="job in group.jobs" :key="job.id" :value="job.id">{{ job.label }}</option>
              </optgroup>
            </select>
          </label>
          <p class="eb-job-filter-note">指定した職業で候補を絞り込み、ROラトリオHub連携にも引き継ぎます。</p>
        </div>
        <div class="eb-cross-inputs">
          <label class="eb-search-field">
            <span class="eb-search-field-label">装備名</span>
            <input
              v-model="crossSearchName"
              class="eb-equip-picker-search"
              type="search"
              placeholder="例: リング"
            >
          </label>
          <div class="eb-search-field">
            <span id="eb-cross-effect-label" class="eb-search-field-label">エンチャント効果</span>
            <EnchantEffectFilter
              v-model:terms="crossEffectTerms"
              v-model:search-text="crossEffectSearch"
              v-model:mode="crossEffectMode"
              :suggestions="crossSuggestedEffects"
              aria-labelledby="eb-cross-effect-label"
              :placeholder="crossEffectTerms.length > 0 ? '効果を追加（Enterで確定）' : '例: 大鷲の眼光'"
            />
          </div>
        </div>
        <template v-if="crossHasQuery">
          <p class="eb-cross-count">{{ crossResults.length }} 件</p>
          <div v-if="crossResults.length > 0" class="eb-cross-results">
            <button
              v-for="equip in visibleCrossResults"
              :key="`${equip.equipName}__${equip.equipSlot}`"
              type="button"
              class="eb-cross-result"
              @click="selectCrossResult(equip)"
            >
              <span class="eb-cross-result-name">{{ equip.equipName }}</span>
              <span class="eb-cross-result-part">{{ equip.equipSlot }}</span>
            </button>
            <button
              v-if="crossResults.length > visibleCrossResults.length"
              type="button"
              class="eb-equip-picker-more"
              @click="crossResultLimit += CROSS_PAGE_SIZE"
            >もっと見る（残り {{ crossResults.length - visibleCrossResults.length }} 件）</button>
          </div>
          <p v-else class="eb-cross-empty">該当する装備が見つかりません。ワードを変えてみてください。</p>
        </template>
      </section>

      <div class="eb-layout">
        <!-- 左: 装備スロット一覧 -->
        <div ref="slotsEl" class="eb-slots">
          <div
            v-for="(s, slotIndex) in EQUIP_SLOTS"
            :key="s.key"
            class="eb-slot"
            :class="[slotClass(s.key), { 'is-highlighted': highlightedSlot === s.key }]"
            :data-slot-key="s.key"
            :style="slotResponsiveOrder(slotIndex)"
          >
            <div
              class="eb-slot-header"
              role="button"
              tabindex="0"
              :aria-expanded="activeSlot === s.key"
              aria-controls="eb-slot-editor"
              @click="selectSlot(s.key)"
              @keydown.enter.prevent="selectSlot(s.key)"
              @keydown.space.prevent="selectSlot(s.key)"
            >
              <span class="eb-slot-label">{{ s.label }}</span>
              <span v-if="build.slots[s.key]?.equipName === '（使用しない）'" class="eb-slot-skip">使用しない</span>
              <span v-else-if="build.slots[s.key]" class="eb-slot-equip">{{ build.slots[s.key]!.equipName }}</span>
              <span v-else class="eb-slot-empty">＋ クリックして選ぶ</span>
            </div>
            <!-- 選択済みエンチャント表示 -->
            <div v-if="build.slots[s.key]?.enchants.length" class="eb-slot-enchants">
              <span
                v-for="(ench, i) in build.slots[s.key]!.enchants"
                :key="i"
                class="eb-enchant-tag"
                :class="[enchantSetStatusClass(ench), { 'has-detail': hasDetailText(ench) }]"
                :aria-describedby="tooltipDescriptionId(ench)"
                role="button"
                tabindex="0"
                @click.stop="toggleDetailTooltip(ench, $event)"
                @mouseenter="showDetailTooltip(ench, $event)"
                @mousemove="moveTooltip($event)"
                @mouseleave="hideTooltip"
                @focus="showDetailTooltip(ench, $event)"
                @blur="hideTooltip"
                @keydown.enter.prevent="toggleDetailTooltip(ench, $event)"
                @keydown.space.prevent="toggleDetailTooltip(ench, $event)"
              >{{ ench }}</span>
            </div>
            <div v-if="build.slots[s.key]?.cards?.some(Boolean)" class="eb-slot-enchants eb-slot-cards">
              <template v-for="(card, i) in build.slots[s.key]!.cards" :key="i">
                <span
                  v-if="card"
                  class="eb-card-tag"
                  :class="[cardSetStatusClass(card), { 'has-detail': hasDetailText(card) }]"
                  :aria-describedby="tooltipDescriptionId(card)"
                  role="button"
                  tabindex="0"
                  @click.stop="toggleDetailTooltip(card, $event)"
                  @mouseenter="showDetailTooltip(card, $event)"
                  @mousemove="moveTooltip($event)"
                  @mouseleave="hideTooltip"
                  @focus="showDetailTooltip(card, $event)"
                  @blur="hideTooltip"
                  @keydown.enter.prevent="toggleDetailTooltip(card, $event)"
                  @keydown.space.prevent="toggleDetailTooltip(card, $event)"
                >{{ card }}</span>
              </template>
            </div>
            <div v-if="build.slots[s.key]?.transcendStage" class="eb-slot-enchants">
              <span class="eb-transcend-tag">★{{ build.slots[s.key]!.transcendStage }}</span>
            </div>
          </div>

          <button class="eb-reset-btn" @click="resetBuildWithConfirm">ビルドリセット</button>
        </div>

        <!-- 右: 装備効果 & エンチャント選択 -->
        <div id="eb-slot-editor" ref="panelEl" class="eb-panel" :class="{ 'is-idle': !activeSlot }" :style="panelResponsiveOrder">
          <template v-if="activeSlot">
            <!-- 装備未選択時: その場で装備を選択 -->
            <template v-if="!build.slots[activeSlot]">
              <div class="eb-panel-header">
                <h3 class="eb-panel-title">
                  <span class="eb-scope-badge slot">この部位</span>
                  {{ activeSlotLabel }}の装備を選ぶ
                </h3>
                <button class="eb-skip-btn" @click="skipSlot(activeSlot)">使用しない</button>
              </div>
              <p class="eb-equip-picker-scope">「{{ activeSlotLabel }}」に付けられる装備だけを表示しています。</p>
              <div class="eb-equip-picker">
                <div class="eb-search-field">
                  <span class="eb-search-field-label">装備名</span>
                  <input
                    v-model="equipPickerSearch"
                    class="eb-equip-picker-search"
                    type="search"
                    placeholder="例: リング"
                  >
                </div>

                <!-- 効果で絞り込み（その場逆引き） -->
                <div class="eb-search-field">
                  <span class="eb-search-field-label">エンチャント効果</span>
                  <EnchantEffectFilter
                    v-model:terms="pickerEffectTerms"
                    v-model:search-text="pickerEffectSearch"
                    v-model:mode="pickerEffectMode"
                    :suggestions="pickerSuggestedEffects"
                    :placeholder="pickerEffectTerms.length > 0 ? '効果を追加（Enterで確定）' : '例: 大鷲の眼光'"
                  />
                </div>

                <p class="eb-equip-picker-count">{{ activeSlotEquipCandidates.length }} 件</p>
                <div v-if="activeSlotEquipCandidates.length > 0" class="eb-equip-picker-list">
                  <button
                    v-for="equip in visibleSlotEquipCandidates"
                    :key="`${equip.equipName}__${equip.equipSlot}__${equip.equipPosition}__${equip.equipJob}`"
                    type="button"
                    class="eb-equip-picker-item"
                    @click="selectEquip(equip)"
                  >
                    <span class="eb-equip-picker-name">{{ equip.equipName }}</span>
                  </button>
                  <button
                    v-if="activeSlotEquipCandidates.length > visibleSlotEquipCandidates.length"
                    type="button"
                    class="eb-equip-picker-more"
                    @click="equipPickerLimit += EQUIP_PICKER_PAGE_SIZE"
                  >
                    もっと見る（残り {{ activeSlotEquipCandidates.length - visibleSlotEquipCandidates.length }} 件）
                  </button>
                </div>
                <p v-else class="eb-equip-picker-empty">該当する装備が見つかりません。<br>装備名・効果の絞り込みワードを変えてみてください。</p>
              </div>
            </template>

            <!-- 使用しないスロット -->
            <template v-else-if="build.slots[activeSlot]?.equipName === '（使用しない）'">
              <div class="eb-panel-header">
                <h3 class="eb-panel-title">{{ activeSlotLabel }}: 使用しない</h3>
                <button class="eb-change-btn" @click="clearSlot(activeSlot)">装備を選択</button>
              </div>
              <p class="eb-panel-placeholder" style="min-height: 100px">このスロットは使用しません（上中段占有や両手武器など）</p>
            </template>

            <!-- 装備選択済み: エンチャント効果を選択 -->
            <template v-else>
              <div class="eb-panel-header">
                <h3 class="eb-panel-title">{{ build.slots[activeSlot]!.equipName }}</h3>
                <button class="eb-change-btn" @click="clearSlot(activeSlot)">装備を変更</button>
              </div>
              <div class="eb-equip-detail">
                <div class="eb-equip-detail-meta">
                  <span v-if="activeEquipInfo?.equipJob" class="eb-equip-job">{{ activeEquipInfo.equipJob }}</span>
                  <span v-if="activeEquipInfo?.catalyst" class="eb-equip-catalyst">エンチャント素材: {{ activeEquipInfo.catalyst }}（1回分）</span>
                  <a
                    v-if="activeEquipInfo?.itemUrl"
                    :href="activeEquipInfo.itemUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="eb-equip-official-link"
                  >公式サイトへ</a>
                </div>
                <p v-if="activeEquipInfo?.itemDescription" class="eb-equip-description">{{ omitFlavorText(activeEquipInfo.itemDescription) }}</p>
                <p v-else class="eb-equip-description empty">装備効果のデータがありません。</p>
              </div>
              <div v-if="activeTranscendEffects.length > 0" class="eb-transcend-section">
                <div class="eb-transcend-header">
                  <span class="eb-transcend-title">超越効果</span>
                  <div class="eb-transcend-toggle" aria-label="超越段階">
                    <button
                      type="button"
                      class="eb-transcend-toggle-btn"
                      :class="{ selected: !activeBuildSlot?.transcendStage }"
                      @click="setActiveTranscendStage(0)"
                    >なし</button>
                    <button
                      v-for="stage in activeTranscendStageOptions"
                      :key="stage"
                      type="button"
                      class="eb-transcend-toggle-btn"
                      :class="{ selected: activeBuildSlot?.transcendStage === stage }"
                      @click="setActiveTranscendStage(stage)"
                    >{{ stage }}以上</button>
                  </div>
                </div>
                <div class="eb-transcend-list">
                  <article
                    v-for="effect in activeTranscendEffects"
                    :key="effect.id"
                    class="eb-transcend-card"
                    :class="{ active: effect.met }"
                  >
                    <div class="eb-transcend-card-head">
                      <span class="eb-transcend-badge" :class="{ active: effect.met }">
                        {{ effect.met ? '対象' : `超越${effect.requiredStage}以上` }}
                      </span>
                      <span class="eb-transcend-source">{{ effect.equipName }}</span>
                    </div>
                    <p class="eb-transcend-effect">{{ effect.effectText }}</p>
                  </article>
                </div>
              </div>
              <div v-if="activeCardSlotCount > 0" class="eb-card-section">
                <div class="eb-card-section-header">
                  <span class="eb-card-section-name">カード</span>
                  <input
                    v-model="cardSearch"
                    class="eb-card-search"
                    type="search"
                    placeholder="カード名で絞り込み"
                  >
                </div>
                <div class="eb-card-slot-tabs" role="group" aria-label="カードスロット">
                  <button
                    v-for="cardIndex in activeCardSlotCount"
                    :key="cardIndex"
                    type="button"
                    class="eb-card-slot-tab"
                    :class="{ selected: activeCardIndex === cardIndex - 1 }"
                    :aria-pressed="activeCardIndex === cardIndex - 1"
                    @click="activeCardIndex = cardIndex - 1"
                  >
                    <span>カード{{ cardIndex }}</span>
                    <span v-if="activeBuildSlot?.cards?.[cardIndex - 1]" class="eb-card-slot-set">設定済み</span>
                  </button>
                </div>
                <div
                  class="eb-card-slot"
                  role="region"
                  :aria-label="`カード${activeCardIndex + 1}の候補`"
                >
                  <div class="eb-card-slot-header">
                    <span>カード{{ activeCardIndex + 1 }}</span>
                    <span v-if="activeBuildSlot?.cards?.[activeCardIndex]" class="eb-selected-label">
                      選択中: {{ displayCardName(activeBuildSlot.cards[activeCardIndex]) }}
                    </span>
                    <button
                      v-if="activeBuildSlot?.cards?.[activeCardIndex]"
                      type="button"
                      class="eb-card-clear"
                      @click="setActiveCard(activeCardIndex, '')"
                    >外す</button>
                  </div>
                  <p v-if="cardDetailStatus === 'pending' || cardDetailStatus === 'idle'" class="eb-card-result-count" role="status">カード候補を読み込み中...</p>
                  <p v-else-if="filteredCardCandidates.length > 0" class="eb-card-result-count" role="status">
                    {{ filteredCardCandidates.length }} 件中 {{ activeCardCandidates.length }} 件を表示
                  </p>
                  <div v-if="activeCardCandidates.length > 0" class="eb-card-options">
                    <button
                      v-for="card in activeCardCandidates"
                      :key="card.itemName"
                      type="button"
                      class="eb-card-option"
                      :class="[
                        { selected: displayCardName(activeBuildSlot?.cards?.[activeCardIndex]) === card.itemName },
                        { 'has-detail': hasDetailText(card.itemName) },
                        cardSetStatusClass(card.itemName),
                      ]"
                      :aria-describedby="tooltipDescriptionId(card.itemName)"
                      @click.stop="setActiveCard(activeCardIndex, card.itemName); showDetailTooltip(card.itemName, $event)"
                      @mouseenter="showDetailTooltip(card.itemName, $event)"
                      @mousemove="moveTooltip($event)"
                      @mouseleave="hideTooltip"
                      @focus="showDetailTooltip(card.itemName, $event)"
                      @blur="hideTooltip"
                    >{{ card.itemName }}</button>
                  </div>
                  <button
                    v-if="filteredCardCandidates.length > activeCardCandidates.length"
                    type="button"
                    class="eb-list-more"
                    @click="cardCandidateLimit += CARD_PAGE_SIZE"
                  >もっと見る（残り {{ filteredCardCandidates.length - activeCardCandidates.length }} 件）</button>
                  <p
                    v-if="cardDetailStatus === 'success' && filteredCardCandidates.length === 0"
                    class="eb-card-empty"
                  >この部位に対応するカード候補が見つかりません。</p>
                </div>
              </div>
              <div v-if="activeEquipSlotGroups.length > 0" class="eb-enchant-search">
                <input
                  v-model="enchantSearch"
                  class="eb-enchant-search-input"
                  type="search"
                  placeholder="効果名・効果内容で絞り込み"
                >
              </div>
              <template v-for="(group, si) in activeEquipSlotGroups" :key="group.key">
                <div v-if="groupHasVisibleEffects(group)" class="eb-enchant-section">
                  <div class="eb-enchant-section-header">
                    <span class="eb-enchant-section-name">{{ group.label }}</span>
                    <span
                      v-if="group.refineRequired"
                      class="enchant-refine-badge"
                    >要+{{ group.refineRequired }}以上</span>
                    <span v-if="build.slots[activeSlot]!.enchants[si]" class="eb-selected-label">選択中: {{ build.slots[activeSlot]!.enchants[si] }}</span>
                  </div>
                  <template v-for="condition in group.conditions" :key="condition.key">
                    <div v-if="matchingEnchantEffects(condition.effects).length > 0" class="eb-enchant-condition">
                      <div
                        v-if="group.conditions.length > 1 || condition.requiredTranscendStage || conditionMethodLabel(condition)"
                        class="eb-enchant-condition-head"
                      >
                        <span
                          class="eb-method-chip"
                          :class="{ 'is-transcend': condition.requiredTranscendStage > 0 }"
                        >
                          <span class="eb-method-chip-label">適用条件</span>
                          <span class="eb-method-chip-value">{{ conditionLabel(condition) }}</span>
                        </span>
                        <span v-if="condition.npcName" class="eb-method-chip">
                          <span class="eb-method-chip-label">入手NPC</span>
                          <span class="eb-method-chip-value">{{ condition.npcName }}</span>
                        </span>
                        <span
                          v-if="condition.noFail || condition.canFail"
                          class="eb-method-chip"
                          :class="condition.noFail ? 'is-safe' : 'is-danger'"
                        >
                          <span class="eb-method-chip-label">失敗時</span>
                          <span class="eb-method-chip-value">{{ condition.noFail ? '装備は安全' : '装備が消滅' }}</span>
                        </span>
                      </div>
                      <div class="eb-enchant-options">
                        <button
                          v-for="effect in visibleEnchantEffects(condition.effects, `${group.key}__${condition.key}`)"
                          :key="effect"
                          class="eb-enchant-option"
                          :class="[
                            { selected: build.slots[activeSlot]!.enchants[si] === effect },
                            { disabled: isEnchantSlotLocked(condition) },
                            { 'has-detail': hasDetailText(effect) },
                            enchantSetStatusClass(effect),
                          ]"
                          :aria-describedby="tooltipDescriptionId(effect)"
                          :disabled="isEnchantSlotLocked(condition)"
                          @click.stop="toggleEnchant(activeSlot, si, effect); showDetailTooltip(effect, $event)"
                          @mouseenter="showDetailTooltip(effect, $event)"
                          @mousemove="moveTooltip($event)"
                          @mouseleave="hideTooltip"
                          @focus="showDetailTooltip(effect, $event)"
                          @blur="hideTooltip"
                        >{{ effect }}</button>
                      </div>
                      <button
                        v-if="matchingEnchantEffects(condition.effects).length > visibleEnchantEffects(condition.effects, `${group.key}__${condition.key}`).length"
                        type="button"
                        class="eb-list-more"
                        @click="showMoreEnchantEffects(`${group.key}__${condition.key}`)"
                      >もっと見る（残り {{ matchingEnchantEffects(condition.effects).length - visibleEnchantEffects(condition.effects, `${group.key}__${condition.key}`).length }} 件）</button>
                    </div>
                  </template>
                </div>
              </template>
              <p v-if="enchantSearch && !hasVisibleEnchantGroups" class="eb-card-empty">
                「{{ enchantSearch }}」に一致するエンチャントがありません。
              </p>
            </template>
          </template>
          <template v-else>
            <div class="eb-panel-placeholder">
              部位を選ぶと、この場所でその部位の装備を探して選べます。<br>
              部位が分からないときは、上の「横断」検索から探して追加できます。
            </div>
          </template>
        </div>
      </div>

      <EquipBuilderSetEffects
        v-model:open="setBoardOpen"
        :selected-piece-count="selectedBuildPieces.length"
        :set-effect-candidates="setEffectCandidates"
        :active-set-effects="activeSetEffects"
        :near-set-effects="nearSetEffects"
        :can-add-requirement="canAddRequirement"
        @add-requirement="addMissingRequirementToBuilder"
      />

      <EquipBuilderSummary
        :has-selected-enchants="allSelectedEnchants.length > 0"
        :enchants-by-equip="enchantsByEquip"
        :skill-timing-rows="skillTimingRows"
        :ratorio-export-has-build="ratorioExportHasBuild"
        :ratorio-export="ratorioExport"
        :ratorio-job-label="ratorioJobLabel"
        :ratorio-copy-message="ratorioCopyMessage"
        :ratorio-export-warnings="ratorioExportWarnings"
        :all-selected-cards="allSelectedCards"
        :has-detail-text="hasDetailText"
        :tooltip-description-id="tooltipDescriptionId"
        :display-card-name="displayCardName"
        @toggle-tooltip="toggleDetailTooltip"
        @show-tooltip="showDetailTooltip"
        @move-tooltip="moveTooltip"
        @hide-tooltip="hideTooltip"
        @guard-ratorio-link="guardRatorioLink"
        @copy-ratorio-url="copyRatorioUrl"
      />
    </template>

    <EquipBuilderOverlays
      :detail-tooltip="detailTooltip"
      :detail-tooltip-id="DETAIL_TOOLTIP_ID"
      :confirm-state="confirmState"
      @resolve-confirm="resolveConfirm"
      @confirm-tab="onConfirmTab"
      @dialog-ref="(el) => { confirmDialogEl = el }"
      @primary-ref="(el) => { confirmPrimaryEl = el }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { EnchantCardItem, EnchantNpc, EnchantRelatedItem } from '~/data/enchant/types'
import { EQUIP_SLOTS, type SlotKey } from '~/utils/equipSlotInference'
import { omitFlavorText } from '~/utils/enchantDescription'
import { decodeHtmlEntities } from '~/utils/htmlEntities'
import { normalizeSearchText } from '~/utils/searchText'
import type { BuilderEquipTarget } from '~/utils/builderEquipTarget'
import {
  conditionMethodLabel,
  builderGroupedEnchantSlots,
  type BuilderEnchantSlotGroup,
} from '~/utils/equipBuilderView'
import { conditionLabel } from '~/utils/enchantSlot'
import { buildSkillTimingRows } from '~/utils/skillTiming'
import { equipSlotsMatchEffects, type EffectTerm } from '~/utils/enchantMatch'
import { equipMatchesRatorioJob } from '~/utils/equipJobFilter'
import {
  equipCardSlotCount,
  extractTranscendEffects,
  hasAliasInSet,
  isCardCompatible,
  normalizeSetName,
  type SetRequirement,
  type TranscendEffect,
} from '~/utils/equipSetEffects'
import {
  RATORIO_JOB_GROUPS,
  type RatorioIdMap,
} from '~/utils/ratorioUrl'

const props = defineProps<{
  enchantData: EnchantNpc[] | null
  pending?: boolean
}>()

type EquipClientDetail = Partial<Pick<EnchantRelatedItem, 'itemId' | 'itemUrl' | 'itemIcon' | 'itemDescription'>>

const { data: equipDetailData, execute: loadEquipDetails } = useFetch<Record<string, EquipClientDetail>>('/data/enchant-equip-details.json', {
  immediate: false,
  server: false,
  deep: false,
  default: () => ({}),
})

const { data: effectDetailData, execute: loadEffectDetails } = useFetch<Record<string, EnchantRelatedItem>>('/data/enchant-effect-details.json', {
  immediate: false,
  lazy: true,
  server: false,
  deep: false,
  default: () => ({}),
})

const { data: cardDetailData, status: cardDetailStatus, execute: loadCardDetails } = useFetch<Record<string, EnchantCardItem>>('/data/enchant-card-details.json', {
  immediate: false,
  lazy: true,
  server: false,
  deep: false,
  default: () => ({}),
})

const { data: ratorioIdMap, execute: loadRatorioIdMap } = useFetch<RatorioIdMap | null>('/data/ratorio-id-map.json', {
  immediate: false,
  lazy: true,
  server: false,
  deep: false,
  default: () => null,
})

const { skillBaseMap } = useSkillBase()

const {
  build,
  savedBuilds,
  getEquipmentsForSlot,
  getSlotCandidatesForEquip,
  findEquipInfo,
  setEquip,
  clearSlot,
  skipSlot,
  toggleEnchant,
  setCard,
  setTranscendStage,
  resetBuild,
  saveCurrentBuildAs,
  loadSavedBuild,
  deleteSavedBuild,
  newBuild,
  allSelectedEnchants,
} = useEquipBuilder(computed(() => props.enchantData ?? []))

const hasBuildContent = computed(() => EQUIP_SLOTS.some(s => !!build.value.slots[s.key]))
const activeSlot = ref<SlotKey | null>(null)
const panelEl = ref<HTMLElement | null>(null)
let equipDetailsRequested = false
let effectDetailsRequested = false
let cardDetailsRequested = false
let ratorioMapRequested = false

function ensureEquipDetails() {
  if (equipDetailsRequested) return
  equipDetailsRequested = true
  void loadEquipDetails()
}

function ensureEffectDetails() {
  if (effectDetailsRequested) return
  effectDetailsRequested = true
  void loadEffectDetails()
}

function ensureCardDetails() {
  if (cardDetailsRequested) return
  cardDetailsRequested = true
  void loadCardDetails()
}

function ensureRatorioMap() {
  if (ratorioMapRequested) return
  ratorioMapRequested = true
  void loadRatorioIdMap()
}

watch(activeSlot, (slotKey: SlotKey | null) => {
  if (!slotKey) return
  ensureEquipDetails()
  ensureEffectDetails()
})

watch(hasBuildContent, (hasContent: boolean) => {
  if (!hasContent) return
  ensureEquipDetails()
  ensureEffectDetails()
  ensureCardDetails()
  ensureRatorioMap()
}, { immediate: true })

function slotResponsiveOrder(index: number) {
  return {
    '--eb-mobile-order': Math.floor(index / 2) * 2,
    '--eb-tablet-order': Math.floor(index / 3) * 2,
  }
}

const panelResponsiveOrder = computed(() => {
  const index = EQUIP_SLOTS.findIndex(slot => slot.key === activeSlot.value)
  if (index < 0) return { '--eb-mobile-order': 100, '--eb-tablet-order': 100 }
  return {
    '--eb-mobile-order': Math.floor(index / 2) * 2 + 1,
    '--eb-tablet-order': Math.floor(index / 3) * 2 + 1,
  }
})

// 固定ヘッダー（60px）＋余白。右パネル上端をこの位置まで戻す基準。
const PANEL_SCROLL_OFFSET = 60 + 12

/** 部位を選択/解除。選択時はパネル上端が見えていなければヘッダー直下までスクロールする */
async function selectSlot(slotKey: SlotKey) {
  activeSlot.value = activeSlot.value === slotKey ? null : slotKey
  if (!activeSlot.value) return
  await nextTick()
  const top = panelEl.value?.getBoundingClientRect().top ?? 0
  // 上端がヘッダー裏に潜っている（PC）／画面下に隠れている（モバイルの縦積み）ときにパネルへ寄せる
  const visibleFrom = PANEL_SCROLL_OFFSET
  const visibleTo = window.innerHeight * 0.5
  if (top < visibleFrom || top > visibleTo) {
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    window.scrollTo({ top: window.scrollY + top - PANEL_SCROLL_OFFSET, behavior })
  }
}

// --- エンチャント・カード効果のホバー表示 ---
/** エンチャント効果名・カード名から公式効果説明を引く */
function detailText(name = '') {
  return findEffectDetail(name)?.itemDescription
    || findCardDetail(name)?.itemDescription
    || ''
}

const {
  detailTooltip,
  hasDetailText,
  showDetailTooltip,
  moveTooltip,
  hideTooltip,
  toggleDetailTooltip,
} = useDetailTooltip(detailText)

const DETAIL_TOOLTIP_ID = 'eb-enchant-detail-tooltip'

function tooltipDescriptionId(name = '') {
  return detailTooltip.value?.title === name ? DETAIL_TOOLTIP_ID : undefined
}

const cardSearch = ref('')
const activeCardIndex = ref(0)
const enchantSearch = ref('')
const equipPickerSearch = ref('')
const builderImportMessage = ref('')
const builderImportWarning = ref(false)

const normalizedEffectDetails = computed(() => {
  const byName: Record<string, EnchantRelatedItem> = {}

  for (const [key, detail] of Object.entries(effectDetailData.value ?? {})) {
    const itemName = decodeHtmlEntities(detail.itemName || key)
    const normalizedKey = decodeHtmlEntities(key)
    const normalizedDetail: EnchantRelatedItem = {
      ...detail,
      itemName,
      itemDescription: decodeHtmlEntities(detail.itemDescription || ''),
    }

    byName[key] = normalizedDetail
    byName[normalizedKey] = normalizedDetail
    byName[itemName] = normalizedDetail
  }

  return byName
})

const normalizedCardDetails = computed(() => {
  const byName: Record<string, EnchantCardItem> = {}
  const listByName = new Map<string, EnchantCardItem>()

  for (const [key, card] of Object.entries(cardDetailData.value ?? {})) {
    const itemName = decodeHtmlEntities(card.itemName || key)
    const normalizedKey = decodeHtmlEntities(key)
    const normalizedCard: EnchantCardItem = {
      ...card,
      itemName,
      itemDescription: decodeHtmlEntities(card.itemDescription || ''),
    }

    byName[key] = normalizedCard
    byName[normalizedKey] = normalizedCard
    byName[itemName] = normalizedCard
    if (!listByName.has(itemName)) listByName.set(itemName, normalizedCard)
  }

  return {
    byName,
    list: [...listByName.values()],
  }
})

const normalizedCardDetailMap = computed(() => normalizedCardDetails.value.byName)

function displayCardName(name = '') {
  return decodeHtmlEntities(name)
}

function findEffectDetail(name = '') {
  return normalizedEffectDetails.value[name]
    || normalizedEffectDetails.value[decodeHtmlEntities(name)]
}

function findCardDetail(name = '') {
  return normalizedCardDetails.value.byName[name]
    || normalizedCardDetails.value.byName[decodeHtmlEntities(name)]
}

const pending = computed(() => !!props.pending)
const enchantData = computed(() => props.enchantData ?? [])

const activeSlotLabel = computed(() =>
  EQUIP_SLOTS.find(s => s.key === activeSlot.value)?.label ?? ''
)

// --- スロット直結のその場検索（装備名 ＋ 効果で逆引き） ---
/** 効果で絞り込み: 入力中テキスト・確定タグ・AND/OR */
const pickerEffectSearch = ref('')
const pickerEffectTerms = ref<string[]>([])
const pickerEffectMode = ref<'and' | 'or'>('and')

/** 入力中＋確定タグをまとめた有効な効果語（正規化・重複排除） */
const pickerActiveEffectTerms = computed<EffectTerm[]>(() => {
  const raw = [...pickerEffectTerms.value]
  const pending = pickerEffectSearch.value.trim()
  if (pending) raw.push(pending)
  const seen = new Set<string>()
  const out: EffectTerm[] = []
  for (const value of raw) {
    const norm = normalizeSearchText(value)
    if (!norm || seen.has(norm)) continue
    seen.add(norm)
    out.push({ raw: value, norm })
  }
  return out
})

/** 現在のスロット部位に存在する全効果（サジェスト用・部位スコープ） */
const activeSlotEffectPool = computed(() => {
  if (!activeSlot.value) return [] as string[]
  const set = new Set<string>()
  for (const equip of getEquipmentsForSlot(activeSlot.value)) {
    if (!equipMatchesRatorioJob(equip.equipJob, selectedRatorioJobId.value === '' ? undefined : selectedRatorioJobId.value)) continue
    for (const slot of equip.slots) {
      for (const effect of slot.effects) set.add(effect)
    }
  }
  return [...set]
})

/** 入力に部分一致する効果サジェスト（確定済みは除外） */
const pickerSuggestedEffects = computed(() => {
  const q = normalizeSearchText(pickerEffectSearch.value)
  if (!q) return [] as string[]
  const committed = new Set(pickerEffectTerms.value.map(t => normalizeSearchText(t)))
  return activeSlotEffectPool.value
    .filter(e => {
      const n = normalizeSearchText(e)
      return n.includes(q) && !committed.has(n)
    })
    .slice(0, 20)
})

function clearPickerSearch() {
  equipPickerSearch.value = ''
  pickerEffectSearch.value = ''
  pickerEffectTerms.value = []
}

/** 選択中スロットに装備可能なアイテム一覧（装備名＋効果で絞り込み） */
const EQUIP_PICKER_PAGE_SIZE = 40
const equipPickerLimit = ref(EQUIP_PICKER_PAGE_SIZE)

const activeSlotEquipCandidates = computed(() => {
  if (!activeSlot.value) return []
  const search = normalizeSearchText(equipPickerSearch.value)
  const terms = pickerActiveEffectTerms.value
  return getEquipmentsForSlot(activeSlot.value)
    .filter(equip => equipMatchesRatorioJob(equip.equipJob, selectedRatorioJobId.value === '' ? undefined : selectedRatorioJobId.value))
    .filter(equip => !search || normalizeSearchText(equip.equipName).includes(search))
    .filter(equip => equipSlotsMatchEffects(equip.slots, terms, pickerEffectMode.value))
    .sort((a, b) => a.equipName.localeCompare(b.equipName, 'ja'))
})

const visibleSlotEquipCandidates = computed(() => activeSlotEquipCandidates.value.slice(0, equipPickerLimit.value))

function selectEquip(equip: { equipName: string; npcName: string }) {
  if (!activeSlot.value) return
  setEquip(activeSlot.value, equip.equipName, '')
  clearPickerSearch()
}

// スロット切り替え・絞り込み変更で表示状態をリセット
watch(activeSlot, () => {
  clearPickerSearch()
  equipPickerLimit.value = EQUIP_PICKER_PAGE_SIZE
  enchantSearch.value = ''
  cardSearch.value = ''
})

// 効果条件が変わったら表示件数をリセット
watch([pickerEffectTerms, pickerEffectSearch, pickerEffectMode], () => {
  equipPickerLimit.value = EQUIP_PICKER_PAGE_SIZE
})

watch(equipPickerSearch, () => {
  equipPickerLimit.value = EQUIP_PICKER_PAGE_SIZE
})

// --- 全部位横断の検索（部位を問わず装備名・効果で探す） ---
const crossSearchName = ref('')
const crossEffectSearch = ref('')
const crossEffectTerms = ref<string[]>([])
const crossEffectMode = ref<'and' | 'or'>('and')
const CROSS_PAGE_SIZE = 40
const crossResultLimit = ref(CROSS_PAGE_SIZE)

/** 全部位の装備候補（部位跨ぎ・重複排除） */
const allPartCandidates = computed(() => {
  const map = new Map<string, ReturnType<typeof getEquipmentsForSlot>[number]>()
  for (const s of EQUIP_SLOTS) {
    for (const equip of getEquipmentsForSlot(s.key)) {
      const key = `${equip.equipName}__${equip.equipSlot}`
      if (!map.has(key)) map.set(key, equip)
    }
  }
  return [...map.values()]
})

const crossActiveEffectTerms = computed<EffectTerm[]>(() => {
  const raw = [...crossEffectTerms.value]
  const pending = crossEffectSearch.value.trim()
  if (pending) raw.push(pending)
  const seen = new Set<string>()
  const out: EffectTerm[] = []
  for (const value of raw) {
    const norm = normalizeSearchText(value)
    if (!norm || seen.has(norm)) continue
    seen.add(norm)
    out.push({ raw: value, norm })
  }
  return out
})

const crossEffectPool = computed(() => {
  const set = new Set<string>()
  for (const equip of allPartCandidates.value) {
    if (!equipMatchesRatorioJob(equip.equipJob, selectedRatorioJobId.value === '' ? undefined : selectedRatorioJobId.value)) continue
    for (const slot of equip.slots) {
      for (const effect of slot.effects) set.add(effect)
    }
  }
  return [...set]
})

const crossSuggestedEffects = computed(() => {
  const q = normalizeSearchText(crossEffectSearch.value)
  if (!q) return [] as string[]
  const committed = new Set(crossEffectTerms.value.map(t => normalizeSearchText(t)))
  return crossEffectPool.value
    .filter(e => {
      const n = normalizeSearchText(e)
      return n.includes(q) && !committed.has(n)
    })
    .slice(0, 20)
})

const crossHasQuery = computed(() =>
  crossSearchName.value.trim().length > 0 || crossActiveEffectTerms.value.length > 0
)

const crossResults = computed(() => {
  if (!crossHasQuery.value) return []
  const search = normalizeSearchText(crossSearchName.value)
  const terms = crossActiveEffectTerms.value
  return allPartCandidates.value
    .filter(equip => equipMatchesRatorioJob(equip.equipJob, selectedRatorioJobId.value === '' ? undefined : selectedRatorioJobId.value))
    .filter(equip => !search || normalizeSearchText(equip.equipName).includes(search))
    .filter(equip => equipSlotsMatchEffects(equip.slots, terms, crossEffectMode.value))
    .sort((a, b) => a.equipName.localeCompare(b.equipName, 'ja'))
})

const visibleCrossResults = computed(() => crossResults.value.slice(0, crossResultLimit.value))

watch([crossSearchName, crossEffectTerms, crossEffectSearch, crossEffectMode], () => {
  crossResultLimit.value = CROSS_PAGE_SIZE
})

/** 横断追加後に対象部位へスクロール＆一時ハイライト */
const slotsEl = ref<HTMLElement | null>(null)
const highlightedSlot = ref<SlotKey | null>(null)
let highlightTimer: ReturnType<typeof setTimeout> | null = null

async function highlightSlot(slotKey: SlotKey) {
  highlightedSlot.value = slotKey
  await nextTick()
  const el = slotsEl.value?.querySelector(`[data-slot-key="${slotKey}"]`)
  const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  el?.scrollIntoView({ behavior, block: 'center' })
  if (highlightTimer) clearTimeout(highlightTimer)
  highlightTimer = setTimeout(() => {
    if (highlightedSlot.value === slotKey) highlightedSlot.value = null
  }, 1800)
}

/** 横断検索の結果を選択 → 適切な部位へ追加（addEquipToBuilder が部位判定・上書き確認） */
async function selectCrossResult(equip: { equipName: string; npcName: string; equipSlot?: string; equipJob?: string; itemUrl?: string; itemIcon?: string; itemDescription?: string }) {
  const added = await addEquipToBuilder(equip)
  if (added && activeSlot.value) highlightSlot(activeSlot.value)
}

const activeEquipInfo = computed(() => {
  if (!activeSlot.value) return null
  const slotData = build.value.slots[activeSlot.value]
  if (!slotData || slotData.equipName === '（使用しない）') return null
  return findEnrichedEquipInfo(slotData.equipName, slotData.npcName) ?? null
})

function findEnrichedEquipInfo(equipName: string, npcName: string) {
  const info = findEquipInfo(equipName, npcName)
  const detail = equipDetailData.value?.[equipName]
  return info && detail ? { ...info, ...detail } : info
}

const activeBuildSlot = computed(() => {
  if (!activeSlot.value) return null
  return build.value.slots[activeSlot.value]
})

/** 選択中の装備のエンチャントスロット情報 */
const activeEquipSlots = computed(() => {
  return activeEquipInfo.value?.slots ?? []
})

const activeEquipSlotGroups = computed(() => builderGroupedEnchantSlots(activeEquipSlots.value))

function isEnchantSlotLocked(slot: { requiredTranscendStage?: number }) {
  const requiredStage = slot.requiredTranscendStage || 0
  const currentStage = activeBuildSlot.value?.transcendStage || 0
  return requiredStage > currentStage
}

/** エンチャント候補の絞り込み（効果名＋効果説明文を対象に部分一致） */
function matchesEnchantSearch(effect: string) {
  const search = normalizeSearchText(enchantSearch.value)
  if (!search) return true
  return `${effect}\n${detailText(effect)}`.toLowerCase().includes(search)
}

const ENCHANT_PAGE_SIZE = 48
const enchantEffectLimits = ref<Record<string, number>>({})

function matchingEnchantEffects(effects: string[]) {
  return effects.filter(matchesEnchantSearch)
}

function visibleEnchantEffects(effects: string[], key: string) {
  return matchingEnchantEffects(effects).slice(0, enchantEffectLimits.value[key] ?? ENCHANT_PAGE_SIZE)
}

function showMoreEnchantEffects(key: string) {
  enchantEffectLimits.value = {
    ...enchantEffectLimits.value,
    [key]: (enchantEffectLimits.value[key] ?? ENCHANT_PAGE_SIZE) + ENCHANT_PAGE_SIZE,
  }
}

function groupHasVisibleEffects(group: BuilderEnchantSlotGroup) {
  return group.conditions.some(condition => matchingEnchantEffects(condition.effects).length > 0)
}

const hasVisibleEnchantGroups = computed(() =>
  activeEquipSlotGroups.value.some(groupHasVisibleEffects)
)

const activeCardSlotCount = computed(() => equipCardSlotCount(activeBuildSlot.value?.equipName || ''))

const CARD_PAGE_SIZE = 40
const cardCandidateLimit = ref(CARD_PAGE_SIZE)

const filteredCardCandidates = computed(() => {
  const search = normalizeSearchText(cardSearch.value)
  return normalizedCardDetails.value.list
    .filter(card => isCardCompatible(card, activeEquipInfo.value))
    .filter(card => !search || normalizeSearchText(card.itemName).includes(search))
    .sort((a, b) => a.itemName.localeCompare(b.itemName, 'ja'))
})

const activeCardCandidates = computed(() => filteredCardCandidates.value.slice(0, cardCandidateLimit.value))

watch([activeSlot, cardSearch], () => {
  cardCandidateLimit.value = CARD_PAGE_SIZE
  enchantEffectLimits.value = {}
})

watch(activeSlot, () => {
  activeCardIndex.value = 0
})

watch(enchantSearch, () => {
  enchantEffectLimits.value = {}
})

watch(activeCardSlotCount, (count: number) => {
  if (activeCardIndex.value >= count) activeCardIndex.value = 0
  if (count > 0) ensureCardDetails()
}, { immediate: true })

const activeTranscendEffects = computed(() => {
  if (!activeSlot.value || !activeBuildSlot.value || activeBuildSlot.value.equipName === '（使用しない）') return []
  const equip = activeEquipInfo.value
  if (!equip?.itemDescription) return []

  return extractTranscendEffects(equip.itemDescription, {
    equipName: activeBuildSlot.value.equipName,
    slotKey: activeSlot.value,
    slotLabel: activeSlotLabel.value,
    currentStage: activeBuildSlot.value.transcendStage || 0,
  })
})

const activeTranscendStageOptions = computed(() =>
  [...new Set(activeTranscendEffects.value.map(effect => effect.requiredStage))]
    .filter(stage => stage > 0)
    .sort((a, b) => a - b)
)

const selectedTranscendEffects = computed(() => {
  const effects: TranscendEffect[] = []

  for (const s of EQUIP_SLOTS) {
    const slot = build.value.slots[s.key]
    if (!slot || slot.equipName === '（使用しない）') continue
    const equip = findEnrichedEquipInfo(slot.equipName, slot.npcName)
    if (!equip?.itemDescription) continue

    effects.push(...extractTranscendEffects(equip.itemDescription, {
      equipName: slot.equipName,
      slotKey: s.key,
      slotLabel: s.label,
      currentStage: slot.transcendStage || 0,
    }))
  }

  return effects
})

const activeSelectedTranscendEffects = computed(() => selectedTranscendEffects.value.filter(effect => effect.met))

const {
  selectedBuildPieces,
  setEffectCandidates,
  activeSetEffects,
  nearSetEffects,
  activeSetTokenNames,
  nearSetTokenNames,
} = useSetEffectCalculation({ build, findEquipInfo: findEnrichedEquipInfo, effectDetailData: normalizedEffectDetails, cardDetailData: normalizedCardDetailMap })

/** セット効果ボードの開閉（長くなりがちなので既定は折りたたみ） */
const setBoardOpen = ref(false)

/** 選択中エンチャントを装備ごとにまとめる（部位＋装備単位） */
const enchantsByEquip = computed(() => {
  const groups: {
    slotLabel: string
    equipName: string
    enchants: { enchantLabel: string; effect: string }[]
  }[] = []
  const index = new Map<string, number>()
  for (const item of allSelectedEnchants.value) {
    const key = `${item.slotLabel}__${item.equipName}`
    let gi = index.get(key)
    if (gi === undefined) {
      gi = groups.length
      index.set(key, gi)
      groups.push({ slotLabel: item.slotLabel, equipName: item.equipName, enchants: [] })
    }
    let group = groups[gi]
    if (!group) {
      group = { slotLabel: item.slotLabel, equipName: item.equipName, enchants: [] }
      groups[gi] = group
    }
    group.enchants.push({ enchantLabel: item.enchantLabel, effect: item.effect })
  }
  return groups
})

/**
 * スキル別の固定詠唱・クールタイム削減を算出。
 * 入力は「現在有効な効果テキスト」を合成:
 *  - エンチャントの直接効果（[スキル]の再使用待機時間 -○秒 等が効果名そのものの場合）
 *  - 条件成立済みのセット/共に装備時効果（activeSetEffects）
 *  - 超越段階を満たした効果（activeSelectedTranscendEffects）
 */
const skillTimingRows = computed(() => {
  const effects = [
    ...allSelectedEnchants.value.map((item: { effect: string }) => item.effect),
    ...activeSetEffects.value.map(effect => effect.effectText),
    ...activeSelectedTranscendEffects.value.map(effect => effect.effectText),
  ]
  return buildSkillTimingRows(effects, skillBaseMap.value)
})

function slotHasSetStatus(slotKey: SlotKey, set: Set<string>) {
  const slot = build.value.slots[slotKey]
  if (!slot || slot.equipName === '（使用しない）') return false
  if (hasAliasInSet(slot.equipName, set)) return true
  return slot.enchants.some(enchant => enchant && hasAliasInSet(enchant, set))
    || (slot.cards || []).some(card => card && hasAliasInSet(card, set))
}

function slotClass(slotKey: SlotKey) {
  const isActive = slotHasSetStatus(slotKey, activeSetTokenNames.value)
  const isNear = !isActive && slotHasSetStatus(slotKey, nearSetTokenNames.value)
  return {
    'eb-slot-active': activeSlot.value === slotKey,
    'eb-slot-set-active': isActive,
    'eb-slot-set-near': isNear,
  }
}

function enchantSetStatusClass(effect: string) {
  const isActive = hasAliasInSet(effect, activeSetTokenNames.value)
  const isNear = !isActive && hasAliasInSet(effect, nearSetTokenNames.value)
  return {
    'set-active': isActive,
    'set-near': isNear,
  }
}

function cardSetStatusClass(card: string) {
  const isActive = hasAliasInSet(card, activeSetTokenNames.value)
  const isNear = !isActive && hasAliasInSet(card, nearSetTokenNames.value)
  return {
    'set-active': isActive,
    'set-near': isNear,
  }
}

function setActiveCard(cardIndex: number, cardName: string) {
  if (!activeSlot.value) return
  setCard(activeSlot.value, cardIndex, cardName)
}

function setActiveTranscendStage(stage: number) {
  if (!activeSlot.value) return
  setTranscendStage(activeSlot.value, stage)
}

const allSelectedCards = computed(() => {
  const list: { slotLabel: string; equipName: string; cardName: string }[] = []
  for (const s of EQUIP_SLOTS) {
    const slot = build.value.slots[s.key]
    if (!slot || slot.equipName === '（使用しない）') continue
    for (const card of slot.cards || []) {
      if (!card) continue
      list.push({ slotLabel: s.label, equipName: slot.equipName, cardName: card })
    }
  }
  return list
})

const {
  ratorioExportHasBuild,
  selectedRatorioJobId,
  ratorioJobLabel,
  ratorioExport,
  ratorioExportWarnings,
  ratorioCopyMessage,
  guardRatorioLink,
  copyRatorioUrl,
} = useRatorioExport({ build, ratorioIdMap })

watch(selectedRatorioJobId, () => {
  equipPickerLimit.value = EQUIP_PICKER_PAGE_SIZE
  crossResultLimit.value = CROSS_PAGE_SIZE
})

function buildSlotLabel(slotKey: SlotKey) {
  return EQUIP_SLOTS.find(s => s.key === slotKey)?.label ?? '該当部位'
}

function occupiedSlotName(slotKey: SlotKey) {
  const slot = build.value.slots[slotKey]
  if (!slot) return ''
  return slot.equipName === '（使用しない）' ? '使用しない' : slot.equipName
}

const {
  confirmState,
  confirmDialogEl,
  confirmPrimaryEl,
  askConfirm,
  resolveConfirm,
  onConfirmTab,
} = useConfirmDialog()

function confirmOverwriteSlot(slotKey: SlotKey, nextEquipName: string): Promise<boolean> {
  const currentName = occupiedSlotName(slotKey)
  if (!currentName) return Promise.resolve(true)
  return askConfirm(
    `${buildSlotLabel(slotKey)}には「${currentName}」がセットされています。「${nextEquipName}」で上書きしますか？`,
    '上書きする',
  )
}

async function resetBuildWithConfirm() {
  if (await askConfirm('現在のビルド内容（装備・エンチャント・カード）をすべてリセットします。よろしいですか？', 'リセットする')) {
    resetBuild()
  }
}

// --- ビルド管理（名前付き複数保存） ---
const selectedSavedName = ref('')
const savedBuildNames = computed(() => savedBuilds.value.map(b => b.name))

async function handleSaveBuild() {
  const name = build.value.name.trim()
  if (!name) {
    builderImportMessage.value = 'ビルド名を入力してください'
    builderImportWarning.value = true
    return
  }
  if (savedBuildNames.value.includes(name)) {
    if (!(await askConfirm(`保存済みのビルド「${name}」を上書きします。よろしいですか？`, '上書き保存'))) return
  }
  if (saveCurrentBuildAs(name)) {
    selectedSavedName.value = name
    builderImportMessage.value = `ビルド「${name}」を保存しました`
    builderImportWarning.value = false
  }
}

async function handleLoadBuild() {
  const name = selectedSavedName.value
  if (!name) return
  if (hasBuildContent.value) {
    if (!(await askConfirm(`編集中の内容を破棄して「${name}」を読み込みます。よろしいですか？`, '読み込む'))) return
  }
  if (loadSavedBuild(name)) {
    builderImportMessage.value = `ビルド「${name}」を読み込みました`
    builderImportWarning.value = false
    activeSlot.value = null
  }
}

async function handleDeleteBuild() {
  const name = selectedSavedName.value
  if (!name) return
  if (!(await askConfirm(`保存済みビルド「${name}」を削除します。よろしいですか？`, '削除する'))) return
  deleteSavedBuild(name)
  selectedSavedName.value = ''
  builderImportMessage.value = `ビルド「${name}」を削除しました`
  builderImportWarning.value = false
}

async function handleNewBuild() {
  if (hasBuildContent.value) {
    if (!(await askConfirm('編集中の内容を破棄して新規ビルドを作成します。よろしいですか？', '新規作成'))) return
  }
  newBuild()
  selectedSavedName.value = ''
  activeSlot.value = null
}

async function addEquipToBuilder(info: BuilderEquipTarget) {
  const candidates = getSlotCandidatesForEquip(info)
  if (candidates.length === 0) {
    builderImportMessage.value = `${info.equipName} を入れられる部位を判定できませんでした`
    builderImportWarning.value = true
    return false
  }

  let targetSlot: SlotKey | null = null
  const activeCandidate = activeSlot.value && candidates.includes(activeSlot.value)
    ? activeSlot.value
    : null

  if (activeCandidate) {
    if (!build.value.slots[activeCandidate] || await confirmOverwriteSlot(activeCandidate, info.equipName)) {
      targetSlot = activeCandidate
    } else {
      builderImportMessage.value = `${info.equipName} の追加をキャンセルしました`
      builderImportWarning.value = false
      return false
    }
  } else {
    targetSlot = candidates.find(slotKey => !build.value.slots[slotKey]) || null
  }

  if (!targetSlot) {
    const overwriteCandidate = candidates[0]
    if (!overwriteCandidate) {
      builderImportMessage.value = `${info.equipName} の追加先スロットを特定できませんでした`
      builderImportWarning.value = true
      return false
    }
    activeSlot.value = overwriteCandidate
    if (!(await confirmOverwriteSlot(overwriteCandidate, info.equipName))) {
      builderImportMessage.value = `${info.equipName} の追加をキャンセルしました`
      builderImportWarning.value = false
      return false
    }
    targetSlot = overwriteCandidate
  }

  const confirmedSlot = targetSlot
  setEquip(confirmedSlot, info.equipName, '')
  activeSlot.value = confirmedSlot
  builderImportMessage.value = `${info.equipName} を ${buildSlotLabel(confirmedSlot)} に追加しました`
  builderImportWarning.value = false
  return true
}

// 検索ドロワー（親ページ）からスロットへ装備を追加するための唯一の書込口
/** 外部（ページのディープリンク等）から特定スロットをアクティブにする */
function activateSlot(slotKey: SlotKey) {
  activeSlot.value = slotKey
}

defineExpose({ addEquip: addEquipToBuilder, activateSlot })

function findRequirementEquipInfo(req: SetRequirement): BuilderEquipTarget | undefined {
  const exact = findEnrichedEquipInfo(req.name, '')
  if (exact) return exact

  for (const npc of enchantData.value) {
    for (const pkg of npc.packages) {
      for (const equip of pkg.equipments) {
        if (normalizeSetName(equip.equipName) !== req.normalized) continue
        return findEnrichedEquipInfo(equip.equipName, npc.name)
      }
    }
  }

  return undefined
}

const canAddRequirement = (req: SetRequirement) => Boolean(findRequirementEquipInfo(req))

async function addMissingRequirementToBuilder(req: SetRequirement) {
  const info = findRequirementEquipInfo(req)
  if (!info) {
    builderImportMessage.value = `${req.name} はビルダーに追加できる装備として見つかりませんでした`
    builderImportWarning.value = true
    return
  }
  await addEquipToBuilder(info)
}
</script>

<style lang="scss">
@use '~/assets/css/boss-guide.scss';
@use '~/assets/css/monster-map.scss';
@use '~/assets/css/equip-builder.scss';
</style>
