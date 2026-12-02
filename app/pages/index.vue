<!-- pages/index.vue (Portal Entry) -->
<template>
  <div class="portal-page">
    <section class="portal-hero" aria-labelledby="portal-heading">
      <div class="portal-hero__inner">
        <p class="portal-hero__eyebrow">MESA.INK PORTAL</p>
        <h1 id="portal-heading" class="portal-hero__title">めされよ！</h1>
        <p class="portal-hero__lead">
          やさしいIT用語解説と、ラグナロクオンラインの攻略・ツール置き場。<br class="hidden sm:inline" />
          読みたい世界を選んでお進みください。
        </p>
      </div>
    </section>

    <section class="portal-choices" aria-label="サイト選択">
      <div class="portal-grid">
        <!-- IT サイト入口カード -->
        <article class="choice-card choice-card--tech">
          <div class="choice-card__top">
            <div class="choice-card__badge-row">
              <span class="choice-card__badge choice-card__badge--tech">IT / TECH</span>
              <span class="choice-card__sub">初心者向け用語解説</span>
            </div>
            <div class="choice-card__header">
              <div>
                <h2 class="choice-card__title">めされよ！</h2>
                <p class="choice-card__desc">
                  プログラミングやWebの知識がなくても読める、メサニア＆ユイの会話形式IT解説ブログとCSSアニメ図鑑です。
                </p>
              </div>
              <img
                src="/mesa_intro.png"
                alt="メサニア"
                class="choice-card__avatar"
                width="76"
                height="76"
                loading="eager"
              />
            </div>

            <div class="choice-card__chips" aria-label="ITサイトの主な連載">
              <NuxtLink to="/article/it-term/" class="choice-chip">ITことば帖</NuxtLink>
              <NuxtLink to="/article/name-origin/" class="choice-chip">語源ものがたり</NuxtLink>
              <NuxtLink to="/article/security-incident/" class="choice-chip">セキュリティ事件簿</NuxtLink>
              <NuxtLink to="/motion/" class="choice-chip">CSSアニメ図鑑</NuxtLink>
            </div>
          </div>

          <div class="choice-card__picks" v-if="latestTechArticles.length > 0">
            <h3 class="choice-card__picks-title">新着のIT記事</h3>
            <ul class="choice-card__list">
              <li v-for="article in latestTechArticles" :key="article.path">
                <NuxtLink :to="article.path" class="choice-article-link">
                  <time :datetime="String(article.created_at)" class="choice-article-date">
                    {{ formatToJapaneseDate(article.created_at) }}
                  </time>
                  <span class="choice-article-title">{{ article.title }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>

          <div class="choice-card__footer">
            <NuxtLink to="/tech" class="choice-cta choice-cta--tech">
              <span>ITブログへ進む</span>
              <ArrowRight :size="18" aria-hidden="true" />
            </NuxtLink>
          </div>
        </article>

        <!-- RO サイト入口カード -->
        <article class="choice-card choice-card--ro">
          <div class="choice-card__top">
            <div class="choice-card__badge-row">
              <span class="choice-card__badge choice-card__badge--ro">RAGNAROK ONLINE</span>
              <span class="choice-card__sub">攻略メモ・自作ツール</span>
            </div>
            <div class="choice-card__header">
              <div>
                <h2 class="choice-card__title choice-card__title--ro">めされよ！ - らぐなろく -</h2>
                <p class="choice-card__desc">
                  ROの装備・ビルド考察やプレイ日記に加えて、エンチャント支援・モンスター検索などの自作ツールをまとめています。
                </p>
              </div>
              <img
                src="/author_icon.webp"
                alt="かどめくメサニア"
                class="choice-card__avatar choice-card__avatar--ro"
                width="76"
                height="76"
                loading="eager"
              />
            </div>

            <div class="choice-card__chips" aria-label="RO公開ツール">
              <NuxtLink
                v-for="tool in publicTools"
                :key="tool.path"
                :to="tool.path"
                class="choice-chip choice-chip--ro"
              >
                {{ tool.title }}
              </NuxtLink>
              <NuxtLink to="/ro/tool" class="choice-chip choice-chip--ro">ツール一覧</NuxtLink>
            </div>
          </div>

          <div class="choice-card__picks" v-if="latestRoArticles.length > 0">
            <h3 class="choice-card__picks-title">新着のRO記事</h3>
            <ul class="choice-card__list">
              <li v-for="article in latestRoArticles" :key="article.path">
                <NuxtLink :to="article.path" class="choice-article-link choice-article-link--ro">
                  <time :datetime="String(article.created_at)" class="choice-article-date">
                    {{ formatToJapaneseDate(article.created_at) }}
                  </time>
                  <span class="choice-article-title">{{ article.title }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>

          <div class="choice-card__footer">
            <NuxtLink to="/ro" class="choice-cta choice-cta--ro">
              <span>ROサイトへ進む</span>
              <ArrowRight :size="18" aria-hidden="true" />
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import toolCatalog from '~/data/tool-catalog.json'
import { formatToJapaneseDate } from '~/utils/dateFormat'

definePageMeta({
  layout: 'portal',
  viewTransition: true,
})

const runtimeConfig = useRuntimeConfig()
const publicTools = toolCatalog.filter(tool => tool.public)

const [{ data: techData }, { data: roData }] = await Promise.all([
  useAsyncData(
    'portal-latest-tech',
    () => {
      let query = queryCollection('article')
        .select('path', 'title', 'created_at')
        .order('created_at', 'DESC')
      if (!runtimeConfig.public.isDev) {
        query = query.where('isArchived', '=', false)
      }
      return query.limit(3).all()
    },
    { server: true, lazy: false, default: () => [] }
  ),
  useAsyncData(
    'portal-latest-ro',
    () => {
      let query = queryCollection('roBlog')
        .select('path', 'title', 'created_at', 'article_number')
        .order('created_at', 'DESC')
        .order('article_number', 'DESC')
      if (!runtimeConfig.public.isDev) {
        query = query.where('isArchived', '=', false)
      }
      return query.limit(3).all()
    },
    { server: true, lazy: false, default: () => [] }
  ),
])

const latestTechArticles = computed(() => techData.value ?? [])
const latestRoArticles = computed(() => roData.value ?? [])

const BASE_URL = 'https://mesa.ink'
const siteTitle = 'めされよ！｜IT用語解説＆ラグナロクオンライン攻略ポータル'
const siteDescription = '初心者向けのやさしいIT用語解説ブログと、ラグナロクオンライン（RO）の攻略メモ・自作ツール置き場を選べる総合トップページです。'
const ogImageUrl = `${BASE_URL}/ogp.webp`

useHead({
  htmlAttrs: {
    lang: 'ja',
  },
  title: siteTitle,
  meta: [
    { charset: 'utf-8' },
    { name: 'description', content: siteDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: siteTitle },
    { property: 'og:description', content: siteDescription },
    { property: 'og:url', content: `${BASE_URL}/` },
    { property: 'og:image', content: ogImageUrl },
    { property: 'og:site_name', content: runtimeConfig.public.siteName },
    { property: 'og:locale', content: 'ja_JP' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: siteTitle },
    { name: 'twitter:description', content: siteDescription },
    { name: 'twitter:image', content: ogImageUrl },
  ],
  link: [
    { rel: 'shortcut icon', href: '/favicon.ico', type: 'image/vnd.microsoft.icon' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
    { rel: 'icon', href: '/android-touch-icon.png', sizes: '192x192' },
    { rel: 'canonical', href: `${BASE_URL}/` },
  ],
})
</script>

<style scoped lang="scss">
.portal-page {
  padding: clamp(2rem, 5vw, 3.75rem) 1.5rem clamp(3rem, 6vw, 4.5rem);
}

.portal-hero {
  max-width: 72rem;
  margin: 0 auto clamp(2rem, 4vw, 3rem);
  text-align: center;
}

.portal-hero__inner {
  max-width: 44rem;
  margin: 0 auto;
}

.portal-hero__eyebrow {
  display: inline-block;
  margin: 0 0 0.6rem;
  padding: 0.25rem 0.85rem;
  border-radius: var(--radius-pill);
  background: var(--tone-petal);
  border: 1px solid var(--tone-pink-line);
  color: var(--color-primary-dark);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
}

.portal-hero__title {
  margin: 0;
  font-size: clamp(2rem, 4.5vw, 2.85rem);
  font-weight: 800;
  color: var(--color-text);
  line-height: 1.2;
}

.portal-hero__lead {
  margin: 0.9rem 0 0;
  color: var(--color-text-light);
  font-size: clamp(0.95rem, 1.5vw, 1.05rem);
  line-height: 1.8;
}

.portal-choices {
  max-width: 72rem;
  margin: 0 auto;
}

.portal-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.75rem;
  align-items: stretch;
}

.choice-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.5rem;
  padding: clamp(1.4rem, 3vw, 2rem);
  border-radius: var(--radius-xl);
  border: 1px solid var(--tone-line);
  background: var(--color-surface);
  box-shadow: var(--shadow-soft);
  transition: transform var(--motion-quick) var(--motion-ease),
              box-shadow var(--motion-quick) var(--motion-ease),
              border-color var(--motion-quick) ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-lift);
  }

  &--tech {
    background: linear-gradient(180deg, #fffdfb 0%, #fff8fa 100%);
    border-color: var(--tone-pink-line);
  }

  &--ro {
    background-color: #fff8f1;
    background-image: radial-gradient(rgba(247, 155, 180, 0.14) 2px, transparent 2px);
    background-size: 22px 22px;
    border-color: rgba(224, 109, 138, 0.25);
  }
}

.choice-card__badge-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.choice-card__badge {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-sm);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;

  &--tech {
    background: var(--color-primary);
    color: #fff;
  }

  &--ro {
    background: #b94466;
    color: #fff;
  }
}

.choice-card__sub {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--color-text-muted);
}

.choice-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.choice-card__title {
  margin: 0;
  font-size: clamp(1.35rem, 2.3vw, 1.65rem);
  font-weight: 800;
  color: var(--color-text);
  line-height: 1.3;

  &--ro {
    font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
    color: #6b2629;
  }
}

.choice-card__desc {
  margin: 0.65rem 0 0;
  font-size: 0.92rem;
  line-height: 1.75;
  color: var(--color-text-light);
}

.choice-card__avatar {
  flex: 0 0 auto;
  width: 72px;
  height: 72px;
  border-radius: var(--radius-lg);
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.95);
  background: var(--tone-petal);
  box-shadow: var(--shadow-paper);

  &--ro {
    border-radius: 50%;
    background: #fff2f5;
  }
}

.choice-card__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 1.15rem;
}

.choice-chip {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-pill);
  background: #fff;
  border: 1px solid var(--tone-pink-line);
  color: var(--color-primary-dark);
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color var(--motion-quick) ease, color var(--motion-quick) ease, border-color var(--motion-quick) ease;

  &:hover {
    background: var(--tone-petal);
    border-color: var(--color-primary);
  }

  &--ro {
    color: #7b4050;
    border-color: rgba(185, 68, 102, 0.24);

    &:hover {
      background: #fff2f5;
      border-color: #b94466;
      color: #6b2629;
    }
  }
}

.choice-card__picks {
  padding-top: 1rem;
  border-top: 1px dashed var(--tone-line);
}

.choice-card__picks-title {
  margin: 0 0 0.65rem;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
}

.choice-card__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}

.choice-article-link {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  padding: 0.5rem 0.65rem;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(148, 113, 113, 0.12);
  text-decoration: none;
  color: var(--color-text);
  transition: background-color var(--motion-quick) ease, border-color var(--motion-quick) ease;

  &:hover {
    background: #fff;
    border-color: var(--tone-pink-line-strong);
    color: var(--color-primary-dark);
  }

  &--ro:hover {
    border-color: rgba(185, 68, 102, 0.4);
    color: #b94466;
  }
}

.choice-article-date {
  flex: 0 0 auto;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--color-text-muted);
  white-space: nowrap;
}

.choice-article-title {
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1.45;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.choice-card__footer {
  padding-top: 0.25rem;
}

.choice-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 3.1rem;
  padding: 0.75rem 1.25rem;
  border-radius: var(--radius-pill);
  color: #fff;
  font-size: 0.98rem;
  font-weight: 800;
  text-decoration: none;
  transition: transform var(--motion-quick) var(--motion-ease), filter var(--motion-quick) ease;

  &:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
  }

  &--tech {
    background: var(--gradient-brand);
  }

  &--ro {
    background: linear-gradient(120deg, #9c3355 0%, #b94466 55%, #d96b86 100%);
  }
}

@media (max-width: 900px) {
  .portal-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .portal-page {
    padding: 1.5rem 1rem 2.75rem;
  }

  .choice-card__avatar {
    width: 58px;
    height: 58px;
  }

  .choice-article-link {
    flex-direction: column;
    gap: 0.15rem;
  }

  .choice-article-title {
    white-space: normal;
  }
}
</style>
