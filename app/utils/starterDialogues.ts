// utils/starterDialogues.ts
// トップの「まずはここから」で見せる、記事の導入会話。
// 文章は content/article/it-term/<slug>.md の冒頭からそのまま引用する。
// 記事を直したらここも直すこと（tests/components/HomeStarterDialogue.test.ts が本文と照合する）。

export interface StarterLine {
  who: 'yui2' | 'mesa'
  emotion: string
  text: string
}

export interface StarterDialogue {
  slug: string
  path: string
  title: string
  description: string
  lines: StarterLine[]
}

export const starterDialogues: StarterDialogue[] = [
  {
    slug: 'cloud',
    path: '/article/it-term/cloud',
    title: 'クラウドって何？',
    description: '「ネットに保存」の正体を知ろう',
    lines: [
      { who: 'yui2', emotion: 'normal', text: 'スマホ整理してたら「クラウドにバックアップ済み」って出てきたの。写真が雲に保存されてるって、どういうこと？' },
      { who: 'mesa', emotion: 'normal', text: 'それは身近なのに、ちゃんと説明してくれる人が少ない言葉じゃな。今日はお主の写真の話から、その中身を追っていくぞ。' },
      { who: 'yui2', emotion: 'normal', text: '前にお母さんに「クラウドってどこにあるの」って聞かれて答えられなかったんだよね。' },
    ],
  },
  {
    slug: 'password',
    path: '/article/it-term/password',
    title: 'パスワードの話',
    description: 'なぜ複雑にしないといけないの？',
    lines: [
      { who: 'yui2', emotion: 'panic', text: '昨日アプリ開いたらパスワード忘れちゃって、再設定で1時間も格闘してたの。なんでどのアプリもこんな面倒なのかな。' },
      { who: 'mesa', emotion: 'normal', text: '面倒に感じるじゃろうが、あの数文字がお主の写真も連絡先も、銀行口座まで守っておるのじゃ。' },
      { who: 'yui2', emotion: 'surprised', text: '銀行口座まで……。あれが破られたらお金まで動かされちゃうってことなのかな？' },
    ],
  },
  {
    slug: 'api',
    path: '/article/it-term/api',
    title: 'APIって何？',
    description: 'アプリの裏側で何が起きてる？',
    lines: [
      { who: 'yui2', emotion: 'normal', text: 'プログラミングの本にAPIって言葉がしょっちゅう出てくるんだけど、調べても横文字ばかりで全然頭に入ってこないんだよね。' },
      { who: 'mesa', emotion: 'normal', text: 'お主が毎日触っておるスマホの中を覗くと、正体は案外あっさり見えるぞ。' },
      { who: 'yui2', emotion: 'surprised', text: 'スマホ？　APIってプログラマーが使うものなんじゃないのかな。' },
    ],
  },
]
