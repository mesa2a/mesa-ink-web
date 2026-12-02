<template>
  <template v-if="isRoCharacter">
    <div class="ro-box">
      <div
        class="ro-balloon"
        :class="[`ro-balloon-${position}`, `ro-balloon-${roEmotion}`]"
      >
        <span class="ro-balloon-icon" :class="`ro-balloon-icon-${characterKey}`">
          <img
            :src="emotionIcon"
            :alt="character"
            loading="lazy"
            decoding="async"
            width="84"
            height="84"
          />
        </span>
        <div class="ro-balloon-text">
          <span class="ro-balloon-tail" aria-hidden="true"></span>
          <slot />
        </div>
      </div>
    </div>
  </template>
  <ClientOnly v-else>
    <div class="box">
      <div class="balloon" :class="{ 'balloon-right': position === 'right', 'balloon-left': position === 'left' }">
        <span class="char-frame">
          <img :src="emotionIcon" :alt="character" loading="lazy" />
        </span>
        <p>
          <slot />
        </p>
      </div>
    </div>
  </ClientOnly>
</template>

<script lang="ts">
const emotionIconAliases: Record<string, string> = {
  angry: 'angry',
  confident: 'happy',
  confused: 'surprised',
  cry: 'cry',
  curious: 'surprised',
  excited: 'excited',
  frustrated: 'panic',
  happy: 'happy',
  neutral: 'normal',
  normal: 'normal',
  overwhelmed: 'panic',
  panic: 'panic',
  pleased: 'happy',
  proud: 'happy',
  question: 'surprised',
  relieved: 'happy',
  sad: 'cry',
  satisfied: 'happy',
  serious: 'normal',
  surprise: 'surprised',
  surprised: 'surprised',
  thinking: 'surprised',
  tired: 'panic',
  troubled: 'panic',
  worried: 'panic',
}

const roEmotions = new Set(['happy', 'angry', 'cry', 'panic', 'normal'])
const roCharacters = new Set(['cd', 'se'])
</script>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  character: {
    type: String,
    required: true,
  },
  emotion: {
    type: String,
    default: 'neutral',
    validator: (value: string) => Object.hasOwn(emotionIconAliases, value),
  },
  position: {
    type: String,
    default: 'left',
    validator: (value: string) => ['left', 'right'].includes(value),
  },
})

const characterKey = computed(() => props.character.toLowerCase())
const isRoCharacter = computed(() => roCharacters.has(characterKey.value))

const roEmotion = computed(() => {
  if (roEmotions.has(props.emotion)) return props.emotion
  const mapped = emotionIconAliases[props.emotion] || 'normal'
  return roEmotions.has(mapped) ? mapped : 'normal'
})

const emotionIcon = computed(() => {
  if (isRoCharacter.value) {
    return `/chara-icon/sticker-bust-display/${characterKey.value}_${roEmotion.value}.png`
  }
  const character = characterKey.value === 'yui' ? 'yui2' : characterKey.value
  const emotion = emotionIconAliases[props.emotion] || 'normal'
  return `/character-icons/${character}_${emotion}.png`
})
</script>

<style scoped>
/* Tech blog character dialog */
.balloon {
  display: flex;
  justify-content: center;
  align-items: start;
  gap: 0 22px;
  margin: 20px 0;

  > .char-frame {
    flex: 0 0 80px;
    width: 80px;
    height: 80px;
    border-radius: 8px;
    background-color: var(--color-dialog-bg);
    overflow: hidden;
    display: block;
    pointer-events: none;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      transform: scale(1.5) translateY(-5%);
      transform-origin: center top;
    }
  }

  > p {
    position: relative;
    display: flex;
    align-items: center;
    width: 500px;
    min-height: 80px;
    margin: 0;
    padding: 0.8em 1em;
    margin-right: 100px;
    border-radius: 5px;
    background-color: var(--color-dialog-bg);
    color: var(--color-dialog-text);
  }
}

.balloon-left {
  text-align: left;
  margin-right: auto;
  margin-left: 10px;

  p {
    width: fit-content;
    max-width: 500px;
    margin-right: auto;
    margin-left: 0px;
  }
}

.balloon-right {
  flex-direction: row-reverse;
  text-align: left;
  margin-right: 10px;
  margin-left: auto;

  p {
    width: fit-content;
    max-width: 500px;
    margin-right: 0px;
    margin-left: auto;
  }

  p::before {
    position: absolute;
    top: 25px;
    right: -14px;
    width: 15px;
    height: 30px;
    margin-bottom: 0px;
    background-color: var(--color-dialog-bg);
    clip-path: polygon(0 0, 100% 50%, 0 100%);
    content: '';
  }
}

.balloon-left p::before {
  position: absolute;
  top: 25px;
  left: -14px;
  width: 15px;
  height: 30px;
  background-color: var(--color-dialog-bg);
  clip-path: polygon(0 50%, 100% 0, 100% 100%);
  content: '';
}

@media (max-width: 500px) {
  .box {
    width: 100%;
    overflow: hidden;
  }

  .balloon {
    gap: 0 10px !important;
    margin: 16px 5px;
    width: calc(100% - 10px);
  }

  .balloon > .char-frame {
    flex: 0 0 48px !important;
    width: 48px !important;
    height: 48px !important;
    border-radius: 6px;
  }

  .balloon > p {
    flex: 1 1 auto !important;
    width: auto !important;
    max-width: none !important;
    min-width: 0 !important;
    margin: 0 !important;
    min-height: auto;
    padding: 0.6em 0.8em;
    font-size: 0.9375rem;
  }

  .balloon-left,
  .balloon-right {
    margin: 16px 5px;
  }

  .balloon-right p::before,
  .balloon-left p::before {
    top: 10px;
    width: 10px;
    height: 20px;
  }

  .balloon-right p::before {
    right: -8px;
  }

  .balloon-left p::before {
    left: -8px;
  }
}

/* RO sticker-bust character dialog */
.ro-box {
  width: min(100%, 42rem);
  margin: 1.85rem auto 1.15rem;
}

.ro-box + .ro-box {
  margin-top: -0.25rem;
}

.ro-balloon {
  --balloon-icon-size: 84px;
  --balloon-gap: 0.75rem;
  --balloon-tail-width: 1.125rem;
  --balloon-tail-height: 0.875rem;
  --balloon-line: rgba(58, 50, 48, 0.8);
  --balloon-paper: rgba(255, 255, 252, 0.97);
  --balloon-hatch: rgba(126, 202, 192, 0.18);
  --balloon-shadow: rgba(100, 141, 134, 0.13);
  --balloon-shadow-x: 0.06rem;
  --balloon-shadow-y: 0.1rem;
  --balloon-shadow-blur: 0.16rem;

  display: grid;
  grid-template-columns: var(--balloon-icon-size) minmax(0, 1fr) var(--balloon-icon-size);
  column-gap: var(--balloon-gap);
  align-items: center;
  width: 100%;
  min-width: 0;
  margin: 0;
}

.ro-balloon-icon {
  position: relative;
  display: inline-grid;
  grid-row: 1;
  place-items: center;
  width: var(--balloon-icon-size);
  height: var(--balloon-icon-size);
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  line-height: 0;
  overflow: visible;
  pointer-events: none;
}

.ro-balloon-icon > img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  object-fit: contain;
  border: 0;
  background: transparent;
  filter:
    drop-shadow(0 0 1px rgba(91, 72, 79, 0.32))
    drop-shadow(1px 1.8px 1.4px rgba(92, 74, 82, 0.16));
  transform: rotate(0.45deg) scale(1.04);
  transform-origin: center;
}

.ro-balloon-icon-cd > img,
.ro-balloon-icon-se > img {
  filter:
    drop-shadow(1.35px 0 0 rgba(255, 255, 252, 0.98))
    drop-shadow(-1.35px 0 0 rgba(255, 255, 252, 0.98))
    drop-shadow(0 1.35px 0 rgba(255, 255, 252, 0.98))
    drop-shadow(0 -1.35px 0 rgba(255, 255, 252, 0.98))
    drop-shadow(0 0 1px rgba(91, 72, 79, 0.3))
    drop-shadow(1px 1.8px 1.4px rgba(92, 74, 82, 0.16));
}

.ro-balloon-text {
  position: relative;
  display: flex;
  align-items: center;
  isolation: isolate;
  grid-column: 2;
  grid-row: 1;
  width: fit-content;
  max-width: 100%;
  min-width: min(8.5rem, 100%);
  min-height: 4.45rem;
  margin: 0;
  padding: 0.68em 1em 0.74em;
  box-sizing: border-box;
  color: #37302f;
  border: 0;
  background: transparent;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  font-size: 0.98rem;
  font-weight: 500;
  line-height: 1.7;
  line-break: strict;
  letter-spacing: 0;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}

.ro-balloon-left {
  --balloon-hatch: rgba(244, 167, 169, 0.16);
  --balloon-shadow: rgba(164, 82, 105, 0.14);
  --balloon-shadow-x: 0.075rem;
  --balloon-shadow-y: 0.095rem;
  --balloon-shadow-blur: 0.16rem;

  margin-right: auto;
  margin-left: 0;
  text-align: left;
}

.ro-balloon-left .ro-balloon-icon {
  grid-column: 1;
  transform: rotate(-1deg);
}

.ro-balloon-left .ro-balloon-text {
  justify-self: start;
  transform: rotate(-0.14deg);
}

.ro-balloon-right {
  --balloon-hatch: rgba(126, 202, 192, 0.18);
  --balloon-shadow: rgba(76, 119, 111, 0.13);
  --balloon-shadow-x: 0.055rem;
  --balloon-shadow-y: 0.11rem;
  --balloon-shadow-blur: 0.18rem;

  margin-right: 0;
  margin-left: auto;
  text-align: left;
}

.ro-balloon-right .ro-balloon-icon {
  grid-column: 3;
  transform: rotate(1deg);
}

.ro-balloon-right .ro-balloon-icon > img {
  transform: rotate(-0.45deg) scale(1.04);
}

.ro-balloon-right .ro-balloon-text {
  justify-self: end;
  transform: rotate(0.14deg);
}

.ro-balloon-text::before {
  position: absolute;
  inset: 0.1rem -0.08rem 0.12rem;
  z-index: -1;
  border: 1.35px solid var(--balloon-line);
  border-radius: 1.38em 1.64em 1.3em 1.52em / 1.08em 1.26em 1.05em 1.18em;
  background:
    repeating-linear-gradient(
      135deg,
      var(--balloon-hatch) 0 1.5px,
      transparent 1.5px 9px
    ),
    var(--balloon-paper);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.9) inset,
    var(--balloon-shadow-x) var(--balloon-shadow-y) var(--balloon-shadow-blur) var(--balloon-shadow),
    0 0 0 0.55px rgba(58, 50, 48, 0.1);
  content: '';
  pointer-events: none;
}

.ro-balloon-text::after {
  position: absolute;
  inset: 0.32rem 0.22rem 0.22rem 0.3rem;
  z-index: -1;
  border-top: 1px solid rgba(255, 255, 255, 0.78);
  border-left: 1px solid rgba(255, 255, 255, 0.58);
  border-radius: 1.12em 1.38em 1.04em 1.26em / 0.9em 1.08em 0.88em 1em;
  content: '';
  pointer-events: none;
}

.ro-balloon-left .ro-balloon-text::before {
  transform: rotate(-0.15deg);
}

.ro-balloon-right .ro-balloon-text::before {
  border-radius: 1.64em 1.38em 1.52em 1.3em / 1.26em 1.08em 1.18em 1.05em;
  transform: rotate(0.15deg);
}

.ro-balloon-right .ro-balloon-text::after {
  inset: 0.32rem 0.3rem 0.22rem 0.22rem;
  border-right: 1px solid rgba(255, 255, 255, 0.58);
  border-left: 0;
  border-radius: 1.38em 1.12em 1.26em 1.04em / 1.08em 0.9em 1em 0.88em;
}

.ro-balloon-tail {
  position: absolute;
  top: clamp(1.7rem, 50%, 2.6rem);
  z-index: 0;
  display: block;
  width: var(--balloon-tail-width);
  height: var(--balloon-tail-height);
  filter: drop-shadow(0.05rem 0.08rem 0.07rem var(--balloon-shadow));
  pointer-events: none;
}

.ro-balloon-tail::before,
.ro-balloon-tail::after {
  position: absolute;
  content: '';
  clip-path: polygon(0 50%, 100% 0, 100% 100%);
}

.ro-balloon-tail::before {
  inset: 0;
  background: var(--balloon-line);
}

.ro-balloon-tail::after {
  inset: 1.35px -2px 1.35px 1.35px;
  background:
    repeating-linear-gradient(
      135deg,
      var(--balloon-hatch) 0 1.5px,
      transparent 1.5px 9px
    ),
    var(--balloon-paper);
}

.ro-balloon-left .ro-balloon-tail {
  left: calc(var(--balloon-tail-width) * -1);
  transform: translateY(-50%);
}

.ro-balloon-right .ro-balloon-tail {
  right: calc(var(--balloon-tail-width) * -1);
  transform: translateY(-50%);
}

.ro-balloon-right .ro-balloon-tail::before,
.ro-balloon-right .ro-balloon-tail::after {
  clip-path: polygon(0 0, 100% 50%, 0 100%);
}

.ro-balloon-right .ro-balloon-tail::after {
  inset: 1.35px 1.35px 1.35px -2px;
}

.ro-balloon-text > :deep(*) {
  position: relative;
  z-index: 1;
}

.ro-balloon-text > .ro-balloon-tail {
  position: absolute;
  z-index: 0;
}

.ro-balloon-text > :deep(p) {
  margin: 0;
}

.ro-balloon-text > :deep(p + p) {
  margin-top: 0.65rem;
}

.ro-balloon-text > :deep(a) {
  color: var(--color-primary);
  text-decoration-thickness: 1px;
  text-underline-offset: 0.18em;
}

.ro-balloon-text > :deep(a:focus-visible) {
  border-radius: 2px;
  outline: 2px solid var(--color-secondary);
  outline-offset: 2px;
}

@media (prefers-contrast: more) {
  .ro-balloon {
    --balloon-line: #332c2f;
    --balloon-paper: #fff;
    --balloon-hatch: transparent;
    --balloon-shadow: transparent;
  }
}

@media (max-width: 768px) {
  .ro-box {
    width: 100%;
    margin: 1.55rem 0 1rem;
  }

  .ro-box + .ro-box {
    margin-top: -0.1rem;
  }

  .ro-balloon-text {
    width: auto;
    max-width: 100%;
    font-size: 0.95rem;
  }
}

@media (max-width: 640px) {
  .ro-box {
    width: 100%;
    margin: 1.35rem 0 0.9rem;
  }

  .ro-balloon {
    --balloon-icon-size: 72px;
    --balloon-gap: 0.625rem;
    --balloon-tail-width: 0.875rem;
    --balloon-tail-height: 0.72rem;

    grid-template-columns: var(--balloon-icon-size) minmax(0, 1fr);
    width: calc(100% - 0.5rem);
    margin: 0 0.25rem;
  }

  .ro-balloon-right {
    grid-template-columns: minmax(0, 1fr) var(--balloon-icon-size);
  }

  .ro-balloon-right .ro-balloon-icon {
    grid-column: 2;
  }

  .ro-balloon-right .ro-balloon-text {
    grid-column: 1;
  }

  .ro-balloon-text {
    width: auto;
    max-width: none;
    min-height: 4.1rem;
    padding: 0.6em 0.82em 0.68em;
    font-size: 0.94rem;
    line-height: 1.7;
  }

  .ro-balloon-tail {
    top: clamp(1.55rem, 50%, 2.2rem);
  }
}

@media (max-width: 360px) {
  .ro-balloon {
    --balloon-icon-size: 60px;
    --balloon-gap: 0.5rem;
    --balloon-tail-width: 0.75rem;
  }

  .ro-balloon-text {
    padding-right: 0.72em;
    padding-left: 0.72em;
    font-size: 0.9rem;
  }
}
</style>
