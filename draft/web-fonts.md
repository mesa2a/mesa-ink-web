---
title: "「Webフォント」って何？　サイトごとに文字が違う理由"
description: Webフォントはネット経由で配信されるフォント。なぜサイトによって文字が違うか、Google Fontsの登場、日本語フォントが重い理由、表示速度との両立を初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - Webサービス
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
いろんなWebサイトを見てると、文字のデザインが違うんだよね。同じPCで見てるのに、なんで？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
「Webフォント」のおかげじゃ。今日はその仕組みを見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
フォントって、PCに入ってるのを使うんじゃないの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
昔はそうじゃった。今は違う。読み終わるころに仕組みが分かるはずじゃ。
::

## Webフォントは「ネット経由で配信されるフォント」

Webフォントは、Webサイトがインターネット越しにフォントファイルを配信して、ブラウザに表示させる仕組みです。

### 流れ

1. ユーザーがWebサイトを訪問
2. HTML/CSSで「このフォントを使う」と指定
3. サーバーからフォントファイルがダウンロード
4. ブラウザがそのフォントで文字を表示

「PCにフォントが入ってなくても、サイトが提供してくれる」のがWebフォント。

### 主な配信サービス

- **Google Fonts** 無料、世界最大
- **Adobe Fonts** 高品質、Creative Cloud契約者
- **TypeSquare** モリサワ、日本語に強い
- **FONTPLUS** 日本のフォント会社連合
- **自社配信** 大企業や独自フォント

### サイトごとに文字が違う理由

- Webフォントで配信されているから
- 同じPCで見ても、サイトが指定したフォントで表示
- デザイン・ブランドの差別化
- 読みやすさへの配慮

::character-dialog{character="yui2" emotion="surprised" position="left"}
サイトからフォントが降ってくるんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。Webサイトがフォントを配信する時代じゃ。デザインの自由が大きく広がった。
::

## Webフォント以前の世界

2009年頃まで、Webデザインはフォントの制約が厳しい時代でした。

### 限られたフォントしか使えない

- WindowsとMacで入っているフォントが違う
- 「両方で共通のフォント」しか安心して使えない
- 結果、メイリオやヒラギノなど数種類しか選択肢がない

### 「画像で文字」が横行

- おしゃれな文字はPhotoshopで画像化
- タイトル、ロゴはすべて画像
- 検索エンジンが読めない
- 編集が大変

### デザインがどれも似たり寄ったり

- フォントの選択肢が少ない
- 個性が出にくい
- Webデザイン業界の悩み

### 2009年、Webフォント普及

- CSS3で@font-faceが標準化
- どんなフォントもネット経由で配信可能に
- Web デザインの革命

## Google Fontsが業界を変えた

2010年、GoogleがGoogle Fontsを公開。これが業界を一変させました。

### Google Fontsの特徴

- 完全無料
- 1500種類以上のフォント
- 1行のHTMLで導入可能
- 商用利用OK
- 個人サイトでも使える

### 使い方の例

```html
<link href="https://fonts.googleapis.com/css?family=Roboto" rel="stylesheet">
```

これだけで「Roboto」フォントが使える。あとはCSSで指定するだけ。

### 普及度

- 何百万ものサイトで採用
- 「Webデザインの民主化」を実現
- 初心者でもプロ品質のフォントが使える

### 日本語ならNoto Sans JP

- Googleが日本語Webフォント「Noto Sans JP」を提供
- 美しい、読みやすい、無料
- 多くの日本のサイトで採用

::character-dialog{character="yui2" emotion="normal" position="left"}
Google Fonts、無料ですごいね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。個人でもプロ品質のフォントが使える、デザインの革命じゃ。
::

## 主要なWebフォントサービス

### Google Fonts

- 無料、1500以上のフォント
- 個人〜大企業まで
- 商用利用無料

### Adobe Fonts

- Creative Cloud契約者向け（月額有料）
- 高品質のプロフォント
- モリサワなど日本語フォントも豊富

### TypeSquare（モリサワ）

- 日本語フォントの王者
- 企業契約向け
- 美しい本格和文

### FONTPLUS

- 日本のフォント会社連合
- 多彩な和文書体
- 個別契約

### 用途別の選択

- **個人サイト** Google Fonts
- **企業サイト** Adobe Fonts、TypeSquare
- **デザイン重視** 有料サービス
- **速度重視** システムフォント

## 日本語Webフォントの課題

日本語はWebフォント化が難しい言語。

### 文字数が桁違い

- **英語** アルファベット約200文字
- **日本語** 漢字含めて数千〜数万文字
- ファイルサイズが英語の数十倍〜数百倍

### ファイルサイズが重い

- **日本語Webフォント** 数MB〜10MB
- 表示までに時間がかかる
- ページ読み込みが遅くなる

### 対策　サブセット化

- 使う文字だけを配信
- ページの内容を解析して必要文字を絞る
- 動的サブセット（FONTPLUSなど）が登場

### FOITとFOUT

- **FOIT（Flash of Invisible Text）** フォント読み込み中、文字が見えない
- **FOUT（Flash of Unstyled Text）** 先にデフォルトフォントで表示、後で切り替わる
- どちらもユーザー体験は良くない

### font-displayプロパティで制御

CSSで「読み込み中の表示の仕方」を指定できる。

- **swap** 先にデフォルト、後で切替
- **block** 最大3秒待つ
- **fallback** 100ms以内に来なければデフォルト
- **optional** 来なくてもデフォルトで続行

「英語より遥かに難しい」、これが日本語フォントの世界です。

## 表示速度との両立

Webフォントは便利ですが、表示速度に影響します。

### 影響

- フォント読み込みが遅い
- サイト全体が遅く感じる
- 結果として離脱率上昇

### 最適化の方法

- 必要なフォントだけ読む（複数読まない）
- サブセット化
- preloadで先読み
- ブラウザキャッシュを活用

### preloadで先読み

```html
<link rel="preload" as="font" href="..." crossorigin>
```

優先度を上げて、なるべく早くダウンロード開始。

### システムフォント回帰の動き

- 速度重視でWebフォントを諦めるサイトも
- OS標準フォントで快適表示
- 「凝ったデザイン vs 速度」のバランス

### Variable Font（バリアブルフォント）

- 1つのファイルで太さや幅を可変化
- 細字・中字・太字を別ファイルで持つ必要なし
- ファイルサイズ削減、新世代の技術

## ライセンスに注意

Webフォントには使用ライセンスがあります。

### 無料・有料

- **Google Fonts** ほぼ自由（オープンソース）
- **Adobe Fonts** Creative Cloud契約者のみ
- **個別購入フォント** 契約次第

### 商用利用

- 多くは商用OK
- 一部に制限あり
- 必ず使う前に確認

### 禁止事項

- フォントファイルの再配布
- 改変・加工
- 特殊な用途（ロゴ作成など）

### 確認の習慣

- 使う前にライセンス文書を読む
- 不明なら問い合わせ
- ライセンス違反はトラブルの元

## フォント指定の書き方

HTMLとCSSでフォントを指定する基本。

### CSSでの指定

```css
body {
  font-family: 'Noto Sans JP', sans-serif;
}
```

### フォールバック指定

```css
body {
  font-family: 'Helvetica Neue', Arial,
               'ヒラギノ角ゴ ProN', 'Hiragino Kaku Gothic ProN',
               sans-serif;
}
```

複数指定すると、左から順に「あれば使う、なければ次」と試す。Webフォント未対応の環境でも最低限の表示を保証できる。

### 太さ・スタイル

```css
body {
  font-weight: 700;  /* 太字 */
  font-style: italic;  /* 斜体 */
}
```

同じフォントでも、太さやスタイルを変えられる。

::character-dialog{character="yui2" emotion="surprised" position="left"}
複数のフォントを書いておけば、順に試してくれるんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。第一候補がダメなら第二候補、と柔軟に対応できる。これがWebデザインの賢さじゃ。
::

## フォントで変わるサイトの印象

### 明朝体（セリフ系）

- 格式高い、伝統的
- 文芸サイト、ニュースサイト
- 長文を読ませるサイト向け

### ゴシック体（サンセリフ系）

- モダン、シンプル
- Webサービス、UI
- 画面で読みやすい

### 手書き風

- 親しみやすい、カジュアル
- 個人ブログ、児童書系

### 装飾フォント

- 個性が強い
- タイトル・見出し向け
- 本文では読みにくい

<!-- 図提案: 4書体の見た目比較 | 種別: 比較表 | キャラ: なし | 内容: 同じ文章「めされよ！」を4つの書体（明朝/ゴシック/手書き風/装飾）で並べて見せる。各書体の名称・印象キャプション（格式・モダン・親しみ・個性）。文字の見た目自体を示す図 -->

「フォントは無言のメッセージ」、ブランドの第一印象を決めます。

## まとめ

- Webフォントはネット経由でフォントを配信する仕組み
- 2009年のCSS3標準化、2010年のGoogle Fonts登場が転換点
- 日本語は文字数が多くファイルサイズが課題
- font-displayで読み込み中の表示を制御
- 表示速度との両立にサブセット化・preloadが有効
- ライセンスは商用利用可否を必ず確認

::character-dialog{character="yui2" emotion="happy" position="left"}
サイトごとに違う文字、ちゃんと理由があったんだね。これからフォントに注目してサイト見てみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい姿勢じゃ。フォントを観察するのは、デザインを学ぶ第一歩じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
Google Fonts、もし自分のサイト作る時には使ってみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。無料でプロ品質のフォントが使える。初めての一歩にも最適じゃ。
::
