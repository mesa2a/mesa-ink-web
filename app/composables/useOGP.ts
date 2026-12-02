interface OGPProxyResponse {
  ogpTitle?: string
  ogpDescription?: string
  ogpImageUrl?: string
  ogpSiteName?: string
}

export const useOGP = () => {
  const cache = useOGPCache()
  const runtimeConfig = useRuntimeConfig()

  const fetchOGPData = async (url: string) => {
    // キャッシュをチェック
    const cached = cache.get(url)
    if (cached) {
      return cached
    }

    try {
      // プロキシURLを使用（プロキシがハング/遅延してもカードが永久ローディングにならないようタイムアウトを設定）
      const proxyUrl = runtimeConfig.public.ogpProxyUrl as string;
      const response = await $fetch<OGPProxyResponse>(proxyUrl + encodeURIComponent(url), {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        timeout: 5000,
      });

      // レスポンスの検証
      if (response && response.ogpTitle && response.ogpImageUrl &&
          response.ogpTitle.trim() !== '' && response.ogpImageUrl.trim() !== '') {
        const ogpData = {
          title: response.ogpTitle,
          description: response.ogpDescription || '',
          image: response.ogpImageUrl,
          siteName: response.ogpSiteName || '',
          url: url
        };

        // キャッシュに保存
        cache.set(url, ogpData)

        return ogpData;
      }

      return null;
    } catch (error) {
      if (import.meta.dev) {
        console.warn(`[useOGP] Failed to fetch OGP for ${url}:`, error)
      }
      return null;
    }
  };

  return {
    fetchOGPData
  };
};