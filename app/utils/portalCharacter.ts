import type { PortalSceneId } from './portalStage'

export type PortalCharacterId = 'mesa' | 'yui' | 'cd'
export type PortalCharacterEmotion =
  | 'normal'
  | 'happy'
  | 'excited'
  | 'surprised'
  | 'panic'
  | 'angry'
  | 'cry'
export type PortalCharacterMotion = 'idle' | 'float' | 'hop' | 'bounce' | 'shake' | 'nod'

export type PortalReactionCardId =
  | 'it-term'
  | 'name-origin'
  | 'security-incident'
  | 'motion'
  | 'tech-article'
  | 'ro-tool'
  | 'ro-tool-all'
  | 'ro-article'
  | 'about-mesa'
  | 'about-cd'

export type PortalStageReactionEvent =
  | { type: 'ripple'; side: 'tech' | 'ro' }
  | { type: 'fast-drag'; side: 'tech' | 'ro' }
  | { type: 'sound-toggle'; enabled: boolean; scene: PortalSceneId }
  | { type: 'baton-swap'; nextScene: 'tech' | 'ro' }

export interface PortalCharacterReaction {
  character: PortalCharacterId
  emotion: PortalCharacterEmotion
  motion: PortalCharacterMotion
  line: string
}

export interface PortalBanterPair {
  mesa: PortalCharacterReaction
  cd: PortalCharacterReaction
  speaker: 'mesa' | 'cd' | 'both'
}

export interface PortalBanterOptions {
  hasPublicTools?: boolean
}

export interface PortalCharacterMeta {
  id: PortalCharacterId
  name: string
  role: string
  theme: 'tech' | 'yui' | 'ro'
  isSticker: boolean
}

export const PORTAL_CHARACTER_META: Record<PortalCharacterId, PortalCharacterMeta> = {
  mesa: {
    id: 'mesa',
    name: 'メサニア',
    role: '和綴じ・IT案内役',
    theme: 'tech',
    isSticker: false,
  },
  yui: {
    id: 'yui',
    name: 'ユイ',
    role: 'IT勉強中',
    theme: 'yui',
    isSticker: false,
  },
  cd: {
    id: 'cd',
    name: 'カーディナル',
    role: '星屑魔導書・RO案内役',
    theme: 'ro',
    isSticker: true,
  },
}

const TECH_EMOTIONS = new Set<PortalCharacterEmotion>([
  'normal',
  'happy',
  'excited',
  'surprised',
  'panic',
  'angry',
  'cry',
])

const RO_EMOTIONS = new Set<PortalCharacterEmotion>(['normal', 'happy', 'angry', 'cry', 'panic'])

const CD_EMOTION_FALLBACK: Partial<Record<PortalCharacterEmotion, PortalCharacterEmotion>> = {
  excited: 'happy',
  surprised: 'panic',
}

/**
 * キャラクターIDと感情から、存在する画像アセットパスを解決する。
 */
export function resolvePortalCharacterAsset(
  character: PortalCharacterId,
  emotion: PortalCharacterEmotion
): string {
  if (character === 'cd') {
    const mapped = CD_EMOTION_FALLBACK[emotion] ?? emotion
    const safe = RO_EMOTIONS.has(mapped) ? mapped : 'normal'
    return `/chara-icon/sticker-bust-display/cd_${safe}.png`
  }

  const safe = TECH_EMOTIONS.has(emotion) ? emotion : 'normal'
  const prefix = character === 'yui' ? 'yui2' : 'mesa'
  return `/character-icons/${prefix}_${safe}.png`
}

/**
 * 各シーンのデフォルトのキャラクターリアクションを返す。
 */
export function getDefaultReaction(scene: PortalSceneId): PortalCharacterReaction {
  switch (scene) {
    case 'tech':
      return {
        character: 'mesa',
        emotion: 'excited',
        motion: 'float',
        line: 'むずかしいカタカナ語も、日常のたとえと会話でスッキリ解けるぞ。気になる頁を選んでみよ！',
      }
    case 'ro':
      return {
        character: 'cd',
        emotion: 'happy',
        motion: 'float',
        line: '…ようこそ、らぐなろく側へ。エンチャント支援やMAP検索をすぐ使えますよ。',
      }
    case 'about':
      return {
        character: 'mesa',
        emotion: 'happy',
        motion: 'nod',
        line: '和綴じのIT解説と星屑のRO攻略、ふたつの世界をひとつの書に綴じておるのじゃ。',
      }
    case 'portal':
    default:
      return {
        character: 'mesa',
        emotion: 'happy',
        motion: 'float',
        line: 'お主、よう来たのう！朱の頁も蒼の頁も、わしらに任せておけ！',
      }
  }
}

/**
 * 玄関（portal）で左右のどちらへカーソルやフォーカスが寄ったかに応じた反応を返す。
 */
export function getPointerFocusReaction(side: 'tech' | 'ro'): PortalCharacterReaction {
  if (side === 'ro') {
    return {
      character: 'cd',
      emotion: 'happy',
      motion: 'nod',
      line: '蒼の頁が気になりますか？ROの攻略メモやツールをご案内しますよ。',
    }
  }
  return {
    character: 'mesa',
    emotion: 'happy',
    motion: 'nod',
    line: '朱の頁をのぞいてみるか？やさしいIT用語と動く図鑑が待っておるぞ！',
  }
}

/**
 * ポータル内の各カードやリンクへのホバー・フォーカス時のリアクションを返す。
 */
export function getCardHoverReaction(
  cardId: PortalReactionCardId,
  meta?: { title?: string }
): PortalCharacterReaction {
  const title = meta?.title?.trim()

  switch (cardId) {
    case 'it-term':
      return {
        character: 'mesa',
        emotion: 'happy',
        motion: 'nod',
        line: 'ITことば帖じゃな！よく聞くけど意味があいまいな言葉を、身近なたとえで解きほぐすぞ。',
      }
    case 'name-origin':
      return {
        character: 'mesa',
        emotion: 'excited',
        motion: 'hop',
        line: '語源ものがたりか！名前の由来を知ると、カタカナ語もスッと頭に入るのじゃ。',
      }
    case 'security-incident':
      return {
        character: 'yui',
        emotion: 'panic',
        motion: 'shake',
        line: 'ひぇっ、本当にあったセキュリティ事件なんだよね…私もしっかり防ぐコツを覚えなきゃ！',
      }
    case 'motion':
      return {
        character: 'mesa',
        emotion: 'excited',
        motion: 'bounce',
        line: 'CSSアニメ図鑑じゃ！実際に動く見本とコードを並べてあるから、眺めるだけでも楽しいぞ！',
      }
    case 'tech-article':
      return {
        character: 'mesa',
        emotion: 'happy',
        motion: 'hop',
        line: title
          ? `「${title}」が気になるのか？さっそく頁を開いてみるのじゃ！`
          : '新着のIT記事じゃな！気になる見出しから読んでみるとよいぞ。',
      }
    case 'ro-tool':
      return {
        character: 'cd',
        emotion: 'happy',
        motion: 'hop',
        line: title
          ? `「${title}」ですね。よく使う項目をすぐ探せるように整えてありますよ。`
          : 'ROの自作ツールですね。冒険の準備にぜひ使ってみてください。',
      }
    case 'ro-tool-all':
      return {
        character: 'cd',
        emotion: 'happy',
        motion: 'nod',
        line: '公開中のツールをまとめて見られます。目的に合うものを探してみてくださいね。',
      }
    case 'ro-article':
      return {
        character: 'cd',
        emotion: 'happy',
        motion: 'nod',
        line: title
          ? `新着記事「${title}」ですね。攻略メモや制作の裏話も書いてありますよ。`
          : 'ROの最新記事ですね。ゆっくり読んでいってください。',
      }
    case 'about-mesa':
      return {
        character: 'mesa',
        emotion: 'excited',
        motion: 'bounce',
        line: 'わしとユイのIT解説の頁じゃ！いつでも開いてくれよな。',
      }
    case 'about-cd':
      return {
        character: 'cd',
        emotion: 'happy',
        motion: 'hop',
        line: 'らぐなろく側の頁ですね。こちらへどうぞ、ご案内しますよ。',
      }
  }
}

/**
 * キャラクターを直接クリック／タップした回数に応じた段階的リアクション（イースターエッグ）を返す。
 */
export function getPokeReaction(
  character: PortalCharacterId,
  pokeCount: number
): PortalCharacterReaction {
  const count = Math.max(1, Math.floor(pokeCount))

  if (character === 'cd') {
    if (count === 1) {
      return {
        character: 'cd',
        emotion: 'happy',
        motion: 'hop',
        line: 'はい、呼びましたか？ツールでも記事でも、ご案内しますよ。',
      }
    }
    if (count === 2) {
      return {
        character: 'cd',
        emotion: 'happy',
        motion: 'bounce',
        line: '…ふふ、元気ですね。星屑がきらきら跳ねていますよ。',
      }
    }
    return {
      character: 'cd',
      emotion: 'panic',
      motion: 'shake',
      line: 'ちょ、ちょっと落ち着いてください…！魔導書のページがめくれちゃいます！',
    }
  }

  if (character === 'yui') {
    if (count === 1) {
      return {
        character: 'yui',
        emotion: 'happy',
        motion: 'hop',
        line: 'えへへ、私に話しかけてくれたんだね！一緒に勉強しようかな。',
      }
    }
    if (count === 2) {
      return {
        character: 'yui',
        emotion: 'excited',
        motion: 'bounce',
        line: 'わあ、くすぐったいよ〜！でもちょっと楽しいかも！',
      }
    }
    return {
      character: 'yui',
      emotion: 'panic',
      motion: 'shake',
      line: 'あわわっ、そんなにつつかれたら頭がパンクしちゃうよ〜！',
    }
  }

  // mesa
  if (count === 1) {
    return {
      character: 'mesa',
      emotion: 'happy',
      motion: 'hop',
      line: 'おっ、わしを呼んだか？今日も元気でよいのう！',
    }
  }
  if (count === 2) {
    return {
      character: 'mesa',
      emotion: 'excited',
      motion: 'bounce',
      line: 'ふふ、くすぐったいのじゃ！お主、なかなかノリがよいな！',
    }
  }
  return {
    character: 'mesa',
    emotion: 'panic',
    motion: 'shake',
    line: 'こ、こら！そんなにつつくとわしのデータが乱れてしまうのじゃ〜！',
  }
}

/**
 * 波紋・高速ドラッグ・効果音トグル・バトン交代などのステージイベントに対するリアクションを返す。
 */
export function getStageEventReaction(event: PortalStageReactionEvent): PortalCharacterReaction {
  switch (event.type) {
    case 'ripple':
      if (event.side === 'ro') {
        return {
          character: 'cd',
          emotion: 'happy',
          motion: 'hop',
          line: '星の波紋、きれいですね。押した場所から魔力が広がるんですよ。',
        }
      }
      return {
        character: 'mesa',
        emotion: 'happy',
        motion: 'hop',
        line: 'おお、和紙に朱の波紋が広がったぞ！もう一回押してみるか？',
      }
    case 'fast-drag':
      if (event.side === 'ro') {
        return {
          character: 'cd',
          emotion: 'panic',
          motion: 'shake',
          line: 'わっ、すごい勢いで境界が動いています…！飛ばされそうですね。',
        }
      }
      return {
        character: 'mesa',
        emotion: 'surprised',
        motion: 'shake',
        line: 'おおっ！？境界をすごい勢いで引っ張っておるぞ！目が回るのじゃ！',
      }
    case 'sound-toggle': {
      const actor: PortalCharacterId = event.scene === 'ro' ? 'cd' : 'mesa'
      if (actor === 'cd') {
        return event.enabled
          ? {
              character: 'cd',
              emotion: 'happy',
              motion: 'hop',
              line: '星鈴の音がオンになりました。ページをめくると心地よく響きますよ。',
            }
          : {
              character: 'cd',
              emotion: 'normal',
              motion: 'nod',
              line: '音をオフにしました。静かにじっくり探すのもいいですね。',
            }
      }
      return event.enabled
        ? {
            character: 'mesa',
            emotion: 'excited',
            motion: 'hop',
            line: 'おお、音が聴こえるようになったぞ！紙めくりの音も楽しんでくれ！',
          }
        : {
            character: 'mesa',
            emotion: 'normal',
            motion: 'nod',
            line: '音を静かにしたのじゃな。落ち着いて読むのもよいものじゃ。',
          }
    }
    case 'baton-swap':
      if (event.nextScene === 'ro') {
        return {
          character: 'cd',
          emotion: 'happy',
          motion: 'bounce',
          line: 'バトン受け取りました！らぐなろくの頁、すぐにお見せしますね。',
        }
      }
      return {
        character: 'mesa',
        emotion: 'excited',
        motion: 'bounce',
        line: 'よし、バトン交代じゃ！IT解説の頁はわしに任せておけ！',
      }
  }
}

/**
 * 玄関で左右どちらかに注目が集まったときのライブ掛け合いペアを返す。
 */
export function getPortalFocusBanter(
  side: 'tech' | 'ro',
  options?: PortalBanterOptions
): PortalBanterPair {
  const hasPublicTools = options?.hasPublicTools ?? false

  if (side === 'tech') {
    return {
      speaker: 'mesa',
      mesa: {
        character: 'mesa',
        emotion: 'excited',
        motion: 'bounce',
        line: 'おお、IT側が気になるか！用語解説も動く図鑑もわしに任せておけ！',
      },
      cd: {
        character: 'cd',
        emotion: 'panic',
        motion: 'shake',
        line: hasPublicTools
          ? 'あっ、そっちに行っちゃうんですか…？ ROの攻略メモやツールも置いてあるのに…'
          : 'あっ、そっちに行っちゃうんですか…？ ROの攻略メモやプレイ日記も置いてあるのに…',
      },
    }
  }

  return {
    speaker: 'cd',
    cd: {
      character: 'cd',
      emotion: 'happy',
      motion: 'hop',
      line: hasPublicTools
        ? 'こちらへようこそ！ROのツールや攻略メモ、ゆっくり見ていってくださいね。'
        : 'こちらへようこそ。ROの攻略メモやプレイ日記、ゆっくり見ていってくださいね。',
    },
    mesa: {
      character: 'mesa',
      emotion: 'surprised',
      motion: 'shake',
      line: 'むむっ、お主RO側へ行くのか！？ 落ち着いたらIT側にも寄るのじゃぞ！',
    },
  }
}

/**
 * 中央スラッシュ境界のドラッグで陣地が傾いたときの「陣取り合戦」掛け合いペアを返す。
 */
export function getPortalDragBanter(side: 'tech' | 'ro'): PortalBanterPair {
  if (side === 'tech') {
    return {
      speaker: 'mesa',
      mesa: {
        character: 'mesa',
        emotion: 'excited',
        motion: 'bounce',
        line: 'おおっ、わしの和紙が広がったぞー！このままITの世界へ飛び込むか？',
      },
      cd: {
        character: 'cd',
        emotion: 'panic',
        motion: 'shake',
        line: 'わわっ、机が端っこに追いやられてます…！もう少し戻してください〜！',
      },
    }
  }

  return {
    speaker: 'cd',
    cd: {
      character: 'cd',
      emotion: 'happy',
      motion: 'bounce',
      line: 'ふふ、らぐなろくの空間が広くなりましたね。そのまま遊びに来ますか？',
    },
    mesa: {
      character: 'mesa',
      emotion: 'angry',
      motion: 'shake',
      line: 'こらっ！わしの和紙がどんどん狭くなっておるではないか！',
    },
  }
}

/**
 * 玄関で片方のキャラをつついたとき、本人反応＋反対側のツッコミをペアで返す。
 */
export function getPortalPokeBanter(
  character: 'mesa' | 'cd',
  pokeCount: number,
  options?: PortalBanterOptions
): PortalBanterPair {
  const count = Math.max(1, Math.floor(pokeCount))
  const hasPublicTools = options?.hasPublicTools ?? false

  if (character === 'mesa') {
    const mesa = getPokeReaction('mesa', count)
    const cd: PortalCharacterReaction =
      count === 1
        ? {
            character: 'cd',
            emotion: 'normal',
            motion: 'nod',
            line: 'メサニアさん、今日も元気に呼ばれていますね。',
          }
        : count === 2
          ? {
              character: 'cd',
              emotion: 'happy',
              motion: 'nod',
              line: 'ふふ、くすぐったそう…仲良さそうでいいですね。',
            }
          : {
              character: 'cd',
              emotion: 'happy',
              motion: 'hop',
              line: '…メサニアさん、慌てつつもちょっと楽しそうに見えますよ？',
            }

    return { speaker: 'mesa', mesa, cd }
  }

  const rawCd = getPokeReaction('cd', count)
  const cd: PortalCharacterReaction =
    !hasPublicTools && rawCd.line.includes('ツールでも記事でも')
      ? {
          ...rawCd,
          line: 'はい、呼びましたか？攻略メモでもプレイ日記でも、ご案内しますよ。',
        }
      : rawCd

  const mesa: PortalCharacterReaction =
    count === 1
      ? {
          character: 'mesa',
          emotion: 'happy',
          motion: 'nod',
          line: 'ほう、カーディナルも人気者じゃのう！',
        }
      : count === 2
        ? {
            character: 'mesa',
            emotion: 'excited',
            motion: 'hop',
            line: 'おっ、星屑が飛び散っておるぞ！わしにも見せてくれ！',
          }
        : {
            character: 'mesa',
            emotion: 'surprised',
            motion: 'shake',
            line: 'お主、あまりカーディナルを困らせるでないぞ！ノートが落ちるわい！',
          }

  return { speaker: 'cd', mesa, cd }
}

/**
 * 玄関でしばらく操作がないとき、迷っている訪問者の背中を押す掛け合いペアを返す。
 */
export function getPortalIdleBanter(
  step: number,
  options?: PortalBanterOptions
): PortalBanterPair {
  const hasPublicTools = options?.hasPublicTools ?? false
  const index = ((Math.floor(step) % 3) + 3) % 3

  if (index === 0) {
    return {
      speaker: 'both',
      mesa: {
        character: 'mesa',
        emotion: 'happy',
        motion: 'nod',
        line: 'お主、どっちから読むか迷っておるな？',
      },
      cd: {
        character: 'cd',
        emotion: 'happy',
        motion: 'float',
        line: 'どちらから入っても後から行き来できるので、気になった方で大丈夫ですよ。',
      },
    }
  }

  if (index === 1) {
    return {
      speaker: 'both',
      mesa: {
        character: 'mesa',
        emotion: 'excited',
        motion: 'hop',
        line: '左のボタンからすぐITブログへ飛べるぞ！まずは気になる言葉を探してみよ！',
      },
      cd: {
        character: 'cd',
        emotion: 'happy',
        motion: 'nod',
        line: hasPublicTools
          ? '右のボタンからすぐRO側へ入れます。攻略メモもツールもすぐ使えますよ。'
          : '右のボタンからすぐRO側へ入れます。攻略メモも日記ものんびり読めますよ。',
      },
    }
  }

  return {
    speaker: 'both',
    mesa: {
      character: 'mesa',
      emotion: 'happy',
      motion: 'float',
      line: '真ん中の光の境界を引っ張って遊ぶのもアリじゃぞ？',
    },
    cd: {
      character: 'cd',
      emotion: 'panic',
      motion: 'shake',
      line: 'あっ、あんまり勢いよく引っ張ると机が揺れちゃいますよ…！',
    },
  }
}

/**
 * 直通ボタンから各世界へ飛び込む瞬間の見送り・案内掛け合いペアを返す。
 */
export function getPortalEnterBanter(side: 'tech' | 'ro'): PortalBanterPair {
  if (side === 'tech') {
    return {
      speaker: 'mesa',
      mesa: {
        character: 'mesa',
        emotion: 'excited',
        motion: 'bounce',
        line: 'よし、ITの世界へ案内するぞ！ついてまいれ！',
      },
      cd: {
        character: 'cd',
        emotion: 'happy',
        motion: 'nod',
        line: 'いってらっしゃいませ。またRO側にも遊びに来てくださいね。',
      },
    }
  }

  return {
    speaker: 'cd',
    cd: {
      character: 'cd',
      emotion: 'happy',
      motion: 'bounce',
      line: 'こちらへどうぞ！らぐなろくの世界へご案内しますね。',
    },
    mesa: {
      character: 'mesa',
      emotion: 'happy',
      motion: 'hop',
      line: 'おお、楽しんできなされ！戻ってきたらIT側も待っておるぞ！',
    },
  }
}
