---
title: "Webサイトの「静的」と「動的」って何が違うの？　仕組みで分ける2つの作り方"
description: 静的サイトは事前に作っておくページ、動的サイトはアクセスのたびに作るページ。それぞれの利点・欠点、代表例、用途別の選び方を初心者向けに解説します。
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
ブログ始めようと調べてたら「静的サイト」「動的サイト」って言葉が出てきたの。何が違うの？　動く動かないの話？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
ページを「いつ作っておくか」の話じゃ。今日はその2つを整理しよう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
私のブログはどっちにすればいいんだろう？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
読み終わるころに、自分に合う方が見えるはずじゃ。
::

## 静的サイトは「事前に作っておくページ」

静的サイト（static site）は、HTMLファイルを事前に作っておいて、アクセスがあったらそのまま見せるWebサイトの作りのことです。

「静的」は「動かない・変わらない」という意味。誰がいつアクセスしても、同じファイルが配信されます。

### 静的サイトの例

- 企業の紹介ページ
- ランディングページ（LP）
- ドキュメントサイト
- ブログ（一部のシステム）
- ポートフォリオ
- ニュース記事サイト

「内容が頻繁に変わらない」「全員に同じ内容を見せる」サイトに向きます。

### 静的サイトジェネレーター

近年は「マークダウンで書いた記事を、自動でHTMLに変換する」ツール（静的サイトジェネレーター、SSG）が人気です。

- Hugo、Jekyll、Astro、Next.js（SSGモード）、Gatsby、Eleventy、Nuxt（SSGモード）

「書く時はマークダウンで楽、配信は静的で速い」のいいとこ取りができます。

::character-dialog{character="yui2" emotion="surprised" position="left"}
事前に作っておくって、なんかシンプルだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。シンプルだから速くて安全。最近のブログ界ではむしろ流行りつつある作り方じゃ。
::

## 動的サイトは「アクセスのたびに作るページ」

動的サイト（dynamic site）は、ユーザーがアクセスしたタイミングで、サーバーがその場でページを組み立てて返す作りのことです。

「動的」は「状況に応じて変わる」の意味。ログイン中かどうか、その人の好みは何か、リアルタイムの在庫はどうか、によってページの中身が変わります。

### 動的サイトの例

- SNS（X、Instagram、Facebook）
- ECサイト（Amazon、楽天）
- ネットバンキング
- Webメール（Gmail）
- WordPressのブログ（標準では動的）
- ニュースサイト（最新ニュースをリアルタイムに）
- 検索エンジン

「人ごとに違う」「リアルタイムに変わる」「ログインや会員機能がある」サイトは、動的の出番です。

### 動的サイトの仕組み

1. ユーザーがURLにアクセス
2. サーバー側のプログラムが起動
3. データベースから必要な情報を取得
4. HTMLを組み立てる
5. ブラウザに返す

毎回計算と組み立てが入るので、静的サイトより処理が重くなります。

<!-- 図提案: 静的=お弁当屋vs動的=注文式レストラン | 種別: 構造図 | キャラ: なし | 内容: 横に2つの店舗イラスト。左「静的サイト=お弁当屋」: 棚にあらかじめ作り置きされたお弁当(=HTMLファイル)が並び、お客さんが来たら即「はいどうぞ」と渡す。お客さん3人に同じお弁当が瞬時に配られる。右「動的サイト=注文式レストラン」: お客さんが注文するとシェフ(=サーバー)が冷蔵庫(=データベース)から食材を取り出し、その場で調理してから提供。3人のお客さんがそれぞれ別の料理を待っている。所要時間の差(秒vs分)も時計アイコンで併記。静的/動的の本質的な「事前生成か都度生成か」が一発で理解できるメタファー -->


## それぞれのメリット・デメリット

### 静的サイトのメリット

- 表示が圧倒的に速い
- サーバー負荷が小さい
- セキュリティリスクが少ない（攻撃面が狭い）
- 安く・無料で運営できる（GitHub Pages、Vercelなど）
- バックアップが簡単
- CDNとの相性が抜群

### 静的サイトのデメリット

- 全ユーザーに同じ内容しか見せられない
- 会員機能、コメント機能などは別の仕組みが必要
- 更新のたびに全部生成し直す
- 検索機能やフォームの実装は工夫が要る

### 動的サイトのメリット

- ユーザーごとに違うページを返せる
- リアルタイムの情報を反映できる
- ログイン、会員、お気に入りなど豊富な機能
- データベースとの連携が前提

### 動的サイトのデメリット

- サーバー処理で表示が遅くなりがち
- サーバー負荷が大きい、運用コストも高め
- セキュリティ対策が複雑
- 障害時の影響範囲が広い

## 用途別の選び方

### 個人ブログ

- 静的サイト（Hugo、Astro、Jekyll、Next.js SSG）
- またはWordPress（動的、定番）
- 「速さ・安さ」重視なら静的、「機能の豊富さ・コミュニティ」ならWordPress

### 企業の紹介サイト

- 静的サイトで十分
- 更新頻度が低いので生成・配信の手間が少ない

### ECサイト

- 動的（商品検索、カート、決済、在庫管理）
- 大手プラットフォーム（Shopify、BASE）を使うのが現実的

### SNS、メッセージアプリ

- 動的（リアルタイムが命）
- 静的では成立しない

### ニュースサイト

- ハイブリッド（記事は静的、コメントや人気記事は動的）

::character-dialog{character="yui2" emotion="normal" position="left"}
私みたいに個人ブログ書くなら、静的サイトでも十分なんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。記事を書くだけなら静的で十分。コメント機能や会員機能が要るなら動的、で選び分ければよい。
::

## ハイブリッド・SSR・ISRなどの新しい流れ

近年は「完全に静的」「完全に動的」の中間も増えています。

### SSR（サーバーサイドレンダリング）

リクエストごとにサーバー側でHTMLを生成し、初回表示を速く、SEOにも有利にする方式。Next.js、Nuxt、Remixなどで採用。

### ISR（インクリメンタル静的再生成）

基本は静的、でも一定時間で背景的に再生成して新鮮さを保つ方式。Next.jsが提唱。「静的の速さ」と「動的の新鮮さ」を両立。

### CSR（クライアントサイドレンダリング）

サーバーから素のHTMLを送り、ブラウザでJavaScriptが画面を作る方式。SPA（Single Page Application）の基本。

これらを組み合わせて、「ページごとに最適な方式を選ぶ」のが現代のWeb開発です。

## 静的サイトが流行る理由

ここ数年、特に個人開発やスタートアップで「静的サイト」回帰が起きています。

### Jamstackという流れ

「JavaScript、API、Markup」の頭文字。フロントを静的に配信、必要に応じてAPIで動的機能を追加する設計。

- 高速、安全、安価
- VercelやNetlifyなどホスティングが充実
- ヘッドレスCMS（Contentful、microCMS）と組み合わせ

### 個人ブロガーにも追い風

- マークダウンで書ける
- Gitで管理できる
- 無料ホスティング（GitHub Pages、Cloudflare Pages）
- カスタマイズの自由度が高い

「WordPressより手軽で速い」と感じる人が、静的サイトに移行する流れがあります。

## 自分のブログを選ぶ目安

### 動的（WordPress、はてなブログなど）が向く人

- 技術的なことは触りたくない
- 既存のテーマやプラグインで完結したい
- コメント・会員機能が欲しい
- 圧倒的な情報量・コミュニティが安心

### 静的（Astro、Hugo、Next.jsなど）が向く人

- 速さとカスタマイズ性を重視
- マークダウンで書きたい
- Git・GitHubに慣れている
- 自分でいじる楽しみがある
- 月額料金を抑えたい

迷うなら、まずはWordPressやnoteなど動的サービスから始めて、慣れてから静的に移行する、というのも現実的な道筋です。

::character-dialog{character="yui2" emotion="normal" position="left"}
私は最初noteで書いて、続いたらAstroあたり試してみようかな。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい順序じゃ。まず書く習慣を作って、続けると分かってから道具を選ぶ。投資の無駄が少ない。
::

## まとめ

- 静的サイトは事前に作っておくページ
- 動的サイトはアクセスのたびにサーバーで組み立てるページ
- 静的は速くて安く安全、動的は機能豊富で柔軟
- 個人ブログ・紹介サイトは静的、SNS・ECは動的
- 近年はSSR・ISRなどハイブリッド方式が主流
- まず動的サービスで始めて、続いたら静的に移行も賢い

::character-dialog{character="yui2" emotion="happy" position="left"}
静的と動的、用途で全然違うんだね。私のブログには静的でも十分そう、って整理できた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい整理じゃ。仕組みを知れば、無駄な設備投資を避けられる。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
書く習慣つけたら、静的サイトも試してみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。続けることが先、道具選びは後。よい踏み出しじゃ。
::
