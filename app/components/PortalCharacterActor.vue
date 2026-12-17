<template>
  <div
    :data-portal-actor="character"
    :data-emotion="emotion"
    :data-motion="motion"
    :data-reduced-motion="String(reducedMotion)"
    class="portal-actor"
    :class="[
      `portal-actor--${variant}`,
      `portal-actor--${meta.theme}`,
      `portal-actor--align-${align}`,
      {
        'is-emphasized': emphasized,
        'is-reduced': reducedMotion,
      },
    ]"
  >
    <button
      type="button"
      data-actor-trigger
      class="portal-actor__trigger"
      :aria-label="`${meta.name}に話しかける`"
      @click="emit('poke', character)"
    >
      <span
        :key="`rig-${character}-${emotion}-${pulse}`"
        class="portal-actor__avatar-wrap"
        :class="`is-motion-${motion}`"
      >
        <img
          :src="assetSrc"
          :alt="meta.name"
          class="portal-actor__avatar"
          :class="{ 'is-sticker': meta.isSticker }"
          width="58"
          height="58"
        />
        <span
          v-if="emoteGlyph"
          :key="`emote-${pulse}-${emotion}`"
          class="portal-actor__emote"
          aria-hidden="true"
        >{{ emoteGlyph }}</span>
      </span>
      <span v-if="variant === 'stage'" class="portal-actor__chip">
        {{ meta.name }}
      </span>
    </button>

    <div
      class="portal-actor__bubble"
      :class="`portal-actor__bubble--${meta.theme}`"
      aria-live="polite"
    >
      <div class="portal-actor__bubble-head">
        <span class="portal-actor__name">{{ meta.name }}</span>
        <span class="portal-actor__hint">{{ hintLabel }}</span>
      </div>
      <p
        :key="`line-${character}-${line}`"
        class="portal-actor__line"
        :class="{ 'is-reply': reply && !reducedMotion }"
      >{{ line }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  PORTAL_CHARACTER_META,
  resolvePortalCharacterAsset,
  type PortalCharacterEmotion,
  type PortalCharacterId,
  type PortalCharacterMotion,
} from '~/utils/portalCharacter'

const props = withDefaults(
  defineProps<{
    character: PortalCharacterId
    emotion?: PortalCharacterEmotion
    motion?: PortalCharacterMotion
    line: string
    variant?: 'dialogue' | 'stage'
    align?: 'left' | 'right'
    emphasized?: boolean
    reply?: boolean
    reducedMotion?: boolean
    pulse?: number
  }>(),
  {
    emotion: 'normal',
    motion: 'idle',
    variant: 'dialogue',
    align: 'left',
    emphasized: false,
    reply: false,
    reducedMotion: false,
    pulse: 0,
  }
)

const emit = defineEmits<{
  poke: [character: PortalCharacterId]
}>()

const meta = computed(() => PORTAL_CHARACTER_META[props.character])
const assetSrc = computed(() => resolvePortalCharacterAsset(props.character, props.emotion))

const emoteGlyph = computed(() => {
  if (props.emotion === 'panic' || props.emotion === 'surprised' || props.emotion === 'angry') return '！'
  if (props.emotion === 'excited') return '✦'
  if (props.emotion === 'happy' && (props.motion === 'hop' || props.motion === 'bounce')) return '♪'
  return ''
})

const hintLabel = computed(() => {
  if (props.emotion === 'panic') return 'あわあわ'
  if (props.emotion === 'surprised') return 'びっくり'
  if (props.emotion === 'angry') return 'むむっ'
  if (props.emotion === 'excited') return 'わくわく'
  return 'クリックで反応'
})
</script>

<style scoped lang="scss">
.portal-actor {
  display: flex;
  align-items: flex-start;
  gap: 0.72rem;
  min-width: 0;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;

  &--align-right {
    flex-direction: row-reverse;
    text-align: left;
  }

  &--stage {
    align-items: flex-end;
    width: min(290px, 38vw);
    max-width: 100%;
    pointer-events: auto;

    &.is-emphasized {
      transform: translateY(-4px) scale(1.02);
    }
  }

  &--dialogue {
    width: 100%;
  }
}

.portal-actor__trigger {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 0.22rem;
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: inherit;
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover {
    transform: translateY(-3px) scale(1.05);
  }

  &:active {
    transform: scale(0.95);
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
    border-radius: 14px;
  }
}

.portal-actor__avatar-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: rgba(255, 250, 247, 0.92);
  border: 1.5px solid rgba(225, 29, 72, 0.26);
  box-shadow: 0 8px 20px rgba(43, 37, 40, 0.14);
  overflow: visible;
  transform-origin: center bottom;
}

.portal-actor--yui .portal-actor__avatar-wrap {
  border-color: rgba(244, 63, 94, 0.36);
  background: rgba(255, 241, 245, 0.95);
}

.portal-actor--ro .portal-actor__avatar-wrap {
  border-color: rgba(56, 189, 248, 0.45);
  background: rgba(15, 23, 42, 0.78);
  box-shadow: 0 8px 22px rgba(2, 132, 199, 0.24);
}

.portal-actor--stage .portal-actor__avatar-wrap {
  width: 62px;
  height: 62px;
  border-radius: 18px;
}

.portal-actor__avatar {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 14px;

  &.is-sticker {
    object-fit: contain;
    padding: 2px;
    filter: drop-shadow(0 2px 6px rgba(56, 189, 248, 0.32));
  }
}

.portal-actor__emote {
  position: absolute;
  top: -10px;
  right: -8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  border-radius: 999px;
  background: #e11d48;
  color: #fff;
  font-size: 0.72rem;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 4px 10px rgba(225, 29, 72, 0.35);
  animation: actorEmotePop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.portal-actor--ro .portal-actor__emote {
  background: linear-gradient(135deg, #0284c7, #38bdf8);
  box-shadow: 0 4px 12px rgba(56, 189, 248, 0.45);
}

.portal-actor__chip {
  padding: 0.1rem 0.52rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  background: rgba(255, 250, 247, 0.92);
  color: #be123c;
  border: 1px solid rgba(225, 29, 72, 0.25);
  box-shadow: 0 4px 10px rgba(43, 37, 40, 0.12);
}

.portal-actor--ro .portal-actor__chip {
  background: rgba(15, 23, 42, 0.86);
  color: #bae6fd;
  border-color: rgba(56, 189, 248, 0.36);
}

.portal-actor__bubble {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  min-inline-size: 0;
  container: actor-bubble / inline-size;
  padding: 0.62rem 0.85rem;
  border-radius: 14px;
  border: 1px solid rgba(225, 29, 72, 0.18);
  background: rgba(255, 250, 247, 0.92);
  color: #2b2528;
  box-shadow: 0 6px 18px rgba(43, 37, 40, 0.09);

  &--yui {
    border-color: rgba(244, 63, 94, 0.26);
    background: rgba(255, 245, 247, 0.96);
  }

  &--ro {
    border-color: rgba(56, 189, 248, 0.32);
    background: rgba(15, 23, 42, 0.82);
    color: #f1f5f9;
    box-shadow: 0 8px 22px rgba(2, 6, 23, 0.32);
  }
}

.portal-actor--stage .portal-actor__bubble {
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  padding: 0.52rem 0.72rem;
}

.portal-actor__bubble-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem 0.5rem;
  min-inline-size: 0;
  margin-bottom: 0.2rem;
}

.portal-actor__name {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #e11d48;
}

.portal-actor--yui .portal-actor__name {
  color: #db2777;
}

.portal-actor--ro .portal-actor__name {
  color: #7dd3fc;
}

.portal-actor__hint {
  font-size: 0.62rem;
  font-weight: 700;
  opacity: 0.62;
  white-space: nowrap;
}

.portal-actor__line {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.5;
  font-weight: 500;
  overflow-wrap: break-word;
  text-wrap: pretty;
  animation: actorLineFade 0.24s ease both;

  &.is-reply {
    animation-delay: 0.13s;
  }
}

.portal-actor--stage .portal-actor__line {
  font-size: 0.74rem;
  line-height: 1.45;
}

@container actor-bubble (inline-size < 190px) {
  .portal-actor__hint {
    display: none;
  }
}

@media (max-width: 768px) {
  .portal-actor--stage {
    width: 100%;
    max-width: 100%;
    align-items: center;
    gap: 0.55rem;

    .portal-actor__avatar-wrap {
      width: 48px;
      height: 48px;
      border-radius: 14px;
    }

    .portal-actor__chip {
      display: none;
    }

    .portal-actor__bubble {
      padding: 0.46rem 0.7rem;
    }

    .portal-actor__line {
      font-size: 0.72rem;
      line-height: 1.42;
    }
  }
}

@media (max-width: 720px) {
  .portal-actor--dialogue {
    gap: 0.52rem;

    .portal-actor__avatar-wrap {
      width: 44px;
      height: 44px;
      border-radius: 13px;
    }

    .portal-actor__bubble {
      padding: 0.45rem 0.65rem;
    }

    .portal-actor__bubble-head {
      margin-bottom: 0.14rem;
    }

    .portal-actor__line {
      font-size: 0.72rem;
      line-height: 1.42;
    }
  }
}

/* Live motion keyframes (disabled when reducedMotion is true) */
.portal-actor:not(.is-reduced) {
  .is-motion-idle,
  .is-motion-float {
    animation: actorFloat 3.4s ease-in-out infinite;
  }

  .is-motion-hop {
    animation: actorHop 0.48s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }

  .is-motion-bounce {
    animation: actorBounce 0.62s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }

  .is-motion-shake {
    animation: actorShake 0.46s ease-in-out both;
  }

  .is-motion-nod {
    animation: actorNod 0.45s ease-in-out both;
  }
}

.portal-actor.is-reduced {
  .portal-actor__emote,
  .portal-actor__line {
    animation: none;
  }
}

@keyframes actorFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

@keyframes actorHop {
  0% { transform: translateY(0) scale(1, 1); }
  30% { transform: translateY(-11px) scale(0.94, 1.07); }
  65% { transform: translateY(2px) scale(1.06, 0.94); }
  100% { transform: translateY(0) scale(1, 1); }
}

@keyframes actorBounce {
  0% { transform: translateY(0) scale(1); }
  25% { transform: translateY(-13px) scale(0.94, 1.08); }
  50% { transform: translateY(1px) scale(1.07, 0.93); }
  75% { transform: translateY(-6px) scale(0.98, 1.03); }
  100% { transform: translateY(0) scale(1); }
}

@keyframes actorShake {
  0%, 100% { transform: translateX(0) rotate(0deg); }
  20% { transform: translateX(-5px) rotate(-5deg); }
  40% { transform: translateX(5px) rotate(5deg); }
  60% { transform: translateX(-4px) rotate(-3deg); }
  80% { transform: translateX(4px) rotate(3deg); }
}

@keyframes actorNod {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  40% { transform: translateY(3px) rotate(-3deg); }
  70% { transform: translateY(-2px) rotate(1deg); }
}

@keyframes actorEmotePop {
  0% { opacity: 0; transform: scale(0.4) translateY(6px); }
  70% { opacity: 1; transform: scale(1.15) translateY(-2px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

@keyframes actorLineFade {
  0% { opacity: 0.45; transform: translateY(3px); }
  100% { opacity: 1; transform: translateY(0); }
}
</style>
