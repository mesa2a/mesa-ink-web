import type { BossSection } from './types'

/** 幻影の迷宮 ボスデータ */
export const phantomSections: BossSection[] = [
  {
    heading: '序盤〜中層（10F〜50F）',
    bosses: [
      {
        floor: '10F',
        name: '迷宮のバフォメット',
        attr: '闇3 / 悪魔 / 大',
        attrClass: '闇',
        resistTags: [{ text: '念鎧' }],
        strategies: [
          '<strong>念鎧</strong>を装備し、弱点の<strong>聖属性付与</strong>で攻撃',
        ],
      },
      {
        floor: '20F',
        name: '混沌のゴーストリング',
        attr: '念2 / 悪魔 / 中',
        attrClass: '念',
        resistTags: [{ text: '念耐性95%' }],
        strategies: [
          '念属性攻撃が痛いため<strong>念耐性95%</strong>を確保',
          '本体が念属性なので<strong>念属性武器</strong>で攻撃',
        ],
      },
      {
        floor: '30F',
        name: '不吉なタートルG',
        attr: '地2 / 動物 / 大',
        attrClass: '地',
        strategies: [
          '地属性のため、<strong>火属性付与</strong>で弱点を突いて一気に削る',
        ],
      },
      {
        floor: '40F',
        name: 'オークヒーロー',
        attr: '地2 / 人間 / 大',
        attrClass: '地',
        strategies: [
          '地属性のため、<strong>火属性付与</strong>で弱点を突いて一気に削る',
        ],
      },
      {
        floor: '50F',
        name: '怨霊武士',
        attr: '闇3 / 人間 / 大',
        attrClass: '闇',
        features: [
          'このボスが出現した時点で<strong>以降は幻影ルート固定</strong>。',
        ],
        strategies: [
          '<strong>聖属性付与</strong>で攻撃',
          '生体獄エンチャントの肩を装備している場合は、<strong>ビターチョコ</strong>などの強力な回復剤を用意',
        ],
      },
    ],
  },
  {
    heading: '高層（55F〜90F）',
    bosses: [
      {
        floor: '55F',
        name: '暴虐のシーラカンス',
        attr: '水2 / 魚貝 / 大',
        attrClass: '水',
        resistTags: [
          { text: '水耐性' },
          { text: '風耐性' },
        ],
        strategies: [
          '<strong>風属性付与</strong>で攻撃',
          '被ダメ対策として<strong>水・風レジストポーション</strong>を使用',
        ],
      },
      {
        floor: '60F',
        name: 'マーガレッタ=ソリン',
        attr: '聖4 / 人間 / 中',
        attrClass: '聖',
        resistTags: [
          { text: '聖耐性95%+' },
          { text: '念耐性95%+' },
        ],
        features: [
          '聖属性・念属性の攻撃が強烈。',
        ],
        strategies: [
          '<strong>聖属性・念属性耐性を95%以上</strong>確保',
          '<strong>闇属性付与</strong>で攻撃',
        ],
      },
      {
        floor: '65F',
        name: '真理の魔法使い',
        attr: '闇1 / 不死 / 中',
        attrClass: '闇',
        resistTags: [{ text: 'レジポ4種' }],
        features: [
          '多彩な魔法を撃ってくる。',
        ],
        strategies: [
          '<strong>レジストポーション4種</strong>を使用',
          '<strong>聖属性付与</strong>で攻撃',
        ],
      },
      {
        floor: '70F',
        name: 'ストームナイト',
        attr: '風4 / 無形 / 大',
        attrClass: '風',
        strategies: [
          '<strong>地属性付与</strong>で攻撃して素早く倒す',
        ],
      },
      {
        floor: '75F',
        name: '輝くベアドール',
        attr: '聖4 / 無形 / 大',
        attrClass: '聖',
        resistTags: [{ text: '無属性耐性' }],
        features: [
          '聖属性Lv4。苛烈な攻撃を耐えるため高い耐性が必要。',
        ],
        strategies: [
          '<strong>闇属性付与</strong>で攻撃（最も効果的）',
          '<strong>獄肩（生体獄エンチャント肩）</strong>＋<strong>ビターチョコ・雑煮</strong>等の強力な回復剤で耐久',
          '有用装備：<strong>老黄忠カード</strong>、<strong>アールマティカード</strong>、武器は<strong>欺瞞の浄化斧</strong>',
          'メカニック系なら<strong>ABR（魔導ギア）</strong>を囮・火力補助として殴らせる戦法も有効',
        ],
      },
      {
        floor: '80F',
        name: '無口なマヤー',
        attr: '無4 / 昆虫 / 大',
        attrClass: '無',
        resistTags: [
          { text: '念鎧必須', critical: true },
          { text: '無属性耐性' },
        ],
        features: [
          '<strong>HP約8億500万</strong>。無属性Lv4で弱点を突きにくい。阿修羅覇王拳やADS（アシッドデモンストレーション）などの強力なスキル攻撃。',
        ],
        strategies: [
          '最重要：<strong>絶対に「念鎧」を装備する</strong> → 阿修羅覇王拳・ADSなどの属性有り無属性攻撃スキルを劇的に軽減',
          '<strong>火属性付与</strong>などで攻撃（欺瞞の浄化斧が有効）',
          '<strong>獄肩＋アールマティカード</strong>で耐性を底上げし、<strong>ビターチョコ</strong>等を連打してHP維持の耐久戦',
        ],
      },
      {
        floor: '85F',
        name: 'ファラオ',
        attr: '闇3 / 人間 / 大',
        attrClass: '闇',
        resistTags: [{ text: '毒鎧/闇鎧' }],
        strategies: [
          '状態異常や属性攻撃対策に<strong>毒鎧（または闇鎧）</strong>を装備',
          '<strong>聖属性付与</strong>で攻撃',
        ],
      },
      {
        floor: '90F',
        name: 'レヤック',
        attr: '闇2 / 悪魔 / 大',
        attrClass: '闇',
        resistTags: [{ text: '念鎧' }],
        strategies: [
          '強力な攻撃を防ぐため<strong>念鎧</strong>を装備',
          '<strong>聖属性付与</strong>で削る',
        ],
      },
    ],
  },
  {
    heading: '最上階層（95F〜102F）',
    bosses: [
      {
        floor: '95F',
        name: '覚醒クトルラナックス',
        attr: '水4 / 動物 / 大',
        attrClass: '水',
        resistTags: [{ text: '水耐性' }],
        features: [
          '<strong>ディスペル</strong>を使用してくるため、バフが剥がされた時の対策が必須。',
        ],
        strategies: [
          '<strong>水レジストポーション</strong>等で水耐性を確保',
          '<strong>イグドラシルの実</strong>などの回復剤を惜しまず使用',
        ],
      },
      {
        floor: '100F',
        name: '深海のクラーケン',
        attr: '水2 / 魚貝 / 大',
        attrClass: '水',
        resistTags: [{ text: '毒鎧→念鎧' }],
        strategies: [
          '初手は<strong>毒鎧</strong>を装備して被弾を防ぎ、その後<strong>念鎧</strong>に持ち替える戦法が有効',
          '攻撃は<strong>風属性付与</strong>で行う',
        ],
      },
      {
        floor: '102F',
        name: '深海の魔女',
        attr: '水4 / 人間 / 中',
        attrClass: '水',
        isFinal: true,
        resistTags: [
          { text: '人間耐性' },
          { text: '水・火・念耐性' },
        ],
        features: [
          '幻影ルートのラスボス。<strong>Str 390,000</strong>という桁違いの物理攻撃力を持つ。',
        ],
        strategies: [
          '<strong>風属性付与</strong>で弱点を突いて攻撃',
          '<strong>人間耐性、水・火・念耐性</strong>をしっかりと確保',
          'ガチガチの防具構成が求められる',
        ],
      },
    ],
  },
  {
    heading: '表ルート 要注意ボス',
    bosses: [
      {
        floor: '65F',
        name: 'ウィッシュメイデン',
        features: [
          '試練の時以上に攻撃が痛い。HPが一定を下回った際に来る<strong>「3HIT×3回」の連撃</strong>が一瞬でHPを削り取る。連撃が来る前に倒すのが難しい。',
        ],
        strategies: [
          '<strong>素VITや装備DEF</strong>（防御装置等でResも上げる）を高める',
          '<strong>無属性耐性</strong>を積む（盾を<strong>天使盾</strong>にするなど）→ ワンパンを防ぐ',
          '<strong>イグドラシルの実</strong>で耐える耐久戦法が必要',
        ],
      },
      {
        floor: '80F',
        name: 'マヤー',
        features: [
          'ヒット間隔は長いが、属性耐性0%で受けると<strong>100k近いダメージ</strong>になるヘヴンズドライブがとんでもなく痛い。',
        ],
        strategies: [
          'デビルリングカード挿し肩を外したくない場合は、<strong>「シェイプシフト」</strong>等で<strong>鎧を地属性</strong>にする',
          'または<strong>地耐性肩</strong>や<strong>GoS（ガーディアンオブソウル）</strong>を装備して地属性魔法を無効化・軽減',
        ],
      },
      {
        floor: '85F / 95F',
        name: 'エドガ / グルームアンダーナイト',
        features: [
          'どちらも<strong>デモンストレーション（火柱）</strong>の威力が非常に恐ろしい。<strong>17k〜20kダメージ</strong>。',
        ],
        strategies: [
          '火柱は火耐性では軽減できず<strong>火鎧でのみ軽減可能</strong>',
          '必ず<strong>火鎧</strong>を装備して挑む',
        ],
      },
      {
        floor: '100F',
        name: 'アメンホテプ',
        features: [
          'メテオストームの威力が上がっている。',
        ],
        strategies: [
          '<strong>火耐性を95%</strong>にして回復剤をケチらずに叩く',
        ],
      },
    ],
  },
]
