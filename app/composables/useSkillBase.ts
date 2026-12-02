import type { SkillBase } from '~/data/enchant/types'

/**
 * スキルの基準値（固定詠唱・クールタイム等）を読み込む。
 * public/data/skill-base.json はスキル名をキーにした SkillBase のマップ。
 * データ未投入でも空マップで安全に動く。
 */
export function useSkillBase() {
  const { data } = useFetch<Record<string, SkillBase>>('/data/skill-base.json', {
    lazy: true,
    server: false,
    default: () => ({}),
  })

  const skillBaseMap = computed(() => data.value ?? {})

  return { skillBaseMap }
}
