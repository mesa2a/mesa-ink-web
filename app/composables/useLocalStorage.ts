import { ref, watch, onScopeDispose, type Ref } from 'vue'

export interface UseLocalStorageOptions<T = unknown> {
  debounce?: number
  deep?: boolean
  /** データ検証関数（trueで有効、falseで無効） */
  validator?: (value: unknown) => value is T
  /**
   * パース済みの値を整形して返す。validator が全体を破棄するのに対し、
   * こちらは壊れた要素だけ除いて部分回復させたい場合に使う（validator より優先）。
   */
  sanitize?: (value: unknown) => T
  /**
   * 保存データのスキーマバージョン。指定すると { __v, data } 形式で保存され、
   * 読み込み時に旧バージョンを migrate で現行形式へ移行できる。
   */
  version?: number
  /** 旧バージョンのデータを現行形式のデータへ移行する。fromVersion は保存時のバージョン（未指定の旧データは 0）。 */
  migrate?: (data: unknown, fromVersion: number) => unknown
  /** 他タブでの変更を storage イベントで取り込む（ビルドやお気に入りの取りこぼし防止）。 */
  syncAcrossTabs?: boolean
}

/** { __v: number, data: ... } 形式（バージョン付き保存データ）かどうか */
const isVersioned = (value: unknown): value is { __v: number; data: unknown } => {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && typeof (value as { __v?: unknown }).__v === 'number'
    && 'data' in (value as object)
}

export interface UseLocalStorageReturn<T> {
  data: Ref<T>
  clear: () => void
  /** ハイドレーション完了後にlocalStorageから読み込まれたかどうか */
  isHydrated: Ref<boolean>
  /** 手動でlocalStorageから読み込む（onMounted等で呼び出す） */
  loadFromStorage: () => void
}

/**
 * 基本的なオブジェクト型検証
 * @param value 検証対象の値
 * @returns オブジェクトかどうか
 */
const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * 基本的な配列型検証
 * @param value 検証対象の値
 * @returns 配列かどうか
 */
const isArray = (value: unknown): value is unknown[] => {
  return Array.isArray(value)
}

/**
 * デフォルト値の型に基づいて基本的な型検証を行う
 * @param value パース済みの値
 * @param defaultValue デフォルト値（型の基準）
 * @returns 型が一致するかどうか
 */
const validateBasicType = <T>(value: unknown, defaultValue: T): value is T => {
  const defaultType = typeof defaultValue
  const valueType = typeof value

  // null/undefinedの処理
  if (value === null || value === undefined) {
    return defaultValue === null || defaultValue === undefined
  }

  // 配列の検証
  if (isArray(defaultValue)) {
    return isArray(value)
  }

  // オブジェクトの検証
  if (isObject(defaultValue)) {
    return isObject(value)
  }

  // プリミティブ型の検証
  return defaultType === valueType
}

export function useLocalStorage<T>(
  key: string,
  defaultValue: T,
  options: UseLocalStorageOptions<T> = {}
): UseLocalStorageReturn<T> {
  const { debounce: debounceMs = 0, deep = true, validator, sanitize, version, migrate, syncAcrossTabs = false } = options
  const data = ref<T>(defaultValue) as Ref<T>
  const isHydrated = ref(false)

  let debounceTimer: ReturnType<typeof setTimeout> | null = null
  // 他タブ由来の反映時に保存 watch を1回だけ抑止し、書き戻しのピンポンを防ぐ
  let suppressSave = false

  /** 保存文字列を復号し、バージョン移行・整形・検証を経て確定値を返す */
  const decodeStored = (stored: string): T => {
    let parsed: unknown = JSON.parse(stored)

    // バージョン付き形式の展開と、旧バージョンからの移行
    if (version !== undefined) {
      let storedVersion = 0
      if (isVersioned(parsed)) {
        storedVersion = parsed.__v
        parsed = parsed.data
      }
      if (storedVersion !== version && migrate) {
        parsed = migrate(parsed, storedVersion)
      }
    }

    // 整形（部分回復）を優先し、次にバリデータ、最後に基本型チェック
    if (sanitize) return sanitize(parsed)
    if (validator) return validator(parsed) ? parsed : defaultValue
    return validateBasicType(parsed, defaultValue) ? (parsed as T) : defaultValue
  }

  const loadFromStorage = (): void => {
    if (!import.meta.client) return

    try {
      const stored = localStorage.getItem(key)
      if (stored) {
        data.value = decodeStored(stored)
      }
      isHydrated.value = true
    } catch {
      data.value = defaultValue
      isHydrated.value = true
    }
  }

  const saveToStorage = (value: T): void => {
    if (!import.meta.client) return

    try {
      const payload = version !== undefined
        ? JSON.stringify({ __v: version, data: value })
        : JSON.stringify(value)
      localStorage.setItem(key, payload)
    } catch {
      // localStorage書き込み失敗（容量超過等）は無視
    }
  }

  const debouncedSave = (value: T): void => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }

    if (debounceMs > 0) {
      debounceTimer = setTimeout(() => {
        saveToStorage(value)
        debounceTimer = null
      }, debounceMs)
    } else {
      saveToStorage(value)
    }
  }

  /** 保留中のデバウンス保存を即時に書き出す（タブ離脱時のデータ損失防止） */
  const flushPendingSave = (): void => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
      debounceTimer = null
      saveToStorage(data.value)
    }
  }

  const clear = (): void => {
    data.value = defaultValue
    if (import.meta.client) {
      localStorage.removeItem(key)
    }
  }

  // データ変更を監視して保存（ハイドレーション完了後のみ）
  watch(
    data,
    (newValue) => {
      if (suppressSave) {
        suppressSave = false
        return
      }
      if (isHydrated.value) {
        debouncedSave(newValue)
      }
    },
    { deep }
  )

  // 他タブでの同キー変更を取り込む（保存はせず、値だけ更新）
  if (import.meta.client && syncAcrossTabs) {
    const onStorage = (event: StorageEvent): void => {
      if (event.key !== key || event.newValue === null) return
      try {
        suppressSave = true
        data.value = decodeStored(event.newValue)
      } catch {
        suppressSave = false
      }
    }
    window.addEventListener('storage', onStorage)
    onScopeDispose(() => window.removeEventListener('storage', onStorage))
  }

  // タブ離脱時に保留中のデバウンス保存を確実に書き出す（デバウンス使用時のみ）
  if (import.meta.client && debounceMs > 0) {
    window.addEventListener('pagehide', flushPendingSave)
    onScopeDispose(() => window.removeEventListener('pagehide', flushPendingSave))
  }

  return {
    data,
    clear,
    isHydrated,
    loadFromStorage
  }
}
