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
  name: 'mesa',
  bio: 'ゲームと技術が好きな人。このブログでは、遊んだゲームの感想や日記を書いています。',
  avatarUrl: '/special_f-mesa.png',
  twitterHandle: 'mesa2a',
  twitterUrl: 'https://x.com/mesa2a',
  websiteUrl: ''
})
</script>

<style scoped lang="scss">
.author-card {
  margin: 2.5rem 0;
  padding: 1.5rem;
  background: rgba(240, 249, 255, 0.6);
  border: 1px solid rgba(2, 132, 199, 0.15);
  border-radius: 1rem;
  position: relative;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='25' height='25' viewBox='0 0 20 20'%3E%3Cg fill-opacity='0.03'%3E%3Cpolygon fill='%237dd3fc' points='20 10 10 0 0 0 20 20'/%3E%3Cpolygon fill='%237dd3fc' points='0 10 0 20 10 20'/%3E%3C/g%3E%3C/svg%3E");
    opacity: 0.5;
    z-index: 0;
    border-radius: 1rem;
    pointer-events: none;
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
  color: #0284c7;
  padding: 0.25rem 0.75rem;
  background: rgba(2, 132, 199, 0.1);
  border-radius: 9999px;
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
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e0f2fe;
  background: #ffffff;
}

.author-info {
  flex: 1;
  min-width: 0;
}

.author-name {
  font-size: 1.125rem;
  font-weight: 700;
  color: #0c4a6e;
  margin: 0 0 0.5rem 0;
  font-family: "M PLUS Rounded 1c", sans-serif;
}

.author-bio {
  font-size: 0.875rem;
  color: #475569;
  line-height: 1.6;
  margin: 0 0 0.75rem 0;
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
  color: #0284c7;
  background: #ffffff;
  border: 1px solid #e0f2fe;
  border-radius: 9999px;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    background: #e0f2fe;
    border-color: #0284c7;
    color: #0369a1;
  }
}

.social-icon {
  width: 1rem;
  height: 1rem;
}

.twitter-link:hover {
  background: #e0f2fe;
}

/* レスポンシブ */
@media (max-width: 480px) {
  .author-card {
    padding: 1.25rem;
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
