/** マップファイル接頭辞 → エリアグループのマッピング */

export interface AreaGroup {
  id: string
  name: string
  /** mapFile の接頭辞パターン (正規表現文字列) */
  patterns: string[]
}

export interface AreaCategory {
  name: string
  groups: AreaGroup[]
}

export const areaCategories: AreaCategory[] = [
  {
    name: 'ルーンミッドガッツ王国',
    groups: [
      { id: 'prontera', name: 'プロンテラ周辺', patterns: ['^prt_fild', '^prt_maze', '^prt_sewb', '^prt_in'] },
      { id: 'geffen', name: 'ゲフェン周辺', patterns: ['^gef_fild', '^gef_dun', '^gef_d01'] },
      { id: 'payon', name: 'フェイヨン周辺', patterns: ['^pay_fild', '^pay_dun', '^pay_arche'] },
      { id: 'morroc', name: 'モロク周辺', patterns: ['^moc_fild', '^moc_pryd', '^moc_ruins', '^in_sphinx'] },
      { id: 'izlude', name: 'イズルード周辺', patterns: ['^iz_dun', '^iz_ac'] },
      { id: 'aldebaran', name: 'アルデバラン周辺', patterns: ['^alde_dun', '^c_tower', '^clock_01'] },
      { id: 'mjolnir', name: 'ミョルニール山脈', patterns: ['^mjolnir'] },
      { id: 'glastheim', name: 'グラストヘイム', patterns: ['^gl_'] },
      { id: 'comodo', name: 'コモド周辺', patterns: ['^cmd_fild', '^beach_dun'] },
      { id: 'umbala', name: 'ウンバラ周辺', patterns: ['^um_fild', '^um_dun'] },
      { id: 'niflheim', name: 'ニブルヘイム', patterns: ['^nif_fild', '^nif_in'] },
    ],
  },
  {
    name: 'シュバルツバルド共和国',
    groups: [
      { id: 'juno', name: 'ジュノー周辺', patterns: ['^yuno_fild', '^yuno_in', '^yuno_pre'] },
      { id: 'einbroch', name: 'アインブロック周辺', patterns: ['^ein_fild', '^ein_dun', '^ein_in'] },
      { id: 'lighthalzen', name: 'リヒタルゼン周辺', patterns: ['^lhz_fild', '^lhz_dun', '^lhz_in'] },
      { id: 'hugel', name: 'フィゲル周辺', patterns: ['^hu_fild', '^hu_in', '^odin'] },
      { id: 'juperos', name: 'ジュピロス', patterns: ['^jupe'] },
      { id: 'thanatos', name: 'タナトスタワー', patterns: ['^tha_'] },
      { id: 'abyss', name: 'アビスレイク', patterns: ['^abyss'] },
      { id: 'kiel', name: 'キルハイル学園', patterns: ['^kh_'] },
    ],
  },
  {
    name: 'アルナベルツ教国',
    groups: [
      { id: 'rachel', name: 'ラヘル周辺', patterns: ['^ra_fild', '^ra_san', '^ra_in', '^ra_temple'] },
      { id: 'veins', name: 'ベインス周辺', patterns: ['^ve_fild', '^ve_in'] },
    ],
  },
  {
    name: 'その他の地域',
    groups: [
      { id: 'amatsu', name: 'アマツ', patterns: ['^ama_'] },
      { id: 'kunlun', name: 'コンロン', patterns: ['^gon_'] },
      { id: 'louyang', name: 'ルティエ・龍之城', patterns: ['^lou_'] },
      { id: 'ayothaya', name: 'アユタヤ', patterns: ['^ayo_'] },
      { id: 'moscovia', name: 'モスコビア', patterns: ['^mosc_'] },
      { id: 'eclage', name: 'エクラージュ', patterns: ['^ecl_'] },
      { id: 'malangdo', name: 'マラン島', patterns: ['^mal_'] },
      { id: 'brasilis', name: 'ブラジリス', patterns: ['^bra_'] },
      { id: 'dewata', name: 'デワタ', patterns: ['^dew_'] },
      { id: 'scaraba', name: 'スカラバホール', patterns: ['^dic_'] },
      { id: 'bifrost', name: 'ビフロスト', patterns: ['^bif_'] },
      { id: 'turtle', name: 'タートルアイランド', patterns: ['^tur_'] },
      { id: 'nydhogg', name: 'ニーズヘッグの巣', patterns: ['^nyd_'] },
    ],
  },
  {
    name: '4次職エリア',
    groups: [
      { id: 'illjor', name: 'イスガルドの聖域', patterns: ['^jor_'] },
      { id: 'illusion', name: 'イリュージョン', patterns: ['^ill_'] },
      { id: 'ep17', name: 'エピソード17', patterns: ['^ep17'] },
      { id: 'ep18', name: 'エピソード18', patterns: ['^ep18'] },
      { id: 'ba_', name: 'バルムント邸', patterns: ['^ba_'] },
    ],
  },
  {
    name: 'インスタンスダンジョン',
    groups: [
      { id: 'endless', name: 'エンドレスタワー', patterns: ['^\\d+@tower'] },
      { id: 'infinity', name: '無限の空間', patterns: ['^\\d+@infi'] },
      { id: 'labyrinth', name: '各種迷宮', patterns: ['^\\d+@la', '^\\d+@lb', '^\\d+@lc'] },
      { id: 'other_inst', name: 'その他インスタンス', patterns: ['^\\d+@'] },
    ],
  },
]

/** mapFileがどのエリアに属するか判定 */
export function getAreaForMap(mapFile: string): { category: string; group: AreaGroup } | null {
  for (const cat of areaCategories) {
    for (const group of cat.groups) {
      for (const pattern of group.patterns) {
        if (new RegExp(pattern).test(mapFile)) {
          return { category: cat.name, group }
        }
      }
    }
  }
  return null
}
