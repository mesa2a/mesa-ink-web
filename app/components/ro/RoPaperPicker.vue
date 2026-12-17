<template>
  <fieldset class="paper-picker">
    <legend>ルーズリーフの状態</legend>
    <div class="paper-options">
      <label v-for="option in options" :key="option.value">
        <input v-model="condition" type="radio" :name="group" :value="option.value" />
        <span class="sample" :class="option.value" aria-hidden="true"></span>
        {{ option.label }}
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { useId } from 'vue'
import { DEFAULT_RO_PAPER_CONDITION, type RoPaperCondition } from '~/utils/roPaper'

const condition = defineModel<RoPaperCondition>({ default: DEFAULT_RO_PAPER_CONDITION })
const group = useId()
const options = [
  { value: 'fresh', label: '新品' },
  { value: 'worn', label: '使い込み' },
  { value: 'tears', label: '涙の跡' },
] satisfies { value: RoPaperCondition; label: string }[]
</script>

<style scoped>
.paper-picker {
  grid-column: span 2;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

legend {
  margin-bottom: .38rem;
  color: #66535c;
  font-size: .76rem;
  font-weight: 800;
}

.paper-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: .45rem;
}

label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  padding: .32rem;
  color: #614c55;
  background: #fffdfa;
  border: 1px solid #dfd0d4;
  border-radius: 8px;
  font-size: .82rem;
  font-weight: 700;
  cursor: pointer;
}

input { accent-color: #ac4261; cursor: pointer; }
label:hover { border-color: #ce869b; }
label:has(:checked) {
  color: #90334f;
  background: #fff3f6;
  border-color: #bd5472;
  box-shadow: inset 0 0 0 1px #bd5472;
}
label:has(:focus-visible) { outline: 2px solid #8b334d; outline-offset: 2px; }

.sample {
  width: 2.7rem;
  height: 2rem;
  background:
    var(--stain, none),
    var(--fold, none),
    radial-gradient(circle, #c9c1b6 1px, transparent 1.6px) 1px 1px / 6px 7px repeat-y,
    linear-gradient(90deg, transparent 8px, #f0b9be 8px 9px, transparent 9px),
    repeating-linear-gradient(transparent 0 6px, #d9e6eb 6px 7px),
    #fffefa;
  border: 1px solid #e1d9cb;
  box-shadow: 1px 2px 3px #70533725;
}
.fresh {
  background:
    radial-gradient(circle, #d3dae2 1px, transparent 1.6px) 1px 1px / 6px 7px repeat-y,
    linear-gradient(90deg, transparent 8px, #eeabb4 8px 9px, transparent 9px),
    repeating-linear-gradient(transparent 0 6px, #cfe1ea 6px 7px),
    #ffffff;
  border-color: #d6dde6;
  box-shadow: 1px 1px 2px rgba(68, 80, 96, 0.12);
}
.worn, .tears {
  --fold: linear-gradient(137deg, #deceac, #fff 17%, #b9ac9980 18%, transparent 26%),
    linear-gradient(144deg, transparent 72%, #8166414a 83%, white 86%);
  transform: rotate(-4deg);
}
.tears {
  --stain: url('../../assets/css/ro-tear-stains.svg') right center / 85% auto no-repeat;
  transform: rotate(3deg);
}

@media (min-width: 901px) and (max-width: 1130px) {
  label { gap: .25rem; font-size: .76rem; }
  .sample { width: 2rem; }
}
@media (max-width: 600px) {
  .paper-picker { grid-column: 1 / -1; }
  .paper-options { gap: .32rem; }
  label { flex-wrap: wrap; gap: .35rem; padding: .55rem .1rem; font-size: .74rem; }
  .sample { order: -1; margin-inline: calc(50% - 1.35rem); }
}
</style>
