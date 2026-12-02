<template>
  <article
    class="mg-card"
    :id="`m-${card.id}`"
    :data-id="card.id"
    :data-tone="card.tone"
    :style="{ '--accent': `var(--mg-${card.accent}, var(--mg-pink))` }"
  >
    <header class="mg-card-head">
      <span class="mg-card-no">{{ String(card.no).padStart(3, '0') }}</span>
      <h3 class="mg-card-title">{{ card.title }}<small>{{ card.en }}</small></h3>
      <ul class="mg-card-tags" aria-label="使っている技法">
        <li v-for="tag in card.tags" :key="tag">{{ tag }}</li>
      </ul>
      <ul v-if="card.features?.length" class="mg-card-support" aria-label="使っている新しめの機能">
        <li v-for="feature in card.features" :key="feature.name" :title="feature.note">{{ feature.name }}</li>
      </ul>
    </header>

    <MotionStage :id="card.id" :stage="card.stage" :tone="card.tone" :label="card.title" />

    <p class="mg-card-desc" v-html="card.desc"></p>

    <div class="mg-card-actions">
      <button
        type="button"
        class="mg-code-toggle"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="`code-${card.id}`"
        @click="open = !open"
      >
        {{ open ? 'コードを閉じる' : 'コードを見る' }}
      </button>
    </div>

    <div v-if="open" :id="`code-${card.id}`" class="mg-code-panel">
      <section class="mg-code-block">
        <div class="mg-code-bar">
          <span>HTML</span>
          <button type="button" class="mg-copy" @click="copy(card.stage, 'html')">
            {{ copied === 'html' ? 'コピーしました' : 'コピー' }}
          </button>
        </div>
        <pre class="mg-code-html"><code>{{ card.stage }}</code></pre>
      </section>
      <section class="mg-code-block">
        <div class="mg-code-bar">
          <span>CSS</span>
          <button type="button" class="mg-copy" @click="copy(card.css, 'css')">
            {{ copied === 'css' ? 'コピーしました' : 'コピー' }}
          </button>
        </div>
        <pre class="mg-code-css"><code>{{ card.css }}</code></pre>
      </section>
      <p class="mg-code-note">
        デモは幅 16:9 の箱（<code>.stage</code>）の中で <code>cqi</code>（箱の幅の 1%）単位で書いてあります。使うときは px や rem に読み替えてください。
      </p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { MotionCard } from '~/types/motion'

defineProps<{ card: MotionCard }>()

const open = ref(false)
const copied = ref<'html' | 'css' | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined

function copy(text: string, kind: 'html' | 'css') {
  const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined
  if (!clipboard?.writeText) return
  clipboard.writeText(text).then(() => {
    copied.value = kind
    clearTimeout(timer)
    timer = setTimeout(() => { copied.value = null }, 1600)
  }).catch(() => {})
}
</script>

<style scoped>
.mg-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--mg-line, #ece7ea);
  border-top: 4px solid var(--accent);
  border-radius: var(--radius-lg, 12px);
  background: var(--mg-paper, #fff);
  box-shadow: 0 1px 2px rgba(43, 37, 40, 0.04);
  content-visibility: auto;
  contain-intrinsic-size: auto 480px;
}

.mg-card-head {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.35rem 0.75rem;
  align-items: start;
  padding: 1rem 1rem 0.75rem;
}

.mg-card-no {
  grid-row: 1 / span 2;
  padding-top: 0.15rem;
  font-family: 'Arvo', Georgia, serif;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--mg-ink-soft, #655f63);
  letter-spacing: 0.08em;
}

.mg-card-title {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.6rem;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.4;
  color: var(--mg-ink, #2b2528);
}

.mg-card-title small {
  font-family: 'Arvo', Georgia, serif;
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--mg-ink-soft, #655f63);
  letter-spacing: 0.06em;
}

.mg-card-tags,
.mg-card-support {
  grid-column: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mg-card-tags li {
  padding: 0.1rem 0.55rem;
  border-radius: var(--radius-pill, 9999px);
  background: #f6f2f4;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.7rem;
  color: var(--mg-ink-soft, #655f63);
}

.mg-card-support li {
  padding: 0.1rem 0.55rem;
  border: 1px dashed var(--accent);
  border-radius: var(--radius-pill, 9999px);
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.7rem;
  color: var(--mg-ink, #2b2528);
  cursor: help;
}

.mg-card-desc {
  flex: 1;
  margin: 0;
  padding: 0.85rem 1rem 0;
  font-size: 0.9rem;
  line-height: 1.8;
  color: var(--mg-ink, #2b2528);
}

.mg-card-desc :deep(code),
.mg-code-note code {
  padding: 0.05em 0.35em;
  border-radius: var(--radius-sm, 4px);
  background: #f6f2f4;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.85em;
}

.mg-card-actions {
  display: flex;
  justify-content: flex-end;
  padding: 0.75rem 1rem 1rem;
}

.mg-code-toggle {
  padding: 0.4rem 1rem;
  border: 1px solid var(--mg-line, #ece7ea);
  border-radius: var(--radius-pill, 9999px);
  background: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--mg-ink, #2b2528);
  transition: background-color var(--motion-quick, 0.2s) var(--motion-ease, ease);
}

.mg-code-toggle:hover,
.mg-code-toggle[aria-expanded='true'] {
  background: #f6f2f4;
}

.mg-code-panel {
  border-top: 1px solid var(--mg-line, #ece7ea);
  background: #faf8f9;
  padding: 0.75rem 1rem 1rem;
}

.mg-code-block + .mg-code-block {
  margin-top: 0.75rem;
}

.mg-code-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.3rem;
  font-family: 'Arvo', Georgia, serif;
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  color: var(--mg-ink-soft, #655f63);
}

.mg-copy {
  padding: 0.15rem 0.6rem;
  border: 1px solid var(--mg-line, #ece7ea);
  border-radius: var(--radius-pill, 9999px);
  background: #fff;
  font-family: var(--font-body);
  font-size: 0.72rem;
  letter-spacing: 0;
  color: var(--mg-ink, #2b2528);
}

.mg-code-panel pre {
  margin: 0;
  max-height: 22rem;
  overflow: auto;
  padding: 0.75rem 0.9rem;
  border-radius: var(--radius-md, 8px);
  background: #26242e;
  color: #e9e4ea;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.74rem;
  line-height: 1.6;
  tab-size: 2;
}

.mg-code-note {
  margin: 0.75rem 0 0;
  font-size: 0.78rem;
  line-height: 1.7;
  color: var(--mg-ink-soft, #655f63);
}
</style>
