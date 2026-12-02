<template>
  <section class="survey-dashboard" aria-label="型・ステータス・装備の集計結果">
    <p class="survey-meta">2026年夏・全{{ survey.total }}構成／集計日 {{ formattedDate }}</p>

    <div class="type-overview" aria-label="型別の構成数">
      <div
        v-for="type in survey.types"
        :key="type.key"
        class="type-overview-card"
        :style="typeStyle(type)"
      >
        <div class="type-overview-top">
          <span>{{ type.label }}</span>
          <strong>{{ type.count }}<small>件</small></strong>
        </div>
        <div class="overview-track" aria-hidden="true">
          <span :style="{ width: percentage(type.count, survey.total) + '%' }" />
        </div>
        <p>{{ percentage(type.count, survey.total) }}% · 明記 {{ type.explicit }}／編集 {{ type.inferred }}</p>
      </div>
    </div>

    <div class="dashboard-legend">
      <span><i class="legend-dot exact" />色分け：同じ実値の人数</span>
      <span><i class="legend-dot other" />灰色：1人だけだった実値</span>
      <span>各行の合計は型の構成数と一致</span>
    </div>

    <article
      v-for="type in survey.types"
      :key="type.key"
      class="type-section"
      :style="typeStyle(type)"
    >
      <header class="type-header">
        <div>
          <span class="type-index">型別集計</span>
          <h3>{{ type.label }}</h3>
        </div>
        <div class="type-count"><strong>{{ type.count }}</strong><span>構成</span></div>
      </header>

      <div class="stat-panels">
        <section class="stat-panel">
          <div class="subheading">
            <h4>基本ステータス</h4>
            <span>実値：人数</span>
          </div>
          <div class="distribution-list">
            <div v-for="status in type.baseStatus" :key="status.label" class="distribution-row">
              <div class="status-heading">
                <strong>{{ status.label }}</strong>
                <span>合計 {{ type.count }}人</span>
              </div>
              <div class="distribution-content">
                <div class="distribution-track" :aria-label="`${status.label}の実値分布`">
                  <span
                    v-for="(entry, index) in status.values"
                    :key="entry.value"
                    class="distribution-segment"
                    :style="segmentStyle(entry.count, type.count, index)"
                    :title="`${entry.value}：${entry.count}人`"
                  />
                  <span
                    v-if="status.otherCount"
                    class="distribution-segment other"
                    :style="{ width: percentage(status.otherCount, type.count) + '%' }"
                    :title="`その他の実値：${status.otherCount}人`"
                  />
                </div>
                <div class="value-chips">
                  <span v-for="entry in status.values" :key="entry.value"><b>{{ entry.value }}</b><i>：</i>{{ entry.count }}人</span>
                  <span v-if="status.otherCount" class="other-chip"><b>単独値</b><i>：</i>各1人 × {{ status.otherCount }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="stat-panel">
          <div class="subheading">
            <h4>特性ステータス</h4>
            <span>0を含む実値：人数</span>
          </div>
          <div class="distribution-list">
            <div v-for="status in type.traitStatus" :key="status.label" class="distribution-row">
              <div class="status-heading">
                <strong>{{ status.label }}</strong>
                <span>合計 {{ type.count }}人</span>
              </div>
              <div class="distribution-content">
                <div class="distribution-track" :aria-label="`${status.label}の実値分布`">
                  <span
                    v-for="(entry, index) in status.values"
                    :key="entry.value"
                    class="distribution-segment"
                    :style="segmentStyle(entry.count, type.count, index)"
                    :title="`${entry.value}：${entry.count}人`"
                  />
                  <span
                    v-if="status.otherCount"
                    class="distribution-segment other"
                    :style="{ width: percentage(status.otherCount, type.count) + '%' }"
                    :title="`その他の実値：${status.otherCount}人`"
                  />
                </div>
                <div class="value-chips">
                  <span v-for="entry in status.values" :key="entry.value"><b>{{ entry.value }}</b><i>：</i>{{ entry.count }}人</span>
                  <span v-if="status.otherCount" class="other-chip"><b>単独値</b><i>：</i>各1人 × {{ status.otherCount }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section class="equipment-section">
        <div class="subheading equipment-heading">
          <h4>部位別の採用上位</h4>
          <span>同数は「／」で併記</span>
        </div>
        <div class="equipment-grid">
          <div v-for="slot in type.equipment" :key="slot.slot" class="equipment-card">
            <div class="slot-icon"><component :is="slotIcons[slot.icon]" :size="18" aria-hidden="true" /></div>
            <div class="equipment-copy">
              <span class="slot-name">{{ slot.slot }}</span>
              <div v-for="(entry, index) in slot.entries" :key="`${entry.name}-${index}`" class="equipment-entry" :class="{ muted: !entry.count }">
                <b>{{ index + 1 }}</b>
                <span>{{ entry.name }}</span>
                <strong v-if="entry.count">{{ entry.count }}<small>/{{ type.count }}</small></strong>
              </div>
            </div>
          </div>
        </div>
      </section>
    </article>
  </section>
</template>

<script setup lang="ts">
import { Badge, Crown, Feather, Footprints, Gem, Glasses, Shield, Shirt, Sword } from 'lucide-vue-next'
import { cardinalSurvey2026Summer as survey, type SurveyTypeSummary } from '~/data/cardinal-survey-2026-summer'

const slotIcons: Record<string, unknown> = {
  crown: Crown,
  glasses: Glasses,
  badge: Badge,
  shirt: Shirt,
  sword: Sword,
  shield: Shield,
  feather: Feather,
  footprints: Footprints,
  gem: Gem,
}

const percentage = (value: number, total: number) => total ? Math.round((value / total) * 1000) / 10 : 0

const segmentStyle = (count: number, total: number, index: number) => ({
  width: `${percentage(count, total)}%`,
  '--segment-strength': `${38 + (index % 5) * 12}%`,
})

const typeStyle = (type: SurveyTypeSummary) => ({
  '--survey-color': type.color,
  '--survey-pale': type.pale,
})

const formattedDate = survey.checkedAt.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1.$2.$3')
</script>

<style scoped lang="scss">
.survey-dashboard {
  margin: 1.75rem 0 3rem;
  color: var(--color-text);
  font-size: 0.9rem;
  font-family: 'M PLUS Rounded 1c', sans-serif;
}

.survey-meta {
  margin: 0 0 0.75rem !important;
  color: var(--color-text-light);
  font-size: 0.72rem;
  text-align: right;
}

.type-overview {
  display: grid;
  margin: 0;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.type-overview-card { padding: 0.85rem 0.8rem; background: transparent; border-right: 1px solid var(--color-border-light); }
.type-overview-card:last-child { border-right: 0; }
.type-overview-top { display: flex; align-items: center; justify-content: space-between; gap: 0.4rem; }
.type-overview-top > span { color: var(--survey-color); font-weight: 900; }
.type-overview-top strong { color: var(--color-text); font-size: 1.2rem; }
.type-overview-top small { margin-left: 0.1rem; font-size: 0.62rem; }
.overview-track { height: 0.25rem; margin-top: 0.55rem; overflow: hidden; background: var(--color-border-light); border-radius: 2px; }
.overview-track span { display: block; height: 100%; background: var(--survey-color); border-radius: inherit; opacity: .8; }
.type-overview-card p { margin: 0.45rem 0 0; color: var(--color-text-light); font-size: 0.62rem; line-height: 1.5; }

.dashboard-legend {
  display: flex;
  margin: 1rem 0 2.5rem;
  padding: 0.7rem 0.85rem;
  flex-wrap: wrap;
  gap: 0.45rem 1rem;
  color: var(--color-text-light);
  background: rgba(255, 242, 245, 0.45);
  border-left: 3px solid var(--color-accent);
  font-size: 0.68rem;
}

.dashboard-legend span { display: inline-flex; align-items: center; gap: 0.35rem; }
.legend-dot { width: 0.65rem; height: 0.65rem; border-radius: 3px; }
.legend-dot.exact { background: #9c4963; }
.legend-dot.other { background: #ded4d8; }

.type-section {
  margin: 0 0 3.5rem;
  background: transparent;
}

.type-header {
  display: flex;
  position: relative;
  padding: 0.45rem 0 0.5rem 0.75rem;
  align-items: flex-end;
  justify-content: space-between;
  color: var(--color-primary);
  background: transparent;
  border-left: 4px solid var(--color-secondary);
  border-bottom: 1px solid var(--color-border);
}

.type-index { color: var(--color-text-light); font-size: 0.6rem; font-weight: 700; letter-spacing: 0.08em; }
.type-header h3 { margin: 0.08rem 0 0 !important; padding: 0 !important; color: var(--color-text) !important; border: 0 !important; font-size: 1.22rem !important; }
.type-header h3::after { display: none !important; }
.type-count { display: flex; align-items: baseline; gap: 0.25rem; }
.type-count strong { color: var(--survey-color); font-size: 1.35rem; line-height: 1; }
.type-count span { font-size: 0.65rem; font-weight: 800; }

.stat-panels { display: grid; grid-template-columns: 1fr; gap: 2rem; padding: 1.5rem 0.75rem 0; }
.stat-panel { min-width: 0; padding: 0; background: transparent; border: 0; }
.subheading { display: flex; margin-bottom: 0.85rem; align-items: center; justify-content: space-between; gap: 0.5rem; }
.subheading h4 { margin: 0 !important; padding: 0.15rem 0 0.15rem 0.55rem !important; color: var(--color-text); border-left: 2px solid var(--color-accent) !important; font-size: 0.82rem !important; }
.subheading > span { color: #99888e; font-size: 0.62rem; }
.distribution-list { display: grid; gap: 0; }
.distribution-row { padding: 0.85rem 0.3rem; background: transparent; border-bottom: 1px dashed rgba(196, 182, 168, 0.5); }
.distribution-row:first-child { border-top: 1px dashed rgba(196, 182, 168, 0.5); }
.status-heading { display: flex; margin-bottom: 0.6rem; align-items: baseline; justify-content: space-between; gap: 1rem; }
.status-heading strong { color: var(--survey-color); font-size: 0.76rem; letter-spacing: 0.06em; }
.status-heading span { color: #a08f96; font-size: 0.58rem; white-space: nowrap; }
.distribution-content { min-width: 0; }
.distribution-track { display: flex; height: 0.62rem; overflow: hidden; background: #f1e9ec; border-radius: 2px; }
.distribution-segment { display: block; height: 100%; flex: 0 0 auto; background: color-mix(in srgb, var(--survey-color) var(--segment-strength), white); border-right: 1px solid rgba(255, 255, 255, 0.8); }
.distribution-segment:first-child { border-radius: 2px 0 0 2px; }
.distribution-segment:last-child { border-right: 0; border-radius: 0 2px 2px 0; }
.distribution-segment:only-child { border-radius: 2px; }
.distribution-segment.other { background: #ded4d8; }
.value-chips { display: flex; margin-top: 0.55rem; flex-wrap: wrap; gap: 0.38rem; }
.value-chips span { display: inline-flex; padding: 0.18rem 0.18rem; align-items: baseline; gap: 0.08rem; color: var(--color-text); background: transparent; border: 0; border-radius: 0; font-size: 0.64rem; line-height: 1.35; white-space: nowrap; }
.value-chips span + span::before { content: '・'; margin-right: 0.16rem; color: var(--color-border); }
.value-chips b { color: var(--survey-color); font-size: 0.68rem; }
.value-chips i { color: #a08e95; font-style: normal; }
.value-chips .other-chip { color: var(--color-text-light); background: transparent; }
.value-chips .other-chip b { color: #796970; }

.equipment-section { padding: 2rem 0.75rem 0; }
.equipment-heading { margin: 0 0 0.85rem; }
.equipment-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0; border-top: 1px solid var(--color-border); }
.equipment-card { display: flex; min-width: 0; padding: 0.8rem 0.5rem; gap: 0.65rem; background: transparent; border-bottom: 1px solid var(--color-border-light); border-radius: 0; }
.equipment-card:nth-child(odd) { padding-right: 0.9rem; border-right: 1px solid var(--color-border-light); }
.equipment-card:nth-child(even) { padding-left: 0.9rem; }
.slot-icon { display: grid; width: 1.7rem; height: 1.7rem; flex: 0 0 1.7rem; place-items: center; color: var(--survey-color); background: transparent; border: 1px solid color-mix(in srgb, var(--survey-color) 26%, white); border-radius: 50%; }
.equipment-copy { min-width: 0; flex: 1; }
.slot-name { display: block; margin-bottom: 0.28rem; color: var(--survey-color); font-size: 0.62rem; font-weight: 900; }
.equipment-entry { display: grid; grid-template-columns: 0.9rem minmax(0, 1fr) auto; align-items: start; gap: 0.25rem; color: #57474e; font-size: 0.66rem; line-height: 1.45; }
.equipment-entry + .equipment-entry { margin-top: 0.18rem; padding-top: 0.18rem; border-top: 1px dashed rgba(100, 75, 84, 0.13); }
.equipment-entry > b { display: grid; width: 0.85rem; height: 0.85rem; place-items: center; color: var(--survey-color); background: transparent; border: 1px solid color-mix(in srgb, var(--survey-color) 24%, white); border-radius: 2px; font-size: 0.5rem; }
.equipment-entry > span { min-width: 0; overflow-wrap: anywhere; }
.equipment-entry > strong { color: var(--survey-color); font-size: 0.7rem; white-space: nowrap; }
.equipment-entry > strong small { font-size: 0.52rem; }
.equipment-entry.muted { color: #b0a1a7; }

@media (max-width: 800px) {
  .type-overview { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .type-overview-card:nth-child(2) { border-right: 0; }
  .type-overview-card:nth-child(-n + 2) { border-bottom: 1px solid var(--color-border-light); }
}

@media (max-width: 520px) {
  .type-overview-card { padding: 0.75rem; }
  .type-overview-top { align-items: flex-start; flex-direction: column; }
  .stat-panels { padding: 1.25rem 0.15rem 0; gap: 1.75rem; }
  .distribution-row { padding: 0.8rem 0.15rem; }
  .value-chips { gap: 0.32rem; }
  .equipment-section { padding: 1.75rem 0.15rem 0; }
  .equipment-grid { grid-template-columns: 1fr; }
  .equipment-card:nth-child(odd),
  .equipment-card:nth-child(even) { padding: 0.8rem 0.35rem; border-right: 0; }
}
</style>
