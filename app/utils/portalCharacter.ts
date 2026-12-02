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
