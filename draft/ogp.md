---
title: "SNSにリンク貼ると画像と説明が出る、あれって何の仕組み？　OGPの正体"
blog_tags:
  - IT用語
  - 初心者向け
  - Webサービス
created_at: 2026-05-17
difficulty: beginner
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
description: OGPはSNSやLINEでURLを貼ったときにプレビュー表示される仕組み。HTMLのmetaタグでサイト側が設定、Facebookが2010年に提唱し業界標準に、Twitter Cardは独自仕様、1200×630pxが標準画像サイズ、画像ありなしで「クリック率2倍」の差、SEOとの関係、自分でブログ作る時の設定方法を、SNSで自動で画像出る仕組みが不思議だった経験と結びつけて解説する。
updated_at: ''
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
SNSやLINEでURL貼ると、画像と説明が自動で出るじゃない?　あれってどうやって表示されてるんだろう。SNSが勝手にサイト見て情報取ってきてるの?　それとも、サイト側で何か設定してるの?
::

::character-dialog{character="mesa" emotion="normal" position="right"}
「OGP」と呼ばれる仕組みじゃ。サイト側がHTMLに「SNSではこの画像と説明を出して」と設定しておく仕組みじゃ。今日は仕組み、なぜ画像が大事か、自分でブログ作る時の設定まで全部見ていくぞ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
私もブログ始めようとしてるから、その設定方法が知りたい。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
ちょうど良いタイミングじゃ。OGP設定をするかしないかで、SNSでのクリック率が2倍違うと言われる。投資価値の大きい設定じゃ。
::

## OGPは「SNSプレビューの仕組み」

OGP(Open Graph Protocol、オープン・グラフ・プロトコル)は、SNSやメッセージアプリにURLを貼ったときに、自動的にプレビュー表示される仕組みです。

### 表示される5つの情報

タイトル、説明文、画像、サイト名、URL、これら5つがOGPで表示される情報です。**「URLだけ貼った時に、自動で見やすいカード形式に変換」**してくれる仕組みです。

<!-- 図提案: SNSでURL貼った時の「OGPあり vs OGPなし」のプレビュー比較 | 種別: 比較表 | キャラ: なし | 内容: 同じURLをツイートした時の表示を2つ並べる。左「OGPなし」：青い無機質なリンクテキストだけ、味気ない一行表示、クリック率1倍。右「OGPあり」：大きな1200×630の画像＋タイトル＋説明文＋サイト名のリッチカード、目を引く表示、クリック率2倍。各要素（画像／タイトル／説明／サイト名／URL）にラベルを引いて、どのmetaタグが対応するかも併記。本文の「クリック率2倍」が体感的に分かり、設定する意義が一発で伝わる -->


### 2010年にFacebookが提唱

OGPはFacebookが2010年に提唱したオープンプロトコルです。**「Open Graph」**は「公開された関係性のグラフ」という意味で、Webページの情報を構造化して扱う発想から来ています。

### 業界標準化された

最初はFacebook向けでしたが、Twitter、LinkedIn、Pinterest、LINE、Slack、Discord、現在はほぼすべての主要SNS・メッセージアプリがOGPに対応しています。**「事実上の業界標準」**として、現代のWebマーケティングの基本です。

### HTMLのmetaタグで指定

サイト側は、HTMLの`<head>`内に特別なmetaタグを書きます。**`<meta property="og:title" content="記事タイトル">`**のような形式で、SNSが読み取って自動表示します。

### 「人間には見えない裏方情報」

OGPの設定はHTMLの裏側にあるので、Webページを見ても直接は表示されません。**「画面に出ないけど裏で動いている情報」**として、SNS表示時にだけ活用されます。

### 「リンク貼った時の見た目」を支配する

OGPの設定次第で、SNSでURLを貼った時の見た目が大きく変わります。**「魅力的なプレビューで人がクリックしたくなるか、テキストだけで素通りされるか」**、これがOGPで決まります。

## メタタグの基本

OGPを理解する前提として、メタタグの全般を整理します。

### メタタグはHTMLの`<head>`内

メタタグはHTMLの`<head>`タグの中に書く、ページのメタ情報です。**ブラウザ、検索エンジン、SNS**が読み取って活用します。**画面表示はされない**裏方情報です。

### 主なメタタグ

titleタグ(ページタイトル、これは厳密にはメタタグではないがheadに置く)、descriptionタグ(ページの説明)、keywordsタグ(現代は重要性低)、viewport(スマホ対応)、OGP(SNS用)、Twitter Card(Twitter用)、これらがメインです。

### 人間には見えないけれど重要

メタタグは画面に出ませんが、SEO・SNS表示・モバイル対応の品質を左右します。**「裏方が地味だが重要」**の典型例です。

### viewportはスマホ対応の基本

`<meta name="viewport" content="width=device-width, initial-scale=1">`、これがあるとスマホでの表示が最適化されます。**現代のWebサイトでは必須**のメタタグです。

### keywordsは現代では効果薄

昔は「SEO対策」で重要視されたkeywordsタグですが、検索エンジンが進化してほぼ意味がなくなりました。**「過去のスパム対策」**で、現代では設定しなくても問題ありません。

### プロは全部設定する

質の高いWebサイトを作るプロは、これらのメタタグを全部適切に設定します。**「見えないけど効く」**部分への配慮が、サイトの品質を左右します。

## OGPの主なタグ

OGPで設定する主要なタグを整理します。

### og:title(タイトル)

SNSプレビューで表示されるタイトルです。**通常のページタイトルと同じか、SNS向けに少し短く調整**します。`<meta property="og:title" content="記事のタイトル">`の形式です。

### og:description(説明)

プレビューに表示される説明文です。**100〜120文字程度**で、記事の魅力を伝える文章を設定します。読者が「クリックしたい」と思う内容にするのがコツです。

### og:image(画像)

最も重要なのが画像です。SNSプレビューに表示される画像のURLを指定します。**1200×630pxが標準サイズ**で、絶対パス(https://から始まるフルURL)で指定します。

### og:url(URL)

ページのURLを指定します。**他サイトに転載されても元のURLで認識**されるように、明示しておきます。

### og:type(タイプ)

ページの種類を指定します。「website」(普通のWebページ)、「article」(記事)、「video」(動画)など、内容に応じて使い分けます。

### og:site_name(サイト名)

ブログ全体やWebサイトの名前を設定します。**「個別の記事タイトル」と「サイト全体の名前」**を両方表示できます。

### 設定例

```
<meta property="og:title" content="この記事のタイトル">
<meta property="og:description" content="記事の説明文">
<meta property="og:image" content="https://example.com/image.jpg">
<meta property="og:url" content="https://example.com/article">
<meta property="og:type" content="article">
<meta property="og:site_name" content="サイト名">
```

::character-dialog{character="yui2" emotion="surprised" position="left"}
HTMLのタグで設定するんだ。これは知らないと表示されないのね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。「設定しないと寂しいプレビュー」、「設定すると魅力的なプレビュー」、雲泥の差じゃ。ブログ作るなら必ず設定する価値がある。
::

## Twitter Card(独自仕様)

Twitter(現X)はOGPに加えて独自仕様もあります。

### Twitter Cardとは

Twitter専用のプレビュー仕様で、OGPより詳細な設定ができます。**`twitter:`で始まるmetaタグ**を使います。

### 4種類のカード

Summary(小さな画像)、Summary Large Image(大きな画像、最も人気)、Player(動画)、App(アプリ)、これら4種類から選びます。

### Summary Large Imageが現代の主流

大きな画像で目立つSummary Large Imageが、現代のSNSマーケティングの主流です。**「タイムラインで大きく目立つ」**ので、クリック率が圧倒的に高くなります。

### Twitter Card設定例

```
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@username">
<meta name="twitter:title" content="タイトル">
<meta name="twitter:image" content="画像URL">
```

### OGPと併用が現代の標準

OGPとTwitter Cardを両方設定するのが現代の標準です。**Twitterはtwitter:タグ優先、Facebook等はOG:タグ**を使うので、両方あれば全SNSに対応できます。

### twitter:site と twitter:creator

サイトのTwitterアカウント(@account)を指定すると、サイト名がリンク化されます。**ブランディングと信頼性向上**に効果があります。

## OGP画像の作り方とサイズ

最重要なのが画像です。

### Facebook(OGP)の推奨サイズ

1200×630ピクセル、比率1.91:1が標準です。**「最低でも600×315ピクセル」**が、Facebookの公式推奨です。

### Twitter(Summary Large Image)

1200×600ピクセル、比率2:1が推奨です。**FacebookとTwitterで微妙にサイズが違う**ので、1200×630にしておくと両方で問題なく表示できます。

### LinkedIn

1200×627ピクセル、これもOGP流用でOKです。**ビジネス系SNSでも基本は1200幅**が標準です。

### 1200×630px(または1200×600px)で統一が現実解

多くのSNSで使える「1200×630px」または「1200×600px」で統一するのが現代の現実解です。**個別最適化は手間が大きい**ので、1枚で全SNS対応が効率的です。

### 画像なしvs画像ありで「クリック率2倍」

調査によると、OGP画像ありとなしでクリック率が約2倍違います。**「画像がない=人が惹かれない」**ので、必ず設定する価値があります。

### 動的に画像を生成する技術

最近は「記事ごとに自動で画像生成」する技術が普及しています。**Vercel OG、Cloudflare Image Resizing**などで、記事タイトルを画像にレンダリングできます。WordPressなど一部のCMSにもこの機能があります。

### 画像デザインのコツ

文字を大きく(スマホでも読める)、色のコントラスト強い(目立つ)、シンプルなレイアウト(ごちゃごちゃしない)、これらが基本のコツです。**「3秒で内容が伝わる」**を目指します。

## 設定の確認方法

正しく設定されているかを確認するツールです。

### Facebook Sharing Debugger

Facebook公式のデバッガーで、URLを入力すると実際のプレビューが見られます。**`developers.facebook.com/tools/debug/`**でアクセス可能、設定の確認とキャッシュ更新ができます。

### Twitter Card Validator

Twitter公式の検証ツール。**`cards-dev.twitter.com/validator`**でTwitterでの表示を確認できます。

### LinkedIn Post Inspector

LinkedIn公式の確認ツール。**`linkedin.com/post-inspector/`**でLinkedInでの表示を確認します。

### キャッシュ問題に注意

SNSは一度プレビューを取得すると、しばらくキャッシュします。**OGPを更新しても古いプレビューが表示**されることがあるので、デバッガーで「強制更新」を実行します。

### 自分でURLを貼って確認

実際のSNSアカウントで自分のURLを貼って試すのも有効です。**「投稿前の下書きやテストアカウントで確認」**してから本番投稿します。

### 表示崩れの典型例

画像URLが相対パス(http抜き)、画像サイズが小さすぎ、ファイルサイズが大きすぎ、これらが典型的な失敗パターンです。**「絶対パスで、1200×630pxの適切なサイズ」**を守れば大半の問題は解消します。

## OGP設定の実践方法

実際にOGPを設定する方法を整理します。

### WordPressの場合

「All in One SEO」「Yoast SEO」などのプラグインを入れると、各記事ごとに簡単にOGP設定できます。**記事編集画面でタイトル・説明・画像を設定**すれば、自動でmetaタグが生成されます。

### 静的サイト(Hugo、Astro、11ty)

静的サイトジェネレーターは、テンプレートに変数でOGPを埋め込みます。**「{{title}}」「{{description}}」**のような書き方で、各記事に動的に挿入できます。

### Next.js・Nuxt(SSR系)

Next.jsは`<Head>`コンポーネント、Nuxtは`useHead`関数で動的にmetaタグを設定できます。**サーバーサイドレンダリング(SSR)で出力**されるので、SNSも正しく読み取れます。

### Vercel OGなど画像自動生成

タイトルを入力すると自動で OGP画像を生成するツールが Vercel OGなどで提供されています。**「記事ごとに画像作る手間なし」**で、デザイン統一性も保てます。

### 確認ツールで毎回テスト

設定後は必ずFacebook Sharing DebuggerやTwitter Card Validatorで確認します。**公開前にチェックする習慣**が、表示崩れ事故を防ぎます。

### 「忘れがちな項目」

画像URLは絶対パスで、画像サイズ指定、alt属性、これらが忘れがちな項目です。**「相対パス」「サイズ未指定」**だと正しく表示されないことがあります。

## OGPとSEOの関係

OGPとSEOは関連しますが、別のものです。

### OGPは「SNS表示」、SEOは「検索順位」

OGPはSNSでの表示を最適化、SEOは検索エンジンでの順位を上げる、それぞれ別の目的です。**「OGPを設定しても直接検索順位は上がらない」**のが基本です。

### titleやdescriptionは両方に影響

ページのtitleとdescriptionは、SEOにもOGPにも影響します。**「魅力的なタイトルと説明」**を書くことが、両方の評価に効きます。

### OGPが間接的にSEOに有利

OGPが整っているとSNSからの流入が増え、結果的にサイトのアクセスが増えてSEOにも間接的にプラスです。**「SNSでバズる→Googleが評価」**という流れがあります。

### 両方を意識した「コンテンツ作り」

タイトル、説明、画像、これら全部を魅力的に作ることで、SEOとOGP両方で効果が出ます。**「読者を惹きつける」**質の高いコンテンツが、結局両方に効きます。

### E-E-A-Tも共通

SEOで重視されるE-E-A-T(経験・専門性・権威性・信頼性)は、SNSでも信頼性として効きます。**「専門家が書いた質の高い記事」**が、SEOでもSNSでも有利です。

### サイトの「顔」を作る投資

OGP設定は「サイトの顔を作る」投資です。**「URLを貼るたびにきれいに表示される」**は、サイトのブランド価値を高めます。

## OGPの応用と注意点

実践的な応用と気をつけたいことを整理します。

### 記事ごとに違う画像を設定

すべての記事で同じ画像ではなく、記事ごとに違う画像を設定すると効果的です。**「内容が分かりやすく、毎回新鮮」**な印象になります。

### 季節やキャンペーンに合わせて更新

季節やイベントに合わせてOGP画像を更新するのも有効です。**「クリスマス、新年、桜の季節」**で画像を変えると、ブランド体験が豊かになります。

### A/Bテストで効果検証

複数のOGP画像を試して、どれがクリック率高いか測定する「A/Bテスト」もあります。**プロのWebマーケティング**ではこの最適化を行います。

### 画像の著作権に注意

OGP画像は、自分で撮影・作成したもの、または商用利用可能なフリー素材を使います。**他人の画像を勝手に使うと著作権侵害**になるので、出典確認は必須です。

### ファイルサイズに注意

OGP画像は大きすぎるとSNSが表示できないことがあります。**ファイルサイズは1MB以下推奨**、5MB超えると表示崩れの可能性があります。

### 「動画のサムネイル」もOGP

YouTubeやVimeoの動画リンクも、OGPで動画プレビューが表示されます。**「動画サムネイルが自動で表示される」**のもOGPの恩恵です。

### キャッシュ削除の手間

一度キャッシュされると、OGPを修正してもしばらく古い表示のままです。**Facebook Debuggerで「Scrape Again」ボタン**で強制更新できます。

::character-dialog{character="yui2" emotion="normal" position="left"}
ブログ作る時、OGP設定必ずやる。1200×630pxの画像を記事ごとに作って、Facebook Debuggerで確認する。これでSNSシェアされた時にしっかり見栄えする。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それで賢明な選択じゃ。OGP設定の手間は小さいが、SNSでのクリック率が2倍違う。投資対効果が圧倒的に大きい設定じゃ。
::

## まとめ

- OGPはSNSやメッセージアプリにURLを貼った時にプレビュー表示される仕組み
- Facebookが2010年提唱、現在はほぼ全SNS・メッセージアプリが対応する業界標準
- HTMLの`<head>`内にmetaタグで設定、表示情報はタイトル・説明・画像・URL・サイト名
- 画像のサイズは1200×630pxが現代の標準、画像あり・なしでクリック率2倍の差
- Twitter Cardは独自仕様、OGPと併用が現代の標準、Summary Large Imageが主流
- 確認はFacebook Debugger、Twitter Card Validator、設定後は必ずテスト
- SEOとOGPは別物だが、両方意識した質の高いコンテンツが結局両方に効く

::character-dialog{character="yui2" emotion="normal" position="left"}
SNSでサイトの URL貼った時の見た目、こんな仕組みだったんだ。ブログ作ったらちゃんと OGP設定して、画像も毎回違うものにする。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それでよい。少しの設定で結果が大きく変わる、まさに「裏方が表側を支える」典型例じゃ。OGP設定の習慣を持てば、これからのブログ運営でずっと効いてくる。
::
