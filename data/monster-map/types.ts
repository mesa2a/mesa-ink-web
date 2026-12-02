/** モンスターが出現するマップ情報 */
export interface MapSpawn {
  /** マップファイル名 (例: "prt_fild08") */
  mapFile: string
  /** マップ表示名 (例: "プロンテラフィールド 08") */
  mapName: string
  /** 配置数 */
  spawnCount: number
  /** 再出現秒数 */
  respawnSeconds: number
}

/** ドロップアイテム情報 */
export interface DropItem {
  /** アイテム名 */
  name: string
  /** アイテムID */
  itemId: number
  /** ドロップランク (0=超低確率 〜 10=確定) */
  rate: number
}

/** マップ内のモンスター情報 */
export interface MapMonster {
  name: string
  jname: string
  level: number
  hp: number
  atk: number
  def: number
  element: string
  race: string
  size: string
  type: string
  baseExp: number
  jobExp: number
  spawnCount: number
  respawnSeconds: number
  isMvp: boolean
}

/** マップデータ */
export interface MapEntry {
  mapFile: string
  mapName: string
  monsters: MapMonster[]
  totalSpawn: number
  totalBaseExp: number
  totalJobExp: number
}

/** モンスターデータ */
export interface MonsterEntry {
  /** 英名 (例: "PORING") */
  name: string
  /** 日本語名 (例: "ポリン") */
  jname: string
  /** サブ日本語名 */
  subjname: string | null

  // --- 基本ステータス ---
  level: number
  hp: number
  baseExp: number
  jobExp: number
  /** 属性 (例: "水1") */
  element: string
  /** 種族 (例: "植物") */
  race: string
  /** サイズ ("小" | "中" | "大") */
  size: string
  /** 種類 (例: "一般", "ボス", "MVP") */
  type: string

  // --- 戦闘ステータス ---
  atk: number
  matk: number
  def: number
  mdef: number
  res: number
  mres: number
  flee95: number
  hit100: number
  range: number
  moveSpeed: number
  detectRange: number
  chaseRange: number

  // --- 6ステータス ---
  str: number
  agi: number
  vit: number
  int: number
  dex: number
  luk: number

  // --- 特性 ---
  /** 特性 (例: "受けるダメージを1/10に減少する") */
  trait: string

  // --- 行動情報 ---
  /** 行動パターン (例: "ノンアクティブ・ルート") */
  aiPattern: string
  /** 使用スキル */
  skills: string[]

  // --- ドロップ ---
  drops: DropItem[]
  mvpDrops: DropItem[]

  // --- 出現マップ ---
  maps: MapSpawn[]
}
