// composables/useFavorites.ts
import { useLocalStorage } from './useLocalStorage'

export function useFavorites() {
  const { data: favorites } = useLocalStorage<string[]>('nuxt-content-favorites', [])

  const isFavorite = (slug: string) => favorites.value.includes(slug)

  const toggle = (slug: string) => {
    if (isFavorite(slug)) {
      favorites.value = favorites.value.filter(s => s !== slug)
    } else {
      favorites.value = [...favorites.value, slug]
    }
  }

  return { favorites, isFavorite, toggle }
}
