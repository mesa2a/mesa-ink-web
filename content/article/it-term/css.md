---
title: "「CSS」って何の役割？　Webページの見た目を整える化粧道具"
description: CSSはWebページの見た目を整える言語。HTMLとの違い、色やフォントや配置を指定する仕組み、レスポンシブデザイン、HTML/JavaScriptとの三位一体の関係を初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - ソフトウェア
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/e_hue:160/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
Webサイトの作り方を調べてたら「HTMLとCSS」って必ずセットで出てくるの。HTMLが文章の骨組み、ってのは分かったんだけど、CSSが何をしてるのかピンと来ない。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
HTMLが骨組みなら、CSSは見た目を整える化粧道具じゃ。今日はCSSが何をしてくれるか、順に見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
化粧道具って、色とか書体とか？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それも含めて、配置・大きさ・動き・反応まで全部じゃ。Webページの見え方は、ほぼCSSが決めておる。
::

## CSSは見た目を整える専用の言語

CSS（Cascading Style Sheets）は、Webページの見た目を指定するための言語です。HTMLが**何が書いてあるか**を決めるのに対し、CSSは**それをどう見せるか**を決めます。

### HTMLとCSSの役割分担

- **HTML** 見出し、段落、画像、リンクなど、ページの中身と構造を書く
- **CSS** 色、文字サイズ、配置、余白、影、アニメーションなど見た目を指定

家にたとえると、HTMLが家の間取りや柱、CSSが壁紙や家具の配置にあたります。骨組みと飾り付けが別の言語に分かれているのが、Web制作の特徴です。

### なぜ分けるのか

- 同じHTMLでも、CSSを差し替えるだけでデザインを刷新できる
- 大量のページに同じスタイルを一度に適用できる
- 中身と見た目を分離すると、保守がぐっと楽になる
- 視覚障害のあるユーザー向けの読み上げにも対応しやすい

**中身と見た目を分ける**というシンプルな原則が、Web制作の生産性を大きく上げました。

::character-dialog{character="yui2" emotion="surprised" position="left"}
HTMLが骨組み、CSSが化粧、っていう関係が腑に落ちた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。中身と見た目を分けて持つのが、世界中のWebの土台になっておる。
::

## CSSの基本の書き方

CSSは、どこをどうしたいかをセットで書くシンプルな構造です。

```css
h1 {
  color: blue;
  font-size: 32px;
}
```

これだけで「全部のh1見出しを青色、文字サイズ32pxに」という意味になります。

- **セレクタ** どこに適用するか（ここでは `h1`）
- **プロパティ** 何を変えるか（`color`、`font-size`）
- **値** どう変えるか（`blue`、`32px`）

セレクタにはタグ名、クラス名、IDなど、いろんな指定方法があります。

```css
.card { padding: 16px; }    /* class="card" な要素に */
#header { background: #fff; } /* id="header" な要素に */
```

## どんなことが指定できるのか

CSSで指定できる項目はとても多く、見た目に関するほぼすべてをカバーします。

- 色（文字色・背景色・境界線色）
- フォント（書体・サイズ・太さ・行間）
- 配置（中央寄せ・横並び・縦並び・グリッド配置）
- 余白（要素の内側と外側）
- 大きさ（幅・高さ・最大値・最小値）
- 影、グラデーション、半透明
- 角丸、罫線、装飾
- アニメーション、ホバー時の変化
- 画面サイズに合わせた切り替え

「文字を真ん中に置きたい」「マウスを乗せたら色を変えたい」といった日常の調整から、複雑なアニメーションまで、CSSの守備範囲です。

## レスポンシブデザインの主役

スマホ・タブレット・PCで同じサイトを違う見せ方にする**レスポンシブデザイン**も、CSSが担います。

```css
/* PC */
.container { width: 1200px; }

/* 画面が768px以下のとき（タブレット） */
@media (max-width: 768px) {
  .container { width: 100%; }
}
```

**メディアクエリ**と呼ばれる仕組みを使えば、画面サイズに応じてレイアウトを切り替えられます。スマホで開くと縦並び、PCで開くと横並び、という現代のWebサイトの当たり前は、CSSのこの機能で成立しています。

## CSSの位置付けと書き方の選択肢

CSSは、HTMLとは別ファイルにするのが基本です。

```html
<link rel="stylesheet" href="style.css">
```

複数のページから同じCSSを参照すれば、ひとつのCSSを書き換えるだけで全ページの見た目が一度に変わります。これがCSSの**Cascading（流れる）**たる所以です。

### HTMLに直接書く方法もある

```html
<p style="color: red;">この文字は赤</p>
```

直接書くと小回りは利きますが、保守性が落ちるので、よほど特別な場面以外では使わないのが流儀です。

## HTML / CSS / JavaScript の三位一体

<!-- 図提案: 家の建築メタファーで3言語の役割分担 | 種別: 構造図 | キャラ: なし | 内容: 1軒の家を3層で重ねて描く。①骨組み（柱と梁、間取り線のみのスケルトン）に「HTML＝構造」、②壁紙・家具・色を着けた状態に「CSS＝見た目」、③人が出入りしドアが開閉しライトが点く動的な状態に「JavaScript＝動き」。それぞれを同じ家の3レイヤーとして重ねることで、3つが揃って初めて住める家（Webページ）が成立する関係性が一目で分かる -->

Webページの作りは、3つの言語の組み合わせでできています。

- **HTML** 中身と構造
- **CSS** 見た目
- **JavaScript** 動きと相互作用

「文章を書く」「飾り付ける」「動かす」の役割分担。この3つを揃えれば、ほぼあらゆるWebページが作れます。

::character-dialog{character="yui2" emotion="normal" position="left"}
3つそれぞれに役割があるんだ。私、メモやノートでも、書く・装飾する・行動する、で分けて考える癖あるから、ちょっと近い感覚かも。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい喩えじゃ。同じものを「中身」「見せ方」「振る舞い」に分けて考える、それが大きなプロダクトを長く育てるコツじゃ。
::

## CSSの進化

CSSは数十年の歴史の中で、できることがどんどん増えてきました。

- **Flexbox** 要素を柔軟に並べる仕組み、横並び中央寄せが格段に楽に
- **Grid** 表のような細かい配置をCSSだけで実現
- **カスタムプロパティ（変数）** 色やサイズを変数として管理
- **アニメーション** JavaScriptなしで動きを表現
- **ダークモード対応** システム設定に追随する切り替え

昔はJavaScriptや画像で力技をしていたことが、CSSだけで素直に書けるようになっています。

## CSSフレームワークという選択肢

「ゼロから書くと大変」という人のために、よく使うスタイルをまとめたCSSフレームワークがあります。

- **Tailwind CSS** 細かいクラスを組み合わせて使う、近年の人気
- **Bootstrap** 定番、ボタンやフォームなど部品が揃っている
- **Bulma** シンプルで読みやすい

クラス名を当てるだけでそれっぽい見た目が手に入るので、個人開発からプロトタイピングまで使い勝手がよく、人気を伸ばしています。

## 学ぶ順番の目安

これからWeb制作を学ぶ人の道のりは、ざっくりこんな順番が定番です。

1. HTML（中身を書く）
2. CSS（見た目を整える）
3. JavaScript（動きを足す）
4. レスポンシブデザイン
5. フレームワーク（Vue.js、React、Tailwindなど）

最初の3つを一通り触ると、自分でシンプルなWebサイトを作って公開できるようになります。

## まとめ

- CSSはWebページの見た目を整える専用の言語
- HTMLが中身、CSSが化粧、JavaScriptが動き
- 色・配置・余白・アニメーションなど見た目のほぼすべてを担当
- メディアクエリでスマホ・タブレット・PCの見え方を切り替え
- 別ファイルにすると複数ページの見た目を一括管理できる
- Tailwind CSSなどのフレームワークで学習や開発を加速できる

::character-dialog{character="yui2" emotion="happy" position="left"}
CSSの役割、ちゃんと輪郭が掴めた。最初に手を出すなら、HTMLとCSSが入り口なんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい入口じゃ。中身と化粧の2つを覚えれば、自分の場所をネットに持てる。短くまとめれば、Web制作の楽しさの半分は、ここに詰まっておる。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
ためしに、自分のメモページにCSSで色つけてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それでよい。1行書いて、画面が変わる、その小さな手応えが学びを進めてくれる。
::
