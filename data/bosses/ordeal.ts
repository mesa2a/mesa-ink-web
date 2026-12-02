import type { BossSection } from './types'

/** 試練の迷宮 ボスデータ */
export const ordealSections: BossSection[] = [
  {
    heading: '5の倍数階層（5・15・25・35・45F）',
    bosses: [
      {
        floor: '5F等',
        name: '迷宮のバフォメット',
        attr: '闇3 / 悪魔 / 大',
        attrClass: '闇',
        resistTags: [
          { text: '風耐性' },
          { text: '念服' },
        ],
        features: [
          '服破壊、ラッシュアタック、ヘルジャッジメント(HJ)、LoV、アースクエイク(EQ)などを使用。',
          '取り巻きのバフォJr.は<strong>ディスペル</strong>や<strong>幻覚</strong>を使ってくるため注意が必要。',
        ],
        strategies: [
          'HJ対策はセイフティウォールで対応',
        ],
      },
    ],
  },
  {
    heading: '中層ボス（10F〜50F）',
    bosses: [
      {
        floor: '10F',
        name: 'イフリート',
        attr: '火3 / 無形 / 大',
        attrClass: '火',
        resistTags: [
          { text: '火耐性' },
          { text: '念服' },
          { text: 'KB耐性' },
        ],
        features: [
          'ドラゴンフィアー、火ブレス、パルスストライク、EQなどを使用。',
          'HP減少時には画面全体に<strong>メテオストーム(MS)</strong>を降らせる。',
        ],
        strategies: [
          '隣接すると<strong>フルストリップ</strong>を使用 → フルコートがない場合、前衛は<strong>3セル空けて</strong>抱える',
        ],
      },
      {
        floor: '20F',
        name: '迷宮のジェジェリン',
        attr: '水2 / 魚貝 / 中',
        attrClass: '水',
        resistTags: [
          { text: '水耐性' },
        ],
        features: [
          '即死級の<strong>ウォーターボール(WB)</strong>を使用。取り巻きは闇属性のJTを使用。',
        ],
        strategies: [
          'HP減少時に長い詠唱が始まり、<strong>自爆</strong>する',
        ],
      },
      {
        floor: '30F',
        name: 'タートルジェネラル',
        attr: '地2 / 動物 / 大',
        attrClass: '地',
        resistTags: [
          { text: '水耐性' },
          { text: '闇服' },
        ],
        features: [
          '<strong>武器破壊</strong>、WB、ソニックブローを使用。',
        ],
        strategies: [
          '20F同様にWBが痛いため、<strong>水耐性100%近く</strong>が必須',
          '壁役：<strong>水肩＋闇服</strong>で対策',
        ],
      },
      {
        floor: '40F',
        name: 'オシリス',
        attr: '不死1 / 不死 / 中',
        attrClass: '不死',
        resistTags: [
          { text: '闇服' },
          { text: 'KB耐性' },
        ],
        features: [
          '<strong>パルスストライク</strong>が脅威。HP減少時には連打してくる。',
        ],
        strategies: [
          '壁役：<strong>ノックバック耐性＋闇服</strong>が必須',
          '後衛：パルスストライクに巻き込まれないよう、ボスに近づかない位置取りを徹底',
        ],
      },
      {
        floor: '50F',
        name: '女王スカラバ',
        attr: '風1 / 昆虫 / 中',
        attrClass: '風',
        resistTags: [
          { text: '距離注意' },
        ],
        features: [
          '高いHPを持ち、強烈な<strong>ブランディッシュスピア(BDS)</strong>を使用。',
        ],
        strategies: [
          '後衛：BDSの範囲に入らないよう注意',
          '火力役は<strong>ヘルインフェルノに特化した装備</strong>などで素早く削るのが有効',
        ],
      },
    ],
  },
  {
    heading: '高層ボス（55F〜100F）',
    bosses: [
      {
        floor: '55F',
        name: '暗黒のシーラカンス',
        attr: '闇2 / 魚貝 / 大',
        attrClass: '闇',
        resistTags: [
          { text: '水耐性' },
        ],
        features: [
          '強力な<strong>水ブレス</strong>を放つ。',
        ],
        strategies: [
          '壁役は後衛にブレスが当たらないように<strong>向き</strong>に注意',
        ],
      },
      {
        floor: '60F',
        name: 'セリア=アルデ',
        attr: '無1 / 人間 / 中',
        attrClass: '無',
        resistTags: [
          { text: '念服' },
        ],
        features: [
          '<strong>ディスペル</strong>、<strong>属性変化</strong>、<strong>LP</strong>を使用。取り巻きが<strong>阿修羅覇王拳</strong>や<strong>フルストリップ</strong>を撃ってくる。',
        ],
        strategies: [
          '壁役：<strong>ゴス服（念服）＋アリス盾＋レイド肩</strong>等で耐える',
          '<strong>金剛の高速詠唱</strong>や<strong>フルコート</strong>が必須級',
        ],
      },
      {
        floor: '65F',
        name: 'ウィッシュメイデン',
        attr: '風2 / 悪魔 / 中',
        attrClass: '風',
        resistTags: [
          { text: '風耐性' },
        ],
        features: [
          'ディスペルやLoVを使用。',
          'HPが一定を下回ると、<strong>3HIT×3回</strong>などの一瞬で削られる強烈な連撃が来る。',
        ],
        strategies: [
          '壁役：<strong>風服＋レイド肩</strong>等で耐え、足元に<strong>SW</strong>を置いてもらうと安全',
          '後衛：<strong>風耐性75%以上</strong>を確保',
        ],
      },
      {
        floor: '70F',
        name: 'データルザウルス',
        attr: '火2 / 竜族 / 大',
        attrClass: '火',
        resistTags: [
          { text: '火耐性' },
          { text: '闇服' },
        ],
        features: [
          '<strong>MS</strong>や<strong>闇ブレス</strong>を使用。',
        ],
        strategies: [
          '壁役：<strong>火肩＋闇服</strong>',
          '後衛：<strong>火耐性100%</strong>にし、可能なら後衛に<strong>LP</strong>を設置すると安定',
        ],
      },
      {
        floor: '75F',
        name: 'タオグンカ',
        attr: '地2 / 悪魔 / 大',
        attrClass: '地',
        resistTags: [
          { text: '風耐性' },
          { text: 'SP回復手段' },
        ],
        features: [
          '<strong>SPブレイク</strong>を使用。さらに、同時に出現する<strong>「魔法の茨」</strong>からの魔法攻撃も厄介。',
        ],
        strategies: [
          '壁役：<strong>風肩＋火服</strong>（または火肩＋風服）などで対策',
          '後衛：<strong>風耐性75%以上＋SP回復手段</strong>を用意',
        ],
      },
      {
        floor: '80F',
        name: 'マヤー',
        attr: '地4 / 昆虫 / 大',
        attrClass: '地',
        resistTags: [
          { text: '地耐性' },
          { text: '風服' },
          { text: 'KB耐性' },
        ],
        features: [
          'BDSや<strong>ヘヴンズドライブ</strong>を使用。',
          '取り巻きのスカラバガーデン系が<strong>アーススパイク</strong>や<strong>TS</strong>、<strong>ディスペル</strong>を使ってくる。',
        ],
        strategies: [
          '壁役：<strong>地耐性100%＋風服＋ノックバック耐性</strong>が求められる（フルコート要）',
        ],
      },
      {
        floor: '85F',
        name: 'エドガ',
        attr: '火2 / 動物 / 大',
        attrClass: '火',
        resistTags: [
          { text: '火服', critical: true },
        ],
        features: [
          'ファイアーボールに加え、<strong>デモンストレーション（火柱）</strong>を使用。',
        ],
        strategies: [
          'デモンストレーションは火耐性では軽減できず、<strong>火服でのみ軽減可能</strong>',
          '<strong>火服の装備が絶対条件</strong>',
        ],
      },
      {
        floor: '90F',
        name: 'レディータニー',
        attr: '風3 / 植物 / 中',
        attrClass: '風',
        resistTags: [
          { text: '風服' },
        ],
        features: [
          '<strong>ディフェンダー</strong>を使用し、<strong>ステムワーム</strong>を伴って出現。',
        ],
        strategies: [
          '壁役：<strong>風服＋レイド肩</strong>等で耐える',
          'ボス足元に<strong>LP</strong>を置くか、後衛に<strong>ニューマ</strong>を張って防衛するのが有効',
        ],
      },
      {
        floor: '95F',
        name: 'グルームアンダーナイト',
        attr: '火4 / 無形 / 大',
        attrClass: '火',
        resistTags: [
          { text: '火耐性' },
        ],
        features: [
          'エドガ同様の<strong>デモンストレーション（火柱）</strong>を使用し、さらに<strong>念属性攻撃</strong>もしてくる。',
        ],
        strategies: [
          '壁役：<strong>火耐性100%</strong>を取りつつ、念属性攻撃対策であえて<strong>「服無し」</strong>にするテクニックが有効',
        ],
      },
      {
        floor: '100F',
        name: 'アメンホテプ',
        attr: '不死2 / 不死 / 大',
        attrClass: '不死',
        resistTags: [
          { text: '火耐性' },
          { text: '闇服/毒服' },
        ],
        features: [
          'MSに加え、取り巻きが<strong>闇＆毒ブレス</strong>、<strong>毒沼</strong>を使用。',
        ],
        strategies: [
          '全体的に<strong>火耐性95%以上</strong>を確保',
          '壁・後衛ともに<strong>闇服や毒服</strong>で対策',
        ],
      },
    ],
  },
  {
    heading: '最上階ボス（102F）',
    bosses: [
      {
        floor: '102F',
        name: '魔術師ルキフル',
        attr: '闇4 / 悪魔 / 大',
        attrClass: '闇',
        route: { label: '表', class: 'route-omote' },
        resistTags: [
          { text: '水耐性100%' },
          { text: 'LP必須' },
        ],
        features: [
          '高STRによる通常攻撃が非常に痛い。',
          '<strong>ジャックフロスト(JF)</strong>、<strong>サイキックウェーブ(PW)</strong>、<strong>毒沼</strong>、<strong>ディスペル</strong>、<strong>コーマ</strong>と凶悪なスキルが揃っている。',
        ],
        strategies: [
          '<strong>高FLEE</strong>や<strong>完全回避</strong>が有効',
          '専用のルキフル対策装備や壁役への<strong>LP</strong>が必須',
          '後衛：<strong>水耐性100%</strong>推奨',
        ],
      },
      {
        floor: '102F',
        name: '神罰のオディール',
        attr: '聖4 / 天使 / 大',
        attrClass: '聖',
        route: { label: '裏', class: 'route-ura' },
        resistTags: [
          { text: '属性耐性確保' },
        ],
        features: [
          '<strong>1秒以上隣接</strong>すると、サイキックウェーブやジャックフロストを使用される。',
        ],
        strategies: [
          '<strong>属性耐性</strong>をしっかり取る',
          '逃げ撃ちできる職であれば<strong>距離を取りながら</strong>戦う工夫が必要',
        ],
      },
    ],
  },
]
