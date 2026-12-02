export type SurveyTypeKey = 'magic' | 'support' | 'physical' | 'hybrid'

export interface SurveyEquipmentEntry {
  name: string
  count: number
}

export interface SurveyEquipmentSlot {
  slot: string
  icon: string
  entries: SurveyEquipmentEntry[]
}

export interface SurveyStatusValue {
  value: number
  count: number
}

export interface SurveyStatusDistribution {
  label: string
  values: SurveyStatusValue[]
  otherCount?: number
}

export interface SurveyTypeSummary {
  key: SurveyTypeKey
  label: string
  count: number
  explicit: number
  inferred: number
  color: string
  pale: string
  baseStatus: SurveyStatusDistribution[]
  traitStatus: SurveyStatusDistribution[]
  equipment: SurveyEquipmentSlot[]
}

export interface CardinalSurveyData {
  checkedAt: string
  total: number
  searchedPosts: number
  baseLabels: string[]
  traitLabels: string[]
  types: SurveyTypeSummary[]
}

export const cardinalSurvey2026Summer: CardinalSurveyData = {
  checkedAt: '2026-08-12',
  total: 71,
  searchedPosts: 87,
  baseLabels: ['STR', 'AGI', 'VIT', 'INT', 'DEX', 'LUK'],
  traitLabels: ['POW', 'STA', 'WIS', 'SPL', 'CON', 'CRT'],
  types: [
    {
      key: 'magic',
      label: '退魔・魔法',
      count: 30,
      explicit: 8,
      inferred: 22,
      color: '#b94466',
      pale: '#fff0f4',
      baseStatus: [
        { label: 'STR', values: [{ value: 60, count: 5 }, { value: 70, count: 3 }, { value: 20, count: 2 }, { value: 50, count: 2 }, { value: 72, count: 2 }], otherCount: 16 },
        { label: 'AGI', values: [{ value: 90, count: 10 }, { value: 100, count: 4 }, { value: 80, count: 3 }, { value: 88, count: 3 }, { value: 61, count: 2 }], otherCount: 8 },
        { label: 'VIT', values: [{ value: 130, count: 12 }, { value: 100, count: 4 }, { value: 110, count: 2 }, { value: 116, count: 2 }], otherCount: 10 },
        { label: 'INT', values: [{ value: 130, count: 14 }, { value: 120, count: 6 }, { value: 125, count: 5 }], otherCount: 5 },
        { label: 'DEX', values: [{ value: 110, count: 9 }, { value: 120, count: 5 }, { value: 105, count: 3 }, { value: 125, count: 2 }, { value: 130, count: 2 }], otherCount: 9 },
        { label: 'LUK', values: [{ value: 1, count: 7 }, { value: 6, count: 2 }, { value: 130, count: 2 }], otherCount: 19 },
      ],
      traitStatus: [
        { label: 'POW', values: [{ value: 0, count: 30 }] },
        { label: 'STA', values: [{ value: 0, count: 9 }, { value: 100, count: 9 }, { value: 110, count: 2 }], otherCount: 10 },
        { label: 'WIS', values: [{ value: 0, count: 15 }, { value: 100, count: 4 }, { value: 67, count: 2 }, { value: 82, count: 2 }], otherCount: 7 },
        { label: 'SPL', values: [{ value: 110, count: 25 }, { value: 100, count: 4 }], otherCount: 1 },
        { label: 'CON', values: [{ value: 82, count: 8 }, { value: 110, count: 5 }, { value: 0, count: 4 }, { value: 100, count: 4 }], otherCount: 9 },
        { label: 'CRT', values: [{ value: 0, count: 22 }], otherCount: 8 },
      ],
      equipment: [
        { slot: '頭上段', icon: 'crown', entries: [{ name: '時間のサークレット(カーディナル)', count: 15 }, { name: 'ストライプリボンハット', count: 7 }] },
        { slot: '頭中段', icon: 'glasses', entries: [{ name: 'インターディメンショナルリフト', count: 10 }, { name: 'キングメロンヘッドフォン', count: 7 }] },
        { slot: '頭下段', icon: 'badge', entries: [{ name: 'コンセクレイト・フィデス・オーリーオラ', count: 4 }, { name: 'セイクリッドラペル／セレスティアルヴァーチャー', count: 3 }] },
        { slot: '鎧', icon: 'shirt', entries: [{ name: 'ストライプホーリーローブ', count: 13 }, { name: 'アビスセイバーガーブ', count: 5 }] },
        { slot: '武器', icon: 'sword', entries: [{ name: 'ウィワートゥス・フィデス・ワンド', count: 13 }, { name: 'セレスティアルワンド', count: 5 }] },
        { slot: '盾', icon: 'shield', entries: [{ name: 'シンボルオブエデン', count: 8 }, { name: '白羊宮のシールド', count: 6 }] },
        { slot: '肩', icon: 'feather', entries: [{ name: 'ガーディアンオブアビス', count: 8 }, { name: '神獣のマント：秋', count: 4 }] },
        { slot: '靴', icon: 'footprints', entries: [{ name: 'スターリースカイ・ツインプライム', count: 11 }, { name: 'アーリースカイ・ロイヤルフェイバー', count: 5 }] },
        { slot: 'アクセサリー', icon: 'gem', entries: [{ name: '星座の印章(魔力)', count: 13 }, { name: '枢機卿の指輪', count: 9 }] },
      ],
    },
    {
      key: 'support',
      label: '支援・壁',
      count: 27,
      explicit: 22,
      inferred: 5,
      color: '#5b9188',
      pale: '#edf7f4',
      baseStatus: [
        { label: 'STR', values: [{ value: 70, count: 4 }, { value: 90, count: 3 }], otherCount: 20 },
        { label: 'AGI', values: [{ value: 90, count: 19 }, { value: 100, count: 3 }], otherCount: 5 },
        { label: 'VIT', values: [{ value: 130, count: 16 }, { value: 110, count: 3 }, { value: 125, count: 2 }, { value: 126, count: 2 }], otherCount: 4 },
        { label: 'INT', values: [{ value: 110, count: 10 }, { value: 100, count: 5 }, { value: 120, count: 3 }, { value: 130, count: 3 }], otherCount: 6 },
        { label: 'DEX', values: [{ value: 106, count: 5 }, { value: 110, count: 5 }, { value: 120, count: 5 }, { value: 108, count: 3 }, { value: 93, count: 2 }, { value: 115, count: 2 }, { value: 125, count: 2 }], otherCount: 3 },
        { label: 'LUK', values: [{ value: 1, count: 2 }, { value: 54, count: 2 }, { value: 72, count: 2 }, { value: 84, count: 2 }], otherCount: 19 },
      ],
      traitStatus: [
        { label: 'POW', values: [{ value: 0, count: 23 }, { value: 100, count: 3 }], otherCount: 1 },
        { label: 'STA', values: [{ value: 100, count: 15 }, { value: 92, count: 4 }, { value: 110, count: 2 }], otherCount: 6 },
        { label: 'WIS', values: [{ value: 100, count: 14 }, { value: 92, count: 5 }, { value: 110, count: 2 }], otherCount: 6 },
        { label: 'SPL', values: [{ value: 0, count: 12 }, { value: 100, count: 4 }, { value: 90, count: 3 }, { value: 92, count: 3 }, { value: 51, count: 2 }], otherCount: 3 },
        { label: 'CON', values: [{ value: 0, count: 24 }, { value: 100, count: 2 }], otherCount: 1 },
        { label: 'CRT', values: [{ value: 0, count: 11 }, { value: 100, count: 7 }, { value: 2, count: 2 }], otherCount: 7 },
      ],
      equipment: [
        { slot: '頭上段', icon: 'crown', entries: [{ name: 'フェイスオブイグドラシル', count: 20 }, { name: '異国の伝統帽子', count: 2 }] },
        { slot: '頭中段', icon: 'glasses', entries: [{ name: 'キングメロンヘッドフォン', count: 9 }, { name: 'ゴルゴーンの花冠／戦乙女の羽耳', count: 3 }] },
        { slot: '頭下段', icon: 'badge', entries: [{ name: 'ガーディアンクロース', count: 7 }, { name: 'ロードオブロイヤルズ', count: 5 }] },
        { slot: '鎧', icon: 'shirt', entries: [{ name: 'グレースホーリーローブ', count: 16 }, { name: 'アビスセイバーガーブ', count: 5 }] },
        { slot: '武器', icon: 'sword', entries: [{ name: '御神木の杖', count: 9 }, { name: 'ロイヤルクレリックスタッフ', count: 7 }] },
        { slot: '盾', icon: 'shield', entries: [{ name: 'スプンタアールマティ', count: 7 }, { name: 'デイヴィッドシールド', count: 4 }] },
        { slot: '肩', icon: 'feather', entries: [{ name: 'ブレッシングオブイグドラシル', count: 6 }, { name: 'ステラ・グラーティア', count: 5 }] },
        { slot: '靴', icon: 'footprints', entries: [{ name: 'プラーナブーツ／デイブレイク・スターゲイザー', count: 5 }, { name: 'スターリースカイ・ツインプライム', count: 4 }] },
        { slot: 'アクセサリー', icon: 'gem', entries: [{ name: 'リングオブジュピター／アムルタート', count: 7 }, { name: '—', count: 0 }] },
      ],
    },
    {
      key: 'physical',
      label: '殴り・物理',
      count: 11,
      explicit: 7,
      inferred: 4,
      color: '#bd7658',
      pale: '#fff2e9',
      baseStatus: [
        { label: 'STR', values: [{ value: 110, count: 4 }, { value: 100, count: 3 }, { value: 120, count: 2 }], otherCount: 2 },
        { label: 'AGI', values: [{ value: 100, count: 8 }], otherCount: 3 },
        { label: 'VIT', values: [{ value: 110, count: 6 }, { value: 100, count: 2 }], otherCount: 3 },
        { label: 'INT', values: [{ value: 100, count: 5 }, { value: 101, count: 2 }], otherCount: 4 },
        { label: 'DEX', values: [{ value: 100, count: 4 }, { value: 110, count: 3 }, { value: 107, count: 2 }], otherCount: 2 },
        { label: 'LUK', values: [{ value: 100, count: 3 }], otherCount: 8 },
      ],
      traitStatus: [
        { label: 'POW', values: [{ value: 110, count: 9 }], otherCount: 2 },
        { label: 'STA', values: [{ value: 0, count: 9 }], otherCount: 2 },
        { label: 'WIS', values: [{ value: 0, count: 11 }] },
        { label: 'SPL', values: [{ value: 0, count: 10 }], otherCount: 1 },
        { label: 'CON', values: [{ value: 0, count: 3 }, { value: 72, count: 3 }], otherCount: 5 },
        { label: 'CRT', values: [{ value: 110, count: 6 }, { value: 100, count: 3 }], otherCount: 2 },
      ],
      equipment: [
        { slot: '頭上段', icon: 'crown', entries: [{ name: 'リス耳フード帽(アルビノ)', count: 9 }, { name: 'セレスティアルダイアデム', count: 2 }] },
        { slot: '頭中段', icon: 'glasses', entries: [{ name: 'キングメロンヘッドフォン', count: 8 }, { name: 'その他', count: 3 }] },
        { slot: '頭下段', icon: 'badge', entries: [{ name: 'ヴァンパイアストール', count: 3 }, { name: 'その他8装備', count: 1 }] },
        { slot: '鎧', icon: 'shirt', entries: [{ name: 'スクリーミングゴーストパーティ／アビスセイバーガーブ', count: 4 }, { name: 'セレスティアルアーマー', count: 3 }] },
        { slot: '武器', icon: 'sword', entries: [{ name: 'ウィキッドクロス', count: 5 }, { name: '全てを破壊する槌', count: 2 }] },
        { slot: '盾', icon: 'shield', entries: [{ name: 'デイヴィッド／ハルワタート／ブラックミスリル', count: 2 }, { name: 'その他', count: 1 }] },
        { slot: '肩', icon: 'feather', entries: [{ name: 'セレスティアルマント', count: 3 }, { name: 'ガーディアンオブアビス／グラットンサーベラス', count: 2 }] },
        { slot: '靴', icon: 'footprints', entries: [{ name: 'アーリースカイ・ロイヤルフェイバー', count: 6 }, { name: 'ホロウアグレッサー', count: 2 }] },
        { slot: 'アクセサリー', icon: 'gem', entries: [{ name: 'ペタルの尻尾(アルビノ)', count: 6 }, { name: 'セレスティアルリング', count: 4 }] },
      ],
    },
    {
      key: 'hybrid',
      label: '複合',
      count: 3,
      explicit: 2,
      inferred: 1,
      color: '#82719a',
      pale: '#f4f0f8',
      baseStatus: [
        { label: 'STR', values: [{ value: 110, count: 1 }, { value: 100, count: 1 }, { value: 55, count: 1 }] },
        { label: 'AGI', values: [{ value: 100, count: 1 }, { value: 86, count: 1 }, { value: 90, count: 1 }] },
        { label: 'VIT', values: [{ value: 90, count: 1 }, { value: 130, count: 1 }, { value: 111, count: 1 }] },
        { label: 'INT', values: [{ value: 110, count: 1 }, { value: 71, count: 1 }, { value: 126, count: 1 }] },
        { label: 'DEX', values: [{ value: 116, count: 1 }, { value: 110, count: 1 }, { value: 126, count: 1 }] },
        { label: 'LUK', values: [{ value: 74, count: 1 }, { value: 80, count: 1 }, { value: 1, count: 1 }] },
      ],
      traitStatus: [
        { label: 'POW', values: [{ value: 110, count: 2 }, { value: 0, count: 1 }] },
        { label: 'STA', values: [{ value: 0, count: 2 }, { value: 92, count: 1 }] },
        { label: 'WIS', values: [{ value: 0, count: 2 }, { value: 100, count: 1 }] },
        { label: 'SPL', values: [{ value: 110, count: 1 }, { value: 82, count: 1 }, { value: 0, count: 1 }] },
        { label: 'CON', values: [{ value: 0, count: 3 }] },
        { label: 'CRT', values: [{ value: 100, count: 2 }, { value: 72, count: 1 }] },
      ],
      equipment: [
        { slot: '頭上段', icon: 'crown', entries: [{ name: 'リス耳／レガシー／暴食のクラウン', count: 1 }, { name: '—', count: 0 }] },
        { slot: '頭中段', icon: 'glasses', entries: [{ name: 'キングメロン／バリアント／ヘヴンリー', count: 1 }, { name: '—', count: 0 }] },
        { slot: '頭下段', icon: 'badge', entries: [{ name: '3構成すべて別装備', count: 1 }, { name: '—', count: 0 }] },
        { slot: '鎧', icon: 'shirt', entries: [{ name: '3構成すべて別装備', count: 1 }, { name: '—', count: 0 }] },
        { slot: '武器', icon: 'sword', entries: [{ name: '3構成すべて別装備', count: 1 }, { name: '—', count: 0 }] },
        { slot: '盾', icon: 'shield', entries: [{ name: '3構成すべて別装備', count: 1 }, { name: '—', count: 0 }] },
        { slot: '肩', icon: 'feather', entries: [{ name: '3構成すべて別装備', count: 1 }, { name: '—', count: 0 }] },
        { slot: '靴', icon: 'footprints', entries: [{ name: '3構成すべて別装備', count: 1 }, { name: '—', count: 0 }] },
        { slot: 'アクセサリー', icon: 'gem', entries: [{ name: '森羅万象の指輪', count: 2 }, { name: 'その他4装備', count: 1 }] },
      ],
    },
  ],
}
