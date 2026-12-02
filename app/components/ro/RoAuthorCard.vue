<!-- AuthorCard.vue -->
<template>
  <div class="author-card">
    <div class="author-header">
      <span class="author-label">この記事を書いた人</span>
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
  padding: 1.55rem 1.65rem 1.4rem;
  background:
    linear-gradient(180deg, rgba(255, 254, 254, 0.98), rgba(251, 251, 248, 0.98));
  border: 1px solid rgba(196, 182, 168, 0.34);
  border-radius: 3px;
  position: relative;
  box-shadow:
    0 12px 24px rgba(116, 95, 104, 0.12),
    0 1px 0 rgba(255, 255, 255, 0.86) inset;
  transform: rotate(-0.25deg);

  &::before {
    content: "";
    position: absolute;
    top: -0.68rem;
    left: 50%;
    width: 5.8rem;
    height: 1.15rem;
    background:
      linear-gradient(90deg, rgba(255, 255, 255, 0.18), transparent 24% 76%, rgba(255, 255, 255, 0.16)),
      rgba(246, 168, 192, 0.38);
    border-left: 1px dashed rgba(255, 255, 255, 0.54);
    border-right: 1px dashed rgba(255, 255, 255, 0.54);
    box-shadow: 0 2px 4px rgba(116, 95, 104, 0.08);
    transform: translateX(-50%) rotate(-2.4deg);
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
  font-size: 0.875rem;
  font-weight: 600;
  color: #8b4258;
  padding: 0.25rem 0.65rem;
  background: rgba(255, 228, 230, 0.7);
  border: 1px solid rgba(224, 109, 138, 0.14);
  border-radius: 3px;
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
  width: 80px;
  height: 80px;
  border-radius: 12px;
  object-fit: cover;
  border: 3px solid rgba(255, 255, 255, 0.9);
  background: #ffffff;
  box-shadow: 0 8px 16px rgba(116, 95, 104, 0.14);
}

.author-info {
  flex: 1;
  min-width: 0;
}

.author-name {
  font-size: 1.125rem;
  font-weight: 700;
  color: #6a2b3a;
  margin: 0 0 0.5rem 0;
  font-family: "M PLUS Rounded 1c", sans-serif;
}

.author-bio {
  font-size: 0.875rem;
  color: #6f5963;
  line-height: 1.6;
  margin: 0 0 0.75rem 0;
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
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #8b4258;
  background: rgba(255, 255, 255, 0.74);
  border: 1px solid rgba(224, 109, 138, 0.18);
  border-radius: 4px;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 228, 230, 0.74);
    border-color: rgba(224, 109, 138, 0.32);
    color: #6a2b3a;
  }
}

.social-icon {
  width: 1rem;
  height: 1rem;
}

.twitter-link:hover {
  background: rgba(255, 228, 230, 0.74);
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
