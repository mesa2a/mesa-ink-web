<template>
  <div class="mm-card" :class="{ 'mm-card-boss': isBoss || isMvp }">
    <!-- ヘッダー: モンスター名・基本情報 -->
    <div class="mm-card-header">
      <div class="mm-card-name-row">
        <h3 class="mm-card-name">{{ monster.jname }}</h3>
        <button
          type="button"
          class="mm-fav-btn"
          :class="{ active: isFav }"
          :aria-label="isFav ? 'お気に入りから外す' : 'お気に入りに追加'"
          @click.stop="$emit('toggleFavorite', monster.jname)"
        >{{ isFav ? '★' : '☆' }}</button>
      </div>
      <div class="mm-card-badges">
        <button
          ref="badgeRef"
          type="button"
          class="mm-badge mm-badge-elem-hover"
          :class="elementClass"
          :aria-expanded="showTooltip"
          :aria-controls="tooltipId"
          @mouseenter="showTooltip = true"
          @mouseleave="showTooltip = false"
          @focus="showTooltip = true"
          @blur="showTooltip = false"
          @click.stop="showTooltip = !showTooltip"
        >
          {{ monster.element }}
        </button>
        <!-- 属性相性ツールチップ（body直下に出す） -->
        <Teleport to="body">
          <div v-if="showTooltip" :id="tooltipId" role="tooltip" class="mm-elem-tooltip" :style="tooltipStyle" @mouseenter="showTooltip = true" @mouseleave="showTooltip = false" @click.stop>
            <div class="mm-elem-tooltip-title">{{ monster.element }} への攻撃属性</div>
            <div v-for="row in allElementDamage" :key="row.element" class="mm-elem-tooltip-row" :class="damageClass(row.damage)">
              <span class="mm-elem-tooltip-name">{{ row.element }}</span>
              <span class="mm-elem-tooltip-value">{{ row.damage }}%</span>
            </div>
          </div>
        </Teleport>
        <span class="mm-badge mm-badge-race">{{ monster.race }}</span>
        <span class="mm-badge mm-badge-size">{{ monster.size }}</span>
        <span v-if="isMvp" class="mm-badge mm-badge-type mm-type-mvp">MVP</span>
        <span v-else-if="isBoss" class="mm-badge mm-badge-type mm-type-boss">ボス</span>
      </div>
      <span v-if="monster.trait" class="mm-trait">{{ monster.trait }}</span>
    </div>

    <div class="mm-card-body">
      <!-- 命中率・回避率（HIT/FLEE入力時のみ） -->
      <div v-if="hitRate || fleeRate" class="mm-battle-result">
        <div v-if="hitRate" class="mm-battle-item" :class="battleClass(hitRate)">
          <span class="mm-battle-item-label">命中率</span>
          <span class="mm-battle-item-value">{{ hitRate }}%</span>
          <span class="mm-battle-item-sub">100%必要HIT: {{ monster.hit100 }}</span>
        </div>
        <div v-if="fleeRate" class="mm-battle-item" :class="battleClass(fleeRate)">
          <span class="mm-battle-item-label">回避率</span>
          <span class="mm-battle-item-value">{{ fleeRate }}%</span>
          <span class="mm-battle-item-sub">95%必要FLEE: {{ monster.flee95 }}</span>
          <span v-if="maxMobs95 && maxMobs95 >= 2" class="mm-battle-item-sub">95%維持: {{ maxMobs95 }}体まで</span>
          <span v-else-if="fleeRate >= 95" class="mm-battle-item-sub">95%維持: 2体まで</span>
        </div>
      </div>

      <!-- 基本ステータス（常時表示） -->
      <div class="mm-stats">
        <div class="mm-stat"><span class="mm-stat-label">Lv</span><span class="mm-stat-value">{{ monster.level }}</span></div>
        <div class="mm-stat"><span class="mm-stat-label">HP</span><span class="mm-stat-value">{{ formatNumber(monster.hp) }}</span></div>
        <div class="mm-stat"><span class="mm-stat-label">Atk</span><span class="mm-stat-value">{{ monster.atk }}</span></div>
        <div class="mm-stat"><span class="mm-stat-label">Matk</span><span class="mm-stat-value">{{ monster.matk }}</span></div>
        <div class="mm-stat"><span class="mm-stat-label">Def</span><span class="mm-stat-value">{{ monster.def }}</span></div>
        <div class="mm-stat"><span class="mm-stat-label">Mdef</span><span class="mm-stat-value">{{ monster.mdef }}</span></div>
        <div class="mm-stat"><span class="mm-stat-label">BaseExp</span><span class="mm-stat-value">{{ formatNumber(monster.baseExp) }}</span></div>
        <div class="mm-stat"><span class="mm-stat-label">JobExp</span><span class="mm-stat-value">{{ formatNumber(monster.jobExp) }}</span></div>
      </div>

      <!-- 詳細ステータス（開閉式） -->
      <details class="mm-details">
        <summary class="mm-details-summary">詳細ステータス</summary>
        <div class="mm-details-body">
          <!-- 攻防 -->
          <div class="mm-detail-group">
            <h5 class="mm-detail-group-title">攻防・耐性</h5>
            <div class="mm-stats">
              <div class="mm-stat"><span class="mm-stat-label">Res</span><span class="mm-stat-value">{{ monster.res }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">Mres</span><span class="mm-stat-value">{{ monster.mres }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">95%Flee</span><span class="mm-stat-value">{{ monster.flee95 }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">100%Hit</span><span class="mm-stat-value">{{ monster.hit100 }}</span></div>
            </div>
          </div>
          <!-- 6ステータス -->
          <div class="mm-detail-group">
            <h5 class="mm-detail-group-title">ステータス</h5>
            <div class="mm-stats">
              <div class="mm-stat"><span class="mm-stat-label">Str</span><span class="mm-stat-value">{{ monster.str }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">Agi</span><span class="mm-stat-value">{{ monster.agi }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">Vit</span><span class="mm-stat-value">{{ monster.vit }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">Int</span><span class="mm-stat-value">{{ monster.int }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">Dex</span><span class="mm-stat-value">{{ monster.dex }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">Luk</span><span class="mm-stat-value">{{ monster.luk }}</span></div>
            </div>
          </div>
          <!-- 移動・行動 -->
          <div class="mm-detail-group">
            <h5 class="mm-detail-group-title">移動・行動</h5>
            <div class="mm-stats">
              <div class="mm-stat"><span class="mm-stat-label">射程</span><span class="mm-stat-value">{{ monster.range }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">移動速度</span><span class="mm-stat-value">{{ monster.moveSpeed }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">感知</span><span class="mm-stat-value">{{ monster.detectRange }}</span></div>
              <div class="mm-stat"><span class="mm-stat-label">追跡</span><span class="mm-stat-value">{{ monster.chaseRange }}</span></div>
            </div>
          </div>
          <!-- 行動パターン -->
          <div v-if="monster.aiPattern" class="mm-detail-group">
            <h5 class="mm-detail-group-title">行動パターン</h5>
            <p class="mm-detail-text">{{ monster.aiPattern }}</p>
          </div>
          <!-- 使用スキル -->
          <div v-if="monster.skills.length > 0" class="mm-detail-group">
            <h5 class="mm-detail-group-title">使用スキル</h5>
            <div class="mm-skill-list">
              <span v-for="(skill, i) in monster.skills" :key="i" class="mm-skill-tag">{{ skill }}</span>
            </div>
          </div>
        </div>
      </details>

      <!-- ドロップアイテム -->
      <div v-if="monster.drops.length > 0" class="mm-section">
        <h4 class="mm-section-title">ドロップ</h4>
        <ul class="mm-drop-list">
          <li v-for="(drop, i) in monster.drops" :key="i" class="mm-drop-item" :class="`mm-rate-${drop.rate}`">
            <a :href="`https://rotool.gungho.jp/item/${drop.itemId}/0/`" target="_blank" rel="noopener" class="mm-drop-link" @click.stop>{{ decodeHtmlEntities(drop.name) }}</a><span class="mm-drop-rate">{{ estimateRate(drop.rate) }}</span>
          </li>
        </ul>
      </div>

      <!-- MVPドロップ -->
      <div v-if="monster.mvpDrops.length > 0" class="mm-section">
        <h4 class="mm-section-title">MVP報酬</h4>
        <ul class="mm-drop-list">
          <li v-for="(drop, i) in monster.mvpDrops" :key="i" class="mm-drop-item" :class="`mm-rate-${drop.rate}`">
            <a :href="`https://rotool.gungho.jp/item/${drop.itemId}/0/`" target="_blank" rel="noopener" class="mm-drop-link" @click.stop>{{ decodeHtmlEntities(drop.name) }}</a><span class="mm-drop-rate">{{ estimateRate(drop.rate) }}</span>
          </li>
        </ul>
      </div>

      <!-- 出現マップ -->
      <div v-if="monster.maps.length > 0" class="mm-section">
        <h4 class="mm-section-title">出現マップ</h4>
        <table class="mm-spawn-table">
          <thead>
            <tr>
              <th>マップ</th>
              <th>配置数</th>
              <th>再出現</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(map, i) in monster.maps" :key="i">
              <td class="mm-spawn-map">
                <button class="mm-spawn-link" @click.stop="$emit('filterByMap', map.mapName)">{{ map.mapName }}</button>
              </td>
              <td class="mm-spawn-count">{{ map.spawnCount || '-' }}</td>
              <td class="mm-spawn-respawn">{{ formatRespawn(map.respawnSeconds) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MonsterEntry } from '~/data/monster-map/types'
import { useId } from 'vue'
import { getAllElementDamage } from '~/data/monster-map/element-table'
import {
  battleClass,
  damageClass,
  elementAttrClass,
  estimateRate,
  formatNumber,
  formatRespawn,
  isBoss as isBossMonster,
  isMvp as isMvpMonster,
} from '~/utils/monsterDisplay'
import { decodeHtmlEntities } from '~/utils/htmlEntities'

const props = defineProps<{
  monster: MonsterEntry
  isFav?: boolean
  hitRate?: number
  fleeRate?: number
  maxMobs95?: number
}>()

defineEmits<{
  toggleFavorite: [name: string]
  filterByMap: [mapName: string]
}>()

const showTooltip = ref(false)
const tooltipId = useId()
const badgeRef = ref<HTMLElement | null>(null)
const allElementDamage = computed(() => getAllElementDamage(props.monster.element))

// ツールチップ表示時にバッジの位置からスタイルを計算
const tooltipStyle = ref<Record<string, string>>({})
watch(showTooltip, (val: boolean) => {
  if (!val || !badgeRef.value) return
  nextTick().then(() => {
    if (!badgeRef.value) return
    const rect = badgeRef.value.getBoundingClientRect()
    const style: Record<string, string> = {}

    // 横位置: 右半分なら左寄せ
    if (rect.left > window.innerWidth / 2) {
      style.right = `${window.innerWidth - rect.right}px`
    } else {
      style.left = `${rect.left}px`
    }

    // 縦位置: 下に余裕がなければ上に出す
    if (rect.bottom + 350 > window.innerHeight) {
      style.bottom = `${window.innerHeight - rect.top + 4}px`
    } else {
      style.top = `${rect.bottom + 4}px`
    }

    tooltipStyle.value = style
  })
})

const isMvp = computed(() => isMvpMonster(props.monster))
const isBoss = computed(() => isBossMonster(props.monster))
const elementClass = computed(() => `mm-badge-elem ${elementAttrClass(props.monster.element)}`)
</script>
