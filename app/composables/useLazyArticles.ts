import { ref, computed } from 'vue'

interface Article {
  path: string
  title: string
  blog_tags: string[]
  difficulty: string
  category: string
  article_number: number
  created_at: string
  estimatedReadTime: number
}

export const useLazyArticles = () => {
  const articles = ref<Article[]>([])
  const page = ref(1)
  const perPage = ref(10)
  const isLoading = ref(false)
  const hasMore = ref(true)

  const loadArticles = async () => {
    if (isLoading.value || !hasMore.value) return

    isLoading.value = true
    
    try {
      // Mock implementation for testing
      const mockArticles = Array.from({ length: perPage.value }, (_, i) => ({
        path: `/article/test/test-${page.value}-${i}`,
        title: `Test Article ${page.value}-${i}`,
        blog_tags: ['test'],
        difficulty: 'beginner',
        category: 'test',
        article_number: (page.value - 1) * perPage.value + i + 1,
        created_at: new Date().toISOString(),
        estimatedReadTime: 5
      }))

      articles.value.push(...mockArticles)
      page.value++
      
      // Simulate end of data
      if (page.value > 5) {
        hasMore.value = false
      }
    } catch (error) {
      console.error('Failed to load articles:', error)
    } finally {
      isLoading.value = false
    }
  }

  const reset = () => {
    articles.value = []
    page.value = 1
    hasMore.value = true
  }

  const totalCount = computed(() => articles.value.length)

  return {
    articles,
    isLoading,
    hasMore,
    totalCount,
    loadArticles,
    reset
  }
}