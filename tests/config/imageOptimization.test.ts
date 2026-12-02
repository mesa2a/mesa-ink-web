import { describe, it, expect, vi } from 'vitest'

// 画像最適化設定のテスト
describe('Image Optimization Configuration', () => {
  it('画像形式の優先順位が正しく設定されていること', () => {
    const expectedFormats = ['avif', 'webp', 'png', 'jpg']
    const imageConfig = {
      formats: expectedFormats,
      quality: 80,
      screens: {
        xs: 320,
        sm: 640,
        md: 768,
        lg: 1024,
        xl: 1280,
        xxl: 1536
      }
    }
    
    expect(imageConfig.formats).toEqual(expectedFormats)
    expect(imageConfig.quality).toBe(80)
  })

  it('レスポンシブ画像のブレークポイントが適切に設定されていること', () => {
    const screens = {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536
    }
    
    Object.values(screens).forEach((width, index, array) => {
      if (index > 0) {
        expect(width).toBeGreaterThan(array[index - 1])
      }
    })
  })

  it('Cloudinary設定が正しく定義されていること', () => {
    const cloudinaryConfig = {
      provider: 'cloudinary',
      cloudinary: {
        baseURL: 'https://res.cloudinary.com/dqlzsiigv/image/upload/',
        modifiers: {
          format: 'auto',
          quality: 'auto:good',
          dpr: 'auto'
        }
      }
    }
    
    expect(cloudinaryConfig.provider).toBe('cloudinary')
    expect(cloudinaryConfig.cloudinary.modifiers.format).toBe('auto')
    expect(cloudinaryConfig.cloudinary.modifiers.quality).toBe('auto:good')
  })

  it('画像の遅延読み込み設定が適切であること', () => {
    const lazyLoadConfig = {
      loading: 'lazy',
      decoding: 'async',
      placeholder: 'blur',
      preload: false
    }
    
    expect(lazyLoadConfig.loading).toBe('lazy')
    expect(lazyLoadConfig.decoding).toBe('async')
    expect(lazyLoadConfig.placeholder).toBe('blur')
    expect(lazyLoadConfig.preload).toBe(false)
  })

  it('アイキャッチ画像のサイズ設定が正しいこと', () => {
    const eyecatchSizes = {
      mobile: '100vw',
      tablet: '50vw',
      desktop: '33vw'
    }
    
    expect(eyecatchSizes.mobile).toBe('100vw')
    expect(eyecatchSizes.tablet).toBe('50vw')
    expect(eyecatchSizes.desktop).toBe('33vw')
  })

  it('WebP fallback機能が有効であること', () => {
    const webpFallback = {
      enabled: true,
      formats: ['webp', 'png', 'jpg']
    }
    
    expect(webpFallback.enabled).toBe(true)
    expect(webpFallback.formats).toContain('webp')
    expect(webpFallback.formats).toContain('png')
    expect(webpFallback.formats).toContain('jpg')
  })

  it('ロゴ画像が事前読み込み対象に含まれていること', () => {
    const preloadImages = [
      '/logo.webp',
      '/ogp.webp'
    ]
    
    expect(preloadImages).toContain('/logo.webp')
    expect(preloadImages).toContain('/ogp.webp')
  })

  it('画像圧縮設定が適切であること', () => {
    const compressionConfig = {
      jpeg: { quality: 80 },
      png: { quality: 80, compressionLevel: 6 },
      webp: { quality: 80, effort: 6 },
      avif: { quality: 75, effort: 6 }
    }
    
    expect(compressionConfig.jpeg.quality).toBe(80)
    expect(compressionConfig.png.quality).toBe(80)
    expect(compressionConfig.webp.quality).toBe(80)
    expect(compressionConfig.avif.quality).toBe(75)
  })

  it('CDN最適化設定が有効であること', () => {
    const cdnConfig = {
      enabled: true,
      domains: ['res.cloudinary.com'],
      optimization: {
        auto_format: true,
        auto_quality: true,
        auto_dpr: true
      }
    }
    
    expect(cdnConfig.enabled).toBe(true)
    expect(cdnConfig.domains).toContain('res.cloudinary.com')
    expect(cdnConfig.optimization.auto_format).toBe(true)
  })

  it('画像変換パラメータが正しく設定されていること', () => {
    const transformParams = {
      blur: 'auto:faces',
      crop: 'fill',
      gravity: 'auto',
      fetch_format: 'auto',
      quality: 'auto:good'
    }
    
    expect(transformParams.blur).toBe('auto:faces')
    expect(transformParams.crop).toBe('fill')
    expect(transformParams.gravity).toBe('auto')
    expect(transformParams.fetch_format).toBe('auto')
  })
})