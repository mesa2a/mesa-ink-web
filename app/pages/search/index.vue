<template>
  <div class="search-page mesa-soft-page pb-8 md:mb-0">
    <div class="max-w-7xl mx-auto px-4 md:px-6 pt-[90px] mb-4">
      <Breadcrumb />
    </div>
      <AboutSectionHeading jaTitle="記事検索" enTitle="SEARCH" :heading-level="1" />
    
    <div class="max-w-7xl mx-auto px-5 pt-5">
      <label for="page-search" class="sr-only">記事を検索</label>
      <input
        id="page-search"
        v-model="searchWord"
        type="search"
        class="search-input"
        placeholder="検索ワードを入力"
        autocomplete="off"
        maxlength="200"
      />
    </div>
    <div v-if="searchWord.trim() === ''">
      <div class="max-w-7xl mx-auto px-5 pt-5">
        <div class="searchresult search-empty-guide mesa-soft-panel p-5 rounded-lg">
          <span class="search-empty-guide__icon">
            <img src="/character-icons/yui2_normal.png" alt="" aria-hidden="true">
          </span>
          <p>
            気になる言葉、なんでも聞いてね。
            記事の本文も含めて検索できるよ。
          </p>
        </div>
      </div>
    </div>
    <div v-else-if="isLoading">
      <div class="max-w-7xl mx-auto px-5 pt-5">
        <div class="searchresult mesa-soft-panel p-5 rounded-lg">
          <div
            class="search-loading"
            data-testid="search-loading"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <div class="flex items-center justify-center gap-3">
              <svg class="animate-spin h-5 w-5 text-rose-500" data-testid="loading-spinner" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span data-testid="loading-text">「{{ searchWord }}」を検索中...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-else-if="displayedResults.length">
      <div>
        <div class="max-w-7xl mx-auto px-5 pt-5">
          <div
            class="searchresult mesa-soft-panel p-5 rounded-lg"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <span>「{{ searchWord }}」</span>に関連する記事は、{{ result?.length }}件ありました。
          </div>
        </div>
        <ArticleList :contentQuery="displayedResults" :enableFilters="false" />
      </div>
      <div class="max-w-7xl mx-auto px-5 pt-5 text-center">
        <button v-if="displayedResults.length < result.length" @click="loadMore" class="load-more-button">
          もっと見る
        </button>
      </div>
    </div>
    <div v-else>
      <div class="max-w-7xl mx-auto px-5 pt-5">
        <div
          class="searchresult mesa-soft-panel p-5 rounded-lg"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span>{{ searchWord }}</span>に関連する記事はありませんでした。
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue';
import { debounce } from '~/utils/debounce';

const route = useRoute();
const router = useRouter();
const normalizeSearchQuery = (value) => {
  const queryValue = Array.isArray(value) ? value[0] : value
  return typeof queryValue === 'string' ? queryValue.trim().slice(0, 200) : ''
}
const searchWord = ref(normalizeSearchQuery(route.query.q));
const runtimeConfig = useRuntimeConfig();
const result = ref([]);
const displayedResults = ref([]);
const itemsPerPage = 6;
const isLoading = ref(false);

// v3最適化:
//  1) title/description/blog_tags は SQLite の LIKE で絞り込む（DB側で完結）
//  2) 本文は queryCollectionSearchSections で見出しセクション単位の本文を取得し、
//     クライアント側でキーワードフィルタする（v3公式のSearch Sections API）
//  両者をマージし、同じ記事は重複除去して返す。

// セクションキャッシュ（初回検索時に1度だけ取る）
let sectionsCache = null
async function loadSections() {
  if (sectionsCache) return sectionsCache
  sectionsCache = await queryCollectionSearchSections('article', {
    ignoredTags: ['code', 'pre']
  })
  return sectionsCache
}

async function runSearch(word) {
  const trimmed = word.trim()
  if (!trimmed) return []
  // SQL LIKE 用にメタ文字をエスケープ
  const sanitized = trimmed.replace(/[%_\\]/g, c => '\\' + c)
  const pattern = `%${sanitized}%`
  const lower = trimmed.toLowerCase()

  // (1) メタデータ検索（LIKE で title/description/tags）
  let metaQuery = queryCollection('article')
    .select('path', 'title', 'description', 'eyecatch', 'created_at', 'blog_tags', 'article_number', 'difficulty')
    .order('created_at', 'DESC')
    .limit(200)
  if (!runtimeConfig.public.isDev) {
    metaQuery = metaQuery.where('isArchived', '=', false)
  }
  metaQuery = metaQuery.andWhere(sub =>
    sub.where('title', 'LIKE', pattern)
       .orWhere(s => s.where('description', 'LIKE', pattern))
       .orWhere(s => s.where('blog_tags', 'LIKE', pattern))
  )

  // (2) 本文セクション検索（クライアント側フィルタ）
  const sections = await loadSections()
  const sectionMatchPaths = new Set(
    sections
      .filter(s => s.content?.toLowerCase().includes(lower)
                || s.title?.toLowerCase().includes(lower))
      .map(s => {
        // section の id は "/article/xxx/yyy#heading" 形式。path 部分だけ取り出す
        const i = s.id.indexOf('#')
        return i >= 0 ? s.id.slice(0, i) : s.id
      })
  )

  const buildSectionHitQuery = () => {
    let q = queryCollection('article')
      .select('path', 'title', 'description', 'eyecatch', 'created_at', 'blog_tags', 'article_number', 'difficulty')
      .where('path', 'IN', Array.from(sectionMatchPaths))
    if (!runtimeConfig.public.isDev) {
      q = q.where('isArchived', '=', false)
    }
    return q.all()
  }

  const [metaResults, sectionHitArticles] = await Promise.all([
    metaQuery.all(),
    sectionMatchPaths.size > 0 ? buildSectionHitQuery() : Promise.resolve([])
  ])

  // path で重複除去（メタヒットを優先）
  const seen = new Set()
  const merged = []
  for (const r of [...metaResults, ...sectionHitArticles]) {
    if (seen.has(r.path)) continue
    seen.add(r.path)
    merged.push(r)
  }
  return merged
}

let searchSequence = 0

const syncSearchUrl = async (word) => {
  const nextQuery = { ...route.query }
  const trimmed = word.trim()
  if (trimmed) nextQuery.q = trimmed
  else delete nextQuery.q
  await router.replace({ query: nextQuery })
}

const debouncedSearch = debounce(async (word, sequence) => {
  try {
    const nextResults = await runSearch(word)
    if (sequence !== searchSequence) return
    result.value = nextResults
    displayedResults.value = nextResults.slice(0, itemsPerPage)
    await syncSearchUrl(word)
  } catch (error) {
    if (sequence !== searchSequence) return
    console.error('Search failed:', error)
    result.value = []
    displayedResults.value = []
  } finally {
    if (sequence === searchSequence) isLoading.value = false
  }
}, 300);

watch(() => route.query.q, (query) => {
  const nextSearchWord = normalizeSearchQuery(query)
  if (nextSearchWord !== searchWord.value) {
    searchWord.value = nextSearchWord
  }
})

watch(searchWord, (word) => {
  searchSequence += 1
  const sequence = searchSequence
  if (word.trim() === '') {
    result.value = []
    displayedResults.value = []
    isLoading.value = false
    debouncedSearch.cancel?.()
    void syncSearchUrl('')
    return
  }
  isLoading.value = true;
  debouncedSearch(word.slice(0, 200), sequence);
}, { immediate: true });

onBeforeUnmount(() => {
  debouncedSearch.cancel?.()
})

function loadMore() {
  const nextIndex = displayedResults.value.length;
  displayedResults.value.push(...result.value.slice(nextIndex, nextIndex + itemsPerPage));
}

useHead({
  htmlAttrs: {
    lang: 'ja'
  },
  title: '記事検索｜めされよ！',
  meta: [
    { charset: 'utf-8' },
    { name: "description", content: `技術的なメモを綴っていきます。` },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: 'https://mesa.ink/ogp.webp' }
  ],
  link: [{ rel: "icon", href: "/favicon.ico", type: "image/vnd.microsoft.icon" }]
});
</script>
<style scoped lang="scss">
.searchresult {
  background-color: rgba(255, 255, 255, 0.88);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* 空状態: ユイが案内する */
.search-empty-guide {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-empty-guide__icon {
  flex: 0 0 56px;
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  background-color: var(--color-dialog-bg);
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    transform: scale(1.5) translateY(-5%);
    transform-origin: center top;
  }
}
.search-input {
  /* トップの検索欄（HomeSearchCta）が、ここまで形を変えてつながる */
  view-transition-name: search-field;
  padding: 0.875rem 1rem;
  border: 1px solid var(--tone-line);
  border-radius: 8px;
  width: 100%;
  margin-bottom: 16px;
  background: rgba(255, 255, 255, 0.9);
  color: var(--color-text);
}
.load-more-button {
  background: var(--color-primary);
  color: white;
  border: none;
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
  border-radius: 9999px;
  transition: background-color 0.3s;
}

.load-more-button:hover {
  background-color: var(--color-primary);
}
.section-heading {
  text-align: center;
  margin-top: 2.5rem;
  margin-bottom: 2.5rem;
  font-size: 1.875rem;
  line-height: 2.25rem;
  color: var(--color-primary);
  position: relative;
  display: flex;
  justify-content: center;
   font-family: "M PLUS Rounded 1c", sans-serif;

  svg{
    width: 2.3rem;
    height:2.3rem;
  }
}

.search-page {
  min-height: 100vh;
}
</style>
