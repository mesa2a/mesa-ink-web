import {
  calcFleeRate as fleeRate,
  calcHitRate as hitRate,
  calcMaxMobs95 as maxMobs95,
} from '~/utils/battleCalc'

/** 入力欄の値。未入力は ''（v-model.number は空欄で '' を返す）で、プレースホルダーを表示させる */
type BattleStat = number | ''

const HIT_KEY = 'ro-battle-hit'
const FLEE_KEY = 'ro-battle-flee'

/** 保存値を正の有限数値に正規化する。無効値・未設定は ''（未入力）に戻す */
const sanitizeStat = (value: unknown): BattleStat => {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : ''
}

/** プレイヤーのHIT/FLEEを保持し、モンスター基準値から命中率・回避率・最大接敵数を計算する */
export const useBattleCalc = () => {
  // 未入力は '' として扱い、入力値はリロード後も復元できるよう localStorage に保存する
  const { data: playerHit, loadFromStorage: loadHit } = useLocalStorage<BattleStat>(HIT_KEY, '', { sanitize: sanitizeStat })
  const { data: playerFlee, loadFromStorage: loadFlee } = useLocalStorage<BattleStat>(FLEE_KEY, '', { sanitize: sanitizeStat })

  onMounted(() => {
    loadHit()
    loadFlee()
  })

  return {
    playerHit,
    playerFlee,
    calcHitRate: (hit100: number) => hitRate(Number(playerHit.value) || 0, hit100),
    calcFleeRate: (flee95: number) => fleeRate(Number(playerFlee.value) || 0, flee95),
    calcMaxMobs95: (flee95: number) => maxMobs95(Number(playerFlee.value) || 0, flee95),
  }
}
