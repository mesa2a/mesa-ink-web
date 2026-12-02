<!-- pages/tool/enchant/index.vue -->
<template>
  <div class="boss-guide-page">
    <div class="breadcrumb-wrap">
      <GameBreadcrumb :items="[{ text: 'ツール一覧', to: '/ro/tool' }, { text: 'エンチャント支援ツール' }]" />
    </div>
    <div class="boss-guide-header">
      <h1 class="boss-guide-title">エンチャント支援ツール</h1>
      <p class="boss-guide-desc">装備を組みながら、各スロットの候補をエンチャント効果から逆引き検索できます。</p>
    </div>

    <ToolDataStatus :pending="pending" :error="error" @retry="refresh" />

    <template v-if="enchantData && !pending && !error">
      <!-- ビルダー（検索はスロットのパネル内に統合） -->
      <EquipBuilderPanel
        ref="builderRef"
        :enchant-data="enchantData ?? []"
        :pending="pending"
      />
    </template>

    <section class="tool-related-note" aria-labelledby="tool-related-title">
      <h2 id="tool-related-title" class="tool-related-title">このツールについて</h2>
      <p class="tool-related-desc">エンチャント支援ツールを作った理由や、装備を組みながら効果を逆引きする使い方を記事にまとめています。</p>
      <div class="mm-data-notice enchant-data-notice-bottom">
        <p class="mm-data-date" v-if="metaData">データ更新日: {{ metaData.updatedAt }}</p>
        <p class="mm-data-source">
          本ツールのデータは<a href="https://ragnarokonline.gungho.jp/gameguide/system/equip-powerup/" target="_blank" rel="noopener">RO公式 装備品強化</a>ページ群から取得しています。
          権利者からの要請があった場合は速やかに対応いたします。
        </p>
        <p class="mm-data-caution">
          失敗時の挙動は公式情報と調査結果をもとに掲載していますが、実際にエンチャントする前に必ずゲーム内の案内をご確認ください。本ツールの表示とゲーム内表示が異なる場合は、ゲーム内表示を優先してください。
        </p>
      </div>
      <NuxtLink to="/ro/blog/2026-06-08" class="tool-related-link">紹介記事を読む</NuxtLink>
    </section>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { EnchantNpc } from '~/data/enchant/types'
import { EQUIP_SLOTS, type SlotKey } from '~/utils/equipSlotInference'
import { sanitizeQueryParam } from '~/utils/queryParam'

definePageMeta({
  layout: 'game',
  viewTransition: 'always'
})

useGameMeta({
  title: 'エンチャント支援ツール',
  description: 'ラグナロクオンラインの装備ビルダー。各スロットの装備をエンチャント効果から逆引き検索して組み立てられます。',
  path: '/ro/tool/enchant',
})

const route = useRoute()

const { data: enchantData, pending, error, refresh } = useFetch<EnchantNpc[]>('/data/special-enchant-client.json', {
  lazy: true,
  server: false,
  deep: false,
})

const { data: metaData } = useFetch<{ updatedAt: string; source: string }>('/data/enchant-meta.json', {
  lazy: true,
  server: false,
})

// ビルダーへの参照（defineExpose した activateSlot を呼ぶ）
const builderRef = ref<{ activateSlot: (slotKey: SlotKey) => void } | null>(null)

// 直リンク ?slot=<スロットキー> で該当スロットを開く（クライアント限定）
const activateDeepLinkedSlot = () => {
  const slot = sanitizeQueryParam(route.query.slot)
  if (!slot || !EQUIP_SLOTS.some(s => s.key === slot) || !builderRef.value) return
  builderRef.value.activateSlot(slot as SlotKey)
}

watch(enchantData, async (value) => {
  if (!value) return
  await nextTick()
  activateDeepLinkedSlot()
}, { immediate: true })
</script>

<style lang="scss">
@use '~/assets/css/boss-guide.scss';
@use '~/assets/css/monster-map.scss';
/* enchant-tool.scss は EquipBuilderPanel 等の .enchant-* / .eb-* 系クラスに適用させるため
   scoped ではなくグローバルで読み込む。セレクタはすべて固有クラスのため漏れの心配はない */
@use '~/assets/css/enchant-tool.scss';
</style>
