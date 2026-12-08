interface OGPProxyResponse {
  ogpTitle?: string
  ogpDescription?: string
  ogpImageUrl?: string
  ogpSiteName?: string
}

function isSafeHttpUrl(candidate: string | undefined): candidate is string {
  if (!candidate) return false
  const trimmed = candidate.trim()
  return /^https?:\/\//i.test(trimmed)
}

export const useOGP = () => {
  const cache = useOGPCache()
  const runtimeConfig = useRuntimeConfig()

  const fetchOGPData = async (url: string) => {
    const cached = cache.get(url)
    if (cached) {
      return cached
    }

    try {
      const proxyUrl = runtimeConfig.public.ogpProxyUrl as string
      const response = await $fetch<OGPProxyResponse>(proxyUrl + encodeURIComponent(url), {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        timeout: 5000,
      })

      if (response && response.ogpTitle && response.ogpTitle.trim() !== '') {
        const safeImage = isSafeHttpUrl(response.ogpImageUrl) ? response.ogpImageUrl.trim() : ''
        const ogpData = {
          title: response.ogpTitle.trim(),
          description: response.ogpDescription || '',
          image: safeImage,
          siteName: response.ogpSiteName || '',
          url,
        }

        cache.set(url, ogpData)
        return ogpData
      }

      return null
    } catch (error) {
      if (import.meta.dev) {
        console.warn(`[useOGP] Failed to fetch OGP for ${url}:`, error)
      }
      return null
    }
  }

  return {
    fetchOGPData,
  }
}
