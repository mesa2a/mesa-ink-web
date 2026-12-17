<!-- AuthorCard.vue -->
<template>
  <div class="author-card">
    <div class="author-header">
      <span class="author-label">このノートの書き手</span>
    </div>
    <div class="author-content">
      <div class="author-avatar">
        <img
          :src="avatarUrl"
          :alt="`${name}のアバター`"
          class="avatar-image"
          loading="lazy"
          width="80"
          height="80"
        />
      </div>
      <div class="author-info">
        <h3 class="author-name">{{ name }}</h3>
        <p class="author-bio">{{ bio }}</p>
        <div class="author-links">
          <a
            v-if="twitterUrl"
            :href="twitterUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link twitter-link"
            aria-label="X（Twitter）でフォロー"
          >
            <svg class="social-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
            <span>@{{ twitterHandle }}</span>
          </a>
          <a
            v-if="websiteUrl"
            :href="websiteUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link website-link"
            aria-label="Webサイトを見る"
          >
            <svg class="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/>
            </svg>
            <span>Webサイト</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  name?: string
  bio?: string
  avatarUrl?: string
  twitterHandle?: string
  twitterUrl?: string
  websiteUrl?: string
}

withDefaults(defineProps<Props>(), {
  name: 'かどめくメサニア',
  bio: 'ゲームと技術が好きな人。このブログでは、遊んだゲームの感想や日記を書いています。',
  avatarUrl: '/author_icon.webp',
  twitterHandle: 'kado_mesa',
  twitterUrl: 'https://x.com/kado_mesa',
  websiteUrl: ''
})
</script>

<style scoped lang="scss">
.author-card {
  width: min(calc(100% - 2rem), var(--article-support-width, 56.25rem));
  margin: 2.5rem auto 2rem;
  max-width: none;
  box-sizing: border-box;
  padding: 1.65rem 1.75rem 1.5rem;
  background:
    var(--paper-grain) 0 0 / 160px 160px,
    linear-gradient(115deg, #f8f5ed 0%, #fffefb 24%, #fcf8ef 76%, #f2ebe0 100%);
  border: 1px solid rgba(126, 102, 78, 0.28);
  border-radius: 2px;
  position: relative;
  box-shadow:
    inset 1px 1px 0 #ffffff,
    1px 1px 0 #c7c3b8,
    1px 2px 3px rgba(74, 54, 33, 0.14),
    5px 10px 20px -6px rgba(80, 57, 36, 0.18);
  transform: none;

  &::before {
    content: "";
    position: absolute;
    top: -0.72rem;
    left: 50%;
    width: 6.4rem;
    height: 1.32rem;
    background:
      var(--paper-grain) 40% 50% / 120px 120px,
      linear-gradient(102deg, rgba(255, 248, 240, 0.28), transparent 20% 78%, rgba(255, 242, 224, 0.24)),
      rgba(226, 206, 146, 0.64);
    border: 0;
    box-shadow:
      inset 0 1px rgba(255, 255, 255, 0.6),
      inset 0 -1px rgba(120, 88, 42, 0.22);
    clip-path: polygon(
      2% 0, 99% 0, 98.4% 14%, 100% 28%, 98.6% 45%, 99.6% 64%, 98.5% 80%, 99.4% 100%,
      0 100%, 1.3% 80%, 0.2% 62%, 1.5% 44%, 0.4% 26%, 1.4% 12%
    );
    transform: translateX(-50%) rotate(-2.1deg);
    z-index: 2;
    pointer-events: none;
  }

  &::after {
    display: none;
  }
}

.author-header {
  margin-bottom: 1rem;
  position: relative;
  z-index: 1;
}

.author-label {
  display: inline-block;
  font-size: 0.875rem;
  font-weight: 400;
  font-synthesis-weight: none;
  letter-spacing: 0.03em;
  color: #6b2f3d;
  padding: 0.12rem 0.45rem 0.22rem;
  background: linear-gradient(180deg, transparent 0 62%, rgba(244, 214, 118, 0.46) 62% 88%, transparent 88%);
  border: 0;
  border-radius: 2px;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
}

.author-content {
  display: flex;
  gap: 1.25rem;
  align-items: flex-start;
  position: relative;
  z-index: 1;
}

.author-avatar {
  flex-shrink: 0;
}

.avatar-image {
  width: 82px;
  height: 82px;
  padding: 4px 4px 10px;
  border-radius: 2px;
  object-fit: cover;
  border: 1px solid rgba(141, 124, 96, 0.28);
  background: #fffdf9;
  box-shadow:
    inset 1px 1px 0 #ffffff,
    1px 1px 0 #c7c3b8,
    2px 5px 10px rgba(74, 54, 33, 0.16);
  transform: rotate(-1.8deg);
}

.author-info {
  flex: 1;
  min-width: 0;
}

.author-name {
  font-size: 1.15rem;
  font-weight: 400;
  font-synthesis-weight: none;
  letter-spacing: 0.03em;
  color: #5c2530;
  margin: 0 0 0.45rem 0;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
}

.author-bio {
  font-size: 0.875rem;
  color: #554640;
  line-height: 1.7;
  margin: 0 0 0.8rem 0;
  white-space: pre-line;
}

.author-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.social-link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.38rem 0.78rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #6b3341;
  background:
    var(--paper-grain) 0 0 / 120px 120px,
    linear-gradient(180deg, #fffdf8 0%, #f3eadc 100%);
  border: 1px solid rgba(126, 102, 78, 0.34);
  border-radius: 2px;
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.8),
    1px 1px 0 #c7c3b8,
    1px 2px 4px rgba(74, 54, 33, 0.1);
  text-decoration: none;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    background:
      var(--paper-grain) 0 0 / 120px 120px,
      linear-gradient(180deg, #ffffff 0%, #ede0cc 100%);
    border-color: rgba(126, 102, 78, 0.56);
    color: #5c2530;
  }
}

.social-icon {
  width: 1rem;
  height: 1rem;
}

.twitter-link:hover {
  color: #5c2530;
}

/* レスポンシブ */
@media (max-width: 480px) {
  .author-card {
    width: calc(100% - 1rem);
    padding: 1.25rem;
    transform: none;
  }

  .author-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .avatar-image {
    width: 72px;
    height: 72px;
  }

  .author-links {
    justify-content: center;
  }
}
</style>
