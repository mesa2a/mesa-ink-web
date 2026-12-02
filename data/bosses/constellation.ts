import type { BossSection } from './types'

/** 星座の塔 ボスデータ */
export const constellationSections: BossSection[] = [
  {
    heading: '道中の注意点',
    bosses: [
      {
        floor: '道中',
        name: '特殊個体・必須耐性',
        resistTags: [
          { text: '毒鎧', critical: true },
          { text: '聖耐性' },
        ],
        strategies: [
          '11〜15F：<strong>遠距離物理無効（緑バリア）</strong>の個体出現 → 近接で対処',
          '16〜20F：<strong>魔法無効（黄バリア）</strong>の個体出現 → 近接物理で対処',
          '47F以降：イスガルド系がベナムフォグ・Mレイオブジェネシス・Mサイキックウェーブ使用',
          '高層道中は<strong>毒鎧＋聖耐性</strong>が最低限のマナー',
          '71F〜74F：「静寂（Spl耐性）」は物理職にとって致命的',
        ],
      },
    ],
  },
  {
    heading: '中層ボス（30F〜50F）',
    bosses: [
      {
        floor: '30F',
        name: '黒蛇王',
        attr: '念1 / 動物 / 大',
        attrClass: '念',
        resistTags: [
          { text: '反射対策(SW/空蝉)', critical: true },
          { text: '再生の炎' },
        ],
        features: [
          'この階層から敵が<strong>マックスペイン（物理・魔法反射）</strong>を使用するようになる。セイフティウォール（SW）や空蝉、再生の炎などの対策が必須。',
        ],
        strategies: [
          'SW・空蝉・再生の炎等で反射対策',
          '地形が単純で逃げ場がないため注意',
        ],
      },
      {
        floor: '35F',
        name: 'ドッペルゲンガー',
        attr: '闇1 / 悪魔 / 中',
        attrClass: '闇',
        resistTags: [
          { text: '念服' },
          { text: '無属性耐性' },
        ],
        features: [
          '<strong>スパイラルピアース(SPP)</strong>と<strong>オールステータスダウン</strong>が脅威。雑魚がマックスペイン使用。',
        ],
        strategies: [
          '<strong>念服＋無属性耐性</strong>推奨',
          '雑魚の反射事故を防ぐため、<strong>スキッドトラップ</strong>等で隔離するか雑魚処理を優先すると安定',
        ],
      },
      {
        floor: '40F',
        name: 'イグニゼム=セニア',
        attr: '火1 / 人間 / 中',
        attrClass: '火',
        resistTags: [
          { text: '武器コート必須', critical: true },
          { text: 'SW設置' },
        ],
        features: [
          '序盤の門番。<strong>SPP</strong>と<strong>ストリップウェポン（武器脱衣）</strong>を使用。ニューマ使用で遠距離物理職には面倒。',
        ],
        strategies: [
          '<strong>武器コート必須</strong>',
          '足元にSWを置いて陣地構築',
        ],
      },
    ],
  },
  {
    heading: '高層ボス（55F〜75F）',
    bosses: [
      {
        floor: '55F',
        name: 'バフォメット',
        attr: '闇1 / 悪魔 / 大',
        attrClass: '闇',
        resistTags: [
          { text: '念服', critical: true },
          { text: '風耐性' },
          { text: 'HP45万+' },
          { text: 'EC' },
        ],
        features: [
          '強烈な<strong>アースクエイク（EQ）</strong>を使用。雑魚が<strong>ベナムフォグ</strong>や<strong>Mサイキックウェーブ</strong>を放ってくるため、道中含めて厳しい階層。',
        ],
        strategies: [
          '<strong>念服＋風耐性</strong>で耐える',
          '<strong>MaxHP 45万〜50万以上</strong>に引き上げ',
          '<strong>エナジーコート</strong>＋3%回復剤連打で耐え切る',
          'EQの詠唱バーが見えたら<strong>画面外へ逃げる</strong>戦法も有効',
        ],
      },
      {
        floor: '60F',
        name: 'ダークロード',
        attr: '不死1 / 悪魔 / 大',
        attrClass: '不死',
        resistTags: [
          { text: '念服' },
          { text: '火耐性' },
        ],
        features: [
          '<strong>メテオストーム</strong>が非常に痛い。<strong>コーマ（HPを1にする）</strong>を使用してくるため、回復を怠ると即死の危険。',
        ],
        strategies: [
          '<strong>念服＋火耐性</strong>（メテオストーム対策）',
          'コーマが来ても焦らず<strong>即座に回復</strong>',
          '<strong>雑魚処理を優先</strong>して安全を確保',
        ],
      },
      {
        floor: '65F',
        name: 'マヤー',
        attr: '地1 / 昆虫 / 大',
        attrClass: '地',
        resistTags: [
          { text: '念服' },
          { text: '無耐性/地耐性' },
        ],
        features: [
          '<strong>アシッドデモンストレーション</strong>を使用。道中と違い極悪な魔法（Mレイオブジェネシス等）は飛んでこない<strong>癒し階</strong>だが、油断は禁物。',
        ],
        strategies: [
          '<strong>念服＋無耐性（または地耐性）</strong>推奨',
          '比較的楽な階層なので態勢を立て直すチャンス',
        ],
      },
      {
        floor: '70F',
        name: 'イフリート',
        attr: '火1 / 無形 / 大',
        attrClass: '火',
        resistTags: [
          { text: '念服' },
          { text: '火耐性' },
          { text: 'EC' },
          { text: 'コート/距離' },
        ],
        features: [
          '<strong>EQ</strong>、<strong>メテオ</strong>、<strong>Mイグニッションブレイク</strong>を使用。隣接されると<strong>フルストリップ</strong>で装備を剥がされる。',
        ],
        strategies: [
          '<strong>念服＋火耐性＋エナジーコート</strong>推奨',
          '<strong>距離を空けて戦う</strong>（フルストリップ回避）、またはコート必須',
          '<strong>水属性付与</strong>での攻撃が効果的',
        ],
      },
      {
        floor: '74F',
        name: 'ランドグリス',
        attr: '聖1 / 天使 / 大',
        attrClass: '聖',
        resistTags: [
          { text: '念服(聖鎧NG)', critical: true },
          { text: '風耐性' },
          { text: 'EC' },
        ],
        features: [
          '<strong>EQ</strong>、<strong>Mレイオブジェネシス</strong>、<strong>LoV</strong>を使用する難敵。<strong>ディスペル</strong>でリフレッシュを消された隙に、雑魚の魔法陣で<strong>「静寂」</strong>を付与される極悪コンボが脅威。聖鎧だとEQですり潰される。',
        ],
        strategies: [
          '<strong>念服＋風耐性＋エナジーコート</strong>（聖鎧はNG）',
          '雑魚の<strong>隔離・迅速処理</strong>が最重要',
          '<strong>闇属性付与</strong>で攻撃',
        ],
      },
      {
        floor: '75F',
        name: '瀕死のナハトズィーガー',
        attr: '念3 / 悪魔 / 大',
        attrClass: '念',
        resistTags: [
          { text: '念服' },
          { text: '火耐性/水耐性' },
        ],
        features: [
          '<strong>キリングオーラ</strong>、<strong>ヘルジャッジメント（HJ）</strong>、<strong>メテオ</strong>、<strong>ストームガスト</strong>を使用。火力は高いが、ギミックが少なく比較的シンプルな戦闘。',
        ],
        strategies: [
          '<strong>念服＋火耐性（または水耐性）</strong>を確保',
          '比較的<strong>ゴリ押しで突破可能</strong> → 一気に削り切る',
        ],
      },
    ],
  },
  {
    heading: '最上階ボス：ベテルギウス（制限時間3分）',
    bosses: [
      {
        floor: '最上階',
        name: 'ベテルギウス',
        attr: '闇1 / 竜族 / 大',
        attrClass: '闇',
        isFinal: true,
        resistTags: [
          { text: '念鎧/聖鎧', critical: true },
          { text: '聖耐性', critical: true },
          { text: '無属性耐性95%+', critical: true },
          { text: '石化耐性', critical: true },
          { text: 'HP400k+' },
        ],
        features: [
          '制限時間<strong>3分</strong>（4回まで再挑戦可能）',
          'フロア補正(1/5)×ボス本体補正(1/10)＝ <strong>与ダメ1/50</strong>',
          '<strong>石化耐性</strong>必須',
        ],
        strategyTitle: '推奨装備',
        strategies: [
          '<strong>念鎧（または聖鎧）＋聖耐性・無属性耐性</strong>',
          '<strong>石化耐性</strong>必須',
          'ディスペル魔法陣 → <strong>テトラボルテックス</strong>等の即死級コンボ対策',
          '金盾（黄金蟲カード）なしの場合：<strong>無属性耐性95%＋ボス耐性特盛＋HP400k以上</strong>',
          '<strong>イグドラシルの実</strong>連打で耐える',
        ],
        gimmicks: [
          { label: 'HJ', desc: 'ベースにニューマ・バリア、壁役の足元にSW' },
          { label: 'ディスペル魔法陣', desc: '壁役は金剛・うずくまるを即掛け直し、火力職はバフ・属性付与をやり直す' },
          { label: '深い睡眠', desc: 'サマパケ下段装備やCDスキル等で即起こす' },
          { label: '狂乱', desc: 'インスピレーション、ディスペル、クリアランス等で解除' },
          { label: '分霊出現', desc: '四隅に分霊（聖属性攻撃・Dis）が無限湧き → 火力以外が隅に引きつける。<strong>本体が念属性に変化</strong>するため有効属性で攻撃' },
          { label: '金色の刻印', desc: 'ランダム位置に出現 → 火力役は急いで刻印の上に乗って攻撃' },
          { label: '呪縛+キリングオーラ', desc: '全体ダメージ＋呪縛 → 回復剤押しっぱなし＋<strong>エルヴィラキャンディ</strong>即叩きで解除', danger: true },
        ],
      },
    ],
  },
]
