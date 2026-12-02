<template>
    <div :id="props.tocId" class="sidetoc" :class="{ 'hidden': !tocVisible }">
      <!-- TOCヘッダー -->
      <div class="sidetoc-header">
        <div class="toc-title">
          <h3>もくじ</h3>
          <button
            type="button"
            class="toggle-btn"
            :aria-label="tocVisible ? '目次を隠す' : '目次を表示'"
            :aria-expanded="tocVisible"
            :aria-controls="`${props.tocId}-content`"
            @click="toggleTocVisibility"
          >
            <svg v-if="tocVisible" viewBox="0 0 24 24" width="16" height="16">
              <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
            <svg v-else viewBox="0 0 24 24" width="16" height="16">
              <path fill="currentColor" d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            </svg>
          </button>
        </div>
        
        <!-- 読了時間とスクロール進捗 -->
        <div class="reading-info">
          <div class="info-row">
            <div class="reading-time" v-if="estimatedReadingTime > 0">
              <svg viewBox="0 0 24 24" width="12" height="12">
                <path fill="currentColor" d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M16.2,16.2L11,13V7H12.5V12.2L17,14.7L16.2,16.2Z"/>
              </svg>
              <span>この記事は約{{ estimatedReadingTime }}分で読めます。</span>
            </div>
            
            <!-- スクロール進捗 -->
            <div class="scroll-progress">
              <div class="progress-container">
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ transform: `scaleX(${scrollProgress / 100})` }"></div>
                </div>
                <span class="progress-text">{{ scrollProgress }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TOCヘッダー終了 -->
      <div class="sidetoc-divider"></div>

      <!-- TOCコンテンツ -->
      <div :id="`${props.tocId}-content`" class="sidetoc-content" ref="tocContent" v-show="tocVisible">
        <ul v-if="displayTocItems.length > 0">
          <li
            v-for="toc in displayTocItems"
            :key="toc.id"
            :ref="activeHeading === toc.id ? 'activeTocItem' : undefined"
            class="sidetoc-item"
            :class="{ 'active': activeHeading === toc.id && !toc.children?.some((child: TocItem) => child.id === activeHeading) }"
          >
            <a
              :href="`#${toc.id}`"
              @click.prevent="scrollToHeading(toc.id)"
              :class="{ 'active': activeHeading === toc.id && !toc.children?.some((child: TocItem) => child.id === activeHeading) }"
              :aria-current="(activeHeading === toc.id && !toc.children?.some((child: TocItem) => child.id === activeHeading)) ? 'location' : undefined"
            >
              {{ toc.text }}
            </a>

            <ul v-if="toc.children && toc.children.length">
              <li
                v-for="child in toc.children"
                :key="child.id"
                :ref="activeHeading === child.id ? 'activeTocItem' : undefined"
                class="sidetoc-item sidetoc-child"
                :class="{ 'active': activeHeading === child.id }"
              >
                <a
                  :href="`#${child.id}`"
                  @click.prevent="scrollToHeading(child.id)"
                  :class="{ 'active': activeHeading === child.id }"
                  :aria-current="activeHeading === child.id ? 'location' : undefined"
                >
                  {{ child.text }}
                </a>
              </li>
            </ul>
          </li>
        </ul>
        
        <!-- 自動生成TOCフォールバック -->
        <div v-else class="auto-toc">
          <p class="toc-notice">目次を自動生成中...</p>
        </div>
      </div>

    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, watch, nextTick, onMounted, onUnmounted, type PropType } from 'vue'
  import { useRoEnhancedToc } from '~/composables/useRoEnhancedToc'
  import type { TocItem } from '~/utils/toc'
  import { calculateCenteredScrollTop } from '~/utils/tocScroll'

  const props = defineProps({
    tocId: {
      type: String,
      default: 'sidetoc',
    },
    tocLinks: {
      type: Array as PropType<TocItem[]>,
      default: () => [],
    },
    defaultExpanded: {
      type: Boolean,
      default: true,
    },
  })

  const tocVisible = ref(props.defaultExpanded)
  const toggleTocVisibility = () => {
    tocVisible.value = !tocVisible.value
  }

  // Enhanced TOC機能を使用（useEnhancedTocが自動でonUnmountedを登録するためcleanup不要）
  const {
    activeHeading,
    scrollProgress,
    scrollToHeading,
    generateTocFromContent,
    estimateReadingTime,
    initialize,
  } = useRoEnhancedToc({ onToggleVisibility: toggleTocVisibility })

  // ローカル状態
  const estimatedReadingTime = ref(0)
  const tocContent = ref<HTMLElement | null>(null)
  const cachedTocFromContent = ref<TocItem[]>([])
  let activeItemFrame = 0

  // 表示用TOCリンクの計算（DOM走査結果はキャッシュ）
  const displayTocItems = computed(() => {
    if (props.tocLinks && props.tocLinks.length > 0) {
      return props.tocLinks
    }
    return cachedTocFromContent.value
  })

  // 読了時間の計算
  const calculateReadingTime = () => {
    if (import.meta.server) return
    
    // 記事コンテンツのテキストを取得
    const articleContent = document.querySelector('.article-content, .prose, main article')
    if (articleContent) {
      const text = articleContent.textContent || ''
      estimatedReadingTime.value = estimateReadingTime(text)
    }
  };

  // アクティブTOCアイテムを画面内に自動スクロール
  const scrollToActiveTocItem = () => {
    if (!tocContent.value) return
    
    // アクティブな要素を見つける（クラス名で検索）
    const activeElements = tocContent.value.querySelectorAll<HTMLElement>('.sidetoc-item.active')
    if (activeElements.length === 0) return
    
    // 最初のアクティブ要素を使用
    const activeElement = activeElements[0]
    const container = tocContent.value
    if (!activeElement || !container) return
    
    const itemTop = activeElement.offsetTop
    const itemBottom = itemTop + activeElement.offsetHeight
    const visibleTop = container.scrollTop
    const visibleBottom = visibleTop + container.clientHeight

    // アイテムがコンテナの表示範囲外にある場合のみ即座に位置を合わせる。
    if (itemTop < visibleTop || itemBottom > visibleBottom) {
      // アイテムをコンテナの中央付近に配置するスクロール位置を計算
      const targetScrollTop = calculateCenteredScrollTop({
        itemOffsetTop: activeElement.offsetTop,
        containerHeight: container.clientHeight,
        itemHeight: activeElement.clientHeight,
      })

      // スムーススクロール
      container.scrollTo({
        top: targetScrollTop,
        behavior: 'auto',
      })
    }
  }


  // activeHeadingの変更を監視してTOCアイテムを自動スクロール
  watch(activeHeading, async () => {
    await nextTick()
    if (activeItemFrame) cancelAnimationFrame(activeItemFrame)
    activeItemFrame = requestAnimationFrame(() => {
      activeItemFrame = 0
      scrollToActiveTocItem()
    })
  })

  // 初期化とイベント設定
  onMounted(async () => {
    await nextTick()

    // Enhanced TOC初期化（クリーンアップは自動でonUnmounted登録済み）
    await initialize()

    // propsにtocLinksがなければDOMからTOCを生成してキャッシュ
    if (!props.tocLinks || props.tocLinks.length === 0) {
      cachedTocFromContent.value = generateTocFromContent()
    }

    // 読了時間計算
    calculateReadingTime()
  })

  onUnmounted(() => {
    if (activeItemFrame) cancelAnimationFrame(activeItemFrame)
  })
  </script>
  
  <style scoped lang="scss">
  @use '~/assets/css/sidetoc.scss';
  </style>
  
