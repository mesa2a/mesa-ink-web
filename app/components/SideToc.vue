<template>
    <div id="sidetoc" class="sidetoc" :class="{ 'hidden': !tocVisible }">
      <!-- TOCヘッダー -->
      <div class="sidetoc-header">
        <div class="toc-title">
          <h3>もくじ</h3>
          <button
            @click="toggleTocVisibility"
            class="toggle-btn"
            :title="tocVisible ? '目次を隠す' : '目次を表示'"
            :aria-label="tocVisible ? '目次を隠す' : '目次を表示'"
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
                  <div class="progress-fill" :style="{ width: `${scrollProgress}%` }"></div>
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
      <div class="sidetoc-content" ref="tocContent" v-show="tocVisible">
        <ul v-if="displayTocLinks.length > 0">
          <li
            v-for="toc in displayTocLinks"
            :key="toc.id"
            :ref="activeHeading === toc.id ? 'activeTocItem' : null"
            class="sidetoc-item"
            :class="{ 'active': activeHeading === toc.id && !toc.children?.some(child => child.id === activeHeading) }"
          >
            <a 
              :href="`#${toc.id}`" 
              @click.prevent="scrollToHeading(toc.id)"
              :class="{ 'active': activeHeading === toc.id && !toc.children?.some(child => child.id === activeHeading) }"
            >
              {{ toc.text }}
            </a>
            
            <ul v-if="toc.children && toc.children.length">
              <li
                v-for="child in toc.children"
                :key="child.id"
                :ref="activeHeading === child.id ? 'activeTocItem' : null"
                class="sidetoc-item sidetoc-child"
                :class="{ 'active': activeHeading === child.id }"
              >
                <a 
                  :href="`#${child.id}`" 
                  @click.prevent="scrollToHeading(child.id)"
                  :class="{ 'active': activeHeading === child.id }"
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

      <!-- キーボードショートカットヘルプ -->
      <div class="keyboard-shortcuts">
        <div class="shortcuts-title">操作方法</div>
        <div class="shortcut-item">
          <kbd>Ctrl</kbd> + <kbd>J</kbd> 次の見出し
        </div>
        <div class="shortcut-item">
          <kbd>Ctrl</kbd> + <kbd>K</kbd> 前の見出し
        </div>
        <div class="shortcut-item">
          <kbd>Ctrl</kbd> + <kbd>T</kbd> 目次切替
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
  import { useEnhancedToc } from '~/composables/useEnhancedToc'

  const props = defineProps({
    tocLinks: {
      type: Array,
      default: () => [],
    },
  })

  // Enhanced TOC機能を使用
  const {
    activeHeading,
    scrollProgress,
    tocVisible,
    scrollToHeading,
    generateTocFromContent,
    estimateReadingTime,
    toggleTocVisibility,
    initialize,
    cleanup
  } = useEnhancedToc()



  // ローカル状態
  const showShortcuts = ref(false)
  const estimatedReadingTime = ref(0)
  const tocContent = ref(null)
  const activeTocItem = ref(null)

  // 表示用TOCリンクの計算
  const displayTocLinks = computed(() => {
    // propsのtocLinksが優先、なければ自動生成
    if (props.tocLinks && props.tocLinks.length > 0) {
      return props.tocLinks
    }
    
    // 自動生成TOCにフォールバック
    return generateTocFromContent()
  })

  // 読了時間の計算
  const calculateReadingTime = () => {
    if (typeof window === 'undefined') return
    
    // 記事コンテンツのテキストを取得
    const articleContent = document.querySelector('.article-content, .prose, main article')
    if (articleContent) {
      const text = articleContent.textContent || ''
      estimatedReadingTime.value = estimateReadingTime(text)
    }
  };

  // キーボードショートカットヘルプの切り替え
  const toggleShortcuts = () => {
    showShortcuts.value = !showShortcuts.value
  };

  // ショートカットヘルプの表示/非表示（3秒後に自動非表示）
  const shortcutsTimeout = ref(null);
  const showShortcutsTemporarily = () => {
    showShortcuts.value = true
    
    if (shortcutsTimeout.value) {
      clearTimeout(shortcutsTimeout.value)
    }
    
    shortcutsTimeout.value = setTimeout(() => {
      showShortcuts.value = false
    }, 3000)
  };

  // アクティブTOCアイテムを画面内に自動スクロール
  const scrollToActiveTocItem = () => {
    if (!tocContent.value) return
    
    // アクティブな要素を見つける（クラス名で検索）
    const activeElements = tocContent.value.querySelectorAll('.sidetoc-item.active')
    if (activeElements.length === 0) return
    
    // 最初のアクティブ要素を使用
    const activeElement = activeElements[0]
    const container = tocContent.value
    
    // コンテナとアクティブ要素の位置情報を取得
    const containerRect = container.getBoundingClientRect()
    const itemRect = activeElement.getBoundingClientRect()
    
    // アイテムがコンテナの表示範囲外にある場合のみスクロール
    const isAboveView = itemRect.top < containerRect.top
    const isBelowView = itemRect.bottom > containerRect.bottom
    
    if (isAboveView || isBelowView) {
      // コンテナ内での相対位置を計算
      const containerScrollTop = container.scrollTop
      const itemOffsetTop = activeElement.offsetTop
      const containerHeight = container.clientHeight
      const itemHeight = activeElement.clientHeight
      
      // アイテムをコンテナの中央付近に配置
      const centerOffset = (containerHeight / 2) - (itemHeight / 2)
      const targetScrollTop = Math.max(0, itemOffsetTop - centerOffset)
      
      // スムーススクロール
      container.scrollTo({
        top: targetScrollTop,
        behavior: 'smooth'
      })
      
    }
  }


  // activeHeadingの変更を監視してTOCアイテムを自動スクロール
  watch(activeHeading, () => {
    // DOM更新を待ってからスクロール実行
    nextTick(() => {
      // さらに少し遅延を入れてCSSアニメーションを考慮
      setTimeout(() => {
        scrollToActiveTocItem()
      }, 100)
    })
  })

  // 初期化とイベント設定
  onMounted(async () => {
    await nextTick()
    
    // Enhanced TOC初期化
    await initialize()
    
    // 読了時間計算
    calculateReadingTime()
    
    // ページがロードされた時の初期ショートカット表示
    setTimeout(() => {
      showShortcutsTemporarily()
    }, 2000)
  })

  // クリーンアップ
  onUnmounted(() => {
    // Enhanced TOCのクリーンアップ
    cleanup()

    // タイムアウトのクリーンアップ
    if (shortcutsTimeout.value) {
      clearTimeout(shortcutsTimeout.value)
    }
  })
  </script>
  
  <style scoped lang="scss">
  #sidetoc {
    --toc-surface: #fffaf8;
    --toc-rose-surface: #fff6f7;
    --toc-rose-selected: #ffedf2;
    --toc-rose-hover: rgba(244, 124, 158, 0.08);
    --toc-rose-line: var(--tone-about-line, rgba(244, 124, 158, 0.18));
    --toc-rose-line-soft: rgba(244, 124, 158, 0.12);
    font-size: 0.8125rem;
    width: 280px;
    background: var(--toc-surface);
    border-radius: 8px;
    box-shadow: none;
    border: 1px solid var(--toc-rose-line);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
    position: static;
    top: auto;
    max-height: 70vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    
    // &:hover {
      // box-shadow: 0 6px 25px rgba(0, 0, 0, 0.15);
    // }
    
    &.hidden {
      .sidetoc-content {
        display: none;
      }
    }
  }

  .sidetoc-header {
    padding: 12px 16px;
    border-bottom: 1px solid var(--toc-rose-line-soft);
    background: var(--toc-rose-surface);
    color: var(--tone-about-ink, var(--color-text));
    border-radius: 8px 8px 0 0;
    position: relative;
    flex-shrink: 0;
    
    &::before {
      content: "";
      position: absolute;
      top: 12px;
      left: 16px;
      font-size: 0.75rem;
      opacity: 0.7;
    }

    .toc-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      padding-left: 1.25rem;

      h3 {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        letter-spacing: 0;
      }

      .toggle-btn {
        background: rgba(255, 255, 255, 0.48);
        border: 1px solid var(--toc-rose-line);
        border-radius: 4px;
        padding: 4px;
        color: #b84e62;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          background: var(--toc-rose-selected);
          transform: scale(1.05);
        }
      }
    }

    .reading-info {
      padding-left: 1.25rem;
      font-size: 0.75rem;
      opacity: 0.9;

      .info-row {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .reading-time {
        display: flex;
        align-items: center;
        gap: 4px;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.9);
        color: var(--tone-about-ink, var(--color-text));

        svg {
          opacity: 0.8;
          flex-shrink: 0;
        }

        span {
          font-size: 0.6875rem;
        }
      }

      .scroll-progress {
        .progress-container {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .progress-bar {
          flex: 1;
          height: 4px;
          background: rgba(255, 255, 255, 0.3);
          background: rgba(184, 78, 98, 0.1);
          border-radius: 2px;
          overflow: hidden;

          .progress-fill {
            height: 100%;
            background: var(--tone-about-pink, #ffa9be);
            border-radius: 2px;
            transition: width 0.3s ease;
          }
        }

        .progress-text {
          font-size: 0.6875rem;
          min-width: 30px;
          text-align: right;
          font-weight: 600;
          color: var(--tone-about-ink, var(--color-text));
        }
      }
    }
  }

  .sidetoc-divider {
    height: 1px;
    background: var(--toc-rose-line-soft);
    margin: 0 16px;
  }

  .sidetoc-content {
    padding: 12px 16px 16px 12px;
    animation: fadeIn 0.3s ease;
    flex: 1;
    overflow-y: auto;
    scroll-behavior: smooth;
    background: var(--toc-surface);
    
    // カスタムスクロールバー
    &::-webkit-scrollbar {
      width: 4px;
    }
    
    &::-webkit-scrollbar-track {
      background: rgba(0, 0, 0, 0.05);
      border-radius: 2px;
    }
    
    &::-webkit-scrollbar-thumb {
      background: var(--tone-about-pink, #ffa9be);
      border-radius: 2px;
      
      &:hover {
        background: var(--tone-about-rose, #f47c9e);
      }
    }

    ul {
      position: relative;
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        position: relative;
        margin-bottom: 2px;

        &.sidetoc-item {

          &.active {
            background-color: var(--toc-rose-selected);
            border-radius: 6px;
            margin: 1px 0;
          }

          &.sidetoc-child {
            padding-left: 16px;
            margin-left: 16px;

            &::before {
              content: "";
              position: absolute;
              top: 50%;
              left: 0;
              bottom: auto;
              width: auto;
              height: auto;
              transform: translateY(-50%);
              color: #b84e62;
              font-size: 12px;
              background: none;
            }

            &.active {
              background-color: var(--toc-rose-selected);
              border-radius: 4px;
              margin: 1px 0;

              &::before {
                color: #b84e62;
              }
            }
          }

          a {
            display: block;
            padding: 6px 10px;
            text-decoration: none;
            color: var(--color-text);
            border-radius: 4px;
            transition: all 0.2s ease;
            position: relative;
            line-height: 1.3;
            font-size: 0.8125rem;
            font-weight: 500;

            &:hover {
              color: var(--color-text);
              background: var(--toc-rose-hover);
            }

            &.active {
              color: var(--color-text);
              font-weight: 700;
            }
          }
          
          // h2レベル（メインアイテム）のスタイル
          &:not(.sidetoc-child) {
            a {
              font-weight: 600;
              font-size: 0.875rem;
              color: var(--color-text);

              &.active {
              color: #b84e62;
                font-weight: 700;
              }
            }
          }

          // h3レベル（子アイテム）のスタイル
          &.sidetoc-child {
            a {
              font-weight: 400;
              font-size: 0.8125rem;
              color: var(--color-text-muted);

              &.active {
                color: #b84e62;
                font-weight: 600;
              }
            }
          }

        }
      }
    }

    .auto-toc {
      padding: 20px;
      text-align: center;
      color: var(--color-text-muted);

      .toc-notice {
        margin: 0;
        font-style: italic;
      }
    }
  }

  .keyboard-shortcuts {
    margin-top: 0;
    padding: 12px 16px;
    background: var(--toc-rose-surface);
    box-shadow: none;
    border-radius: 0 0 8px 8px;
    border: none;
    border-top: 1px solid var(--toc-rose-line-soft);
    animation: slideDown 0.3s ease;

    .shortcuts-title {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-text);
      margin-bottom: 8px;
    }

    .shortcut-item {
      display: flex;
      align-items: center;
      font-size: 0.75rem;
      color: var(--color-text-muted);
      margin-bottom: 4px;

      &:last-child {
        margin-bottom: 0;
      }

      kbd {
        background: rgba(255, 255, 255, 0.62);
        border: 1px solid var(--toc-rose-line-soft);
        border-radius: 3px;
        padding: 2px 4px;
        font-size: 0.7rem;
        margin-right: 4px;
        color: var(--color-text);
        font-family: monospace;
      }
    }
  }

  // アニメーション
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-20px);
      max-height: 0;
    }
    to {
      opacity: 1;
      transform: translateY(0);
      max-height: 200px;
    }
  }

  // レスポンシブ: SideTocはPC幅のみ表示（モバイルでは非表示、進捗はMobileFixedMenuで担保）

  // ダークモード対応
  @media (prefers-color-scheme: dark) {
    #sidetoc {
    }

    .sidetoc-header {
      background: #1f1f1f;
    }

    .keyboard-shortcuts {
      background: #1a1a1a;
      border-color: #333;
    }
  }
  </style>
  
