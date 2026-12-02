// utils/courseTitle.ts
import type { Component } from 'vue'
import {
  FlagIcon,
  MonitorIcon,
  SearchIcon,
  InfoIcon,
  LockIcon,
  BookOpenIcon,
  SparklesIcon,
  ShieldAlertIcon,
  ClapperboardIcon
} from 'lucide-vue-next'

export type SeriesKey = 'it-term' | 'name-origin' | 'security-incident' | 'motion'

export interface SeriesTheme {
  motif: 'bubbles' | 'spark' | 'shield' | 'shapes'
  verb: string
  unit: string
  en: string
  color: string
  tint: string
  pop: string
  deep: string
  bright: string
  ink: string
  speaker: 'mesa' | 'yui2'
  greeting: string
}

export interface SpeakerInfo {
  name: string
  icon: string
}

// 各セグメント（type）に対応するラベル
export const labelMap: Record<string, string> = {
  about: '運営者情報',
  privacy: 'プライバシー',
  search: '記事検索',
  article: '連載一覧',
  // 連載名。ここを書き換えればヘッダー・パンくず・連載一覧すべてに反映される
  'it-term': 'ITことば帖',
  'name-origin': 'IT語源ものがたり',
  'security-incident': 'セキュリティ事件簿',
  motion: 'CSSアニメ図鑑',
}

// 各セグメントに対応するアイコン（見出しやメニュー用に）
export const iconMap: Record<string, Component> = {
  home: FlagIcon,
  article: MonitorIcon,
  search: SearchIcon,
  about: InfoIcon,
  privacy: LockIcon,
  'it-term': BookOpenIcon,
  'name-origin': SparklesIcon,
  'security-incident': ShieldAlertIcon,
  motion: ClapperboardIcon,
}

// 各セグメントに対応する説明文
export const descriptionMap: Record<string, string> = {
  'it-term': '日常で出てくるIT用語を、初心者向けにキャラクター会話でやさしく解説します。',
  'name-origin': 'Bluetooth、バグ、Amazon。身近なIT用語やサービス名の由来を、ひとつずつ物語のように紹介します。',
  'security-incident': '実際に起きたセキュリティ事件やインシデントから、何が起きて何を学べるかをやさしく読み解きます。',
  motion: 'HTMLとCSSだけで動くWebデザイン向けの演出を300本。動くサンプルとコードをカテゴリ別に紹介します。',
}

// 連載の並び順。本棚（SeriesShelf）・ヘッダー・フッターはこの順に並べる
export const seriesOrder: readonly SeriesKey[] = ['it-term', 'name-origin', 'security-incident', 'motion']

// 連載の入口。CSSアニメ図鑑だけ /motion/ に住む
export const seriesPathMap: Record<SeriesKey, string> = {
  'it-term': '/article/it-term/',
  'name-origin': '/article/name-origin/',
  'security-incident': '/article/security-incident/',
  motion: '/motion/',
}

// 連載ごとの見た目と言葉。色と動くイラスト（motif、components/SeriesMotif.vue）で見分ける。
// color は白地と tint の上で文字として読める濃さ（コントラスト比 4.5 以上）、
// tint は面の淡い色、pop は図形に使う鮮やかな色（文字には使わない）。
// deep → bright はタイルを塗りつぶすグラデーション、ink はその上に書く文字の色
export const seriesThemeMap: Record<SeriesKey, SeriesTheme> = {
  'it-term': {
    motif: 'bubbles',
    verb: '調べる',
    unit: '語',
    en: 'IT TERMS',
    color: '#be123c',
    tint: '#fff1f2',
    pop: '#ff6b8b',
    deep: '#be123c',
    bright: '#ff5c8a',
    ink: '#ffffff',
    speaker: 'mesa',
    greeting: '気になった言葉から、好きに引くとよいぞ',
  },
  'name-origin': {
    motif: 'spark',
    verb: '読む',
    unit: '話',
    en: 'NAME ORIGINS',
    color: '#8a5a00',
    tint: '#fff5d9',
    pop: '#ffb938',
    deep: '#ffb21e',
    bright: '#ffdc73',
    ink: '#3d2500',
    speaker: 'yui2',
    greeting: '名前の由来って、知ると誰かに話したくなるんだよね',
  },
  'security-incident': {
    motif: 'shield',
    verb: '備える',
    unit: '件',
    en: 'SECURITY CASES',
    color: '#2b6577',
    tint: '#eaf6fa',
    pop: '#4cb8d9',
    deep: '#1d566a',
    bright: '#3aa3c4',
    ink: '#ffffff',
    speaker: 'mesa',
    greeting: '怖がるためではなく、備えるために読むのじゃ',
  },
  motion: {
    motif: 'shapes',
    verb: '眺める',
    unit: '本',
    en: 'CSS MOTION',
    color: '#0f6b63',
    tint: '#eef9f4',
    pop: '#3dcf9f',
    deep: '#0b5a53',
    bright: '#2fbf95',
    ink: '#ffffff',
    speaker: 'yui2',
    greeting: '動きを見てるだけでも楽しいから、気軽にのぞいてみてね',
  },
}

// キャラクターの表示名とアイコン
export const speakerMap: Record<'mesa' | 'yui2', SpeakerInfo> = {
  mesa: { name: 'メサニア', icon: '/character-icons/mesa_normal.png' },
  yui2: { name: 'ユイ', icon: '/character-icons/yui2_normal.png' },
}

// 記事やページのパスから連載を割り出す（どの連載でもなければ null）
export const getSeriesFromPath = (path: unknown): SeriesKey | null => {
  if (typeof path !== 'string') return null
  const segments = path.split('/').filter(Boolean)
  if (segments[0] === 'motion') return 'motion'
  const candidate = segments[1]
  if (segments[0] === 'article' && candidate && (seriesOrder as readonly string[]).includes(candidate)) {
    return candidate as SeriesKey
  }
  return null
}

// セクション見出し（primary）
export const headingMap: Record<string, string> = {
  article: '連載一覧'
}
