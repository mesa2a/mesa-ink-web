---
title: "「開発環境を整える」って何をするの？　プログラミングを始める準備"
description: 開発環境はプログラムを書いて動かすために必要な道具一式。エディタ・言語処理系・Gitなどの役割、最初に揃えるおすすめ、つまずきやすいポイントを初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - ソフトウェア
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/e_hue:300/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
プログラミングの入門書を買ってきて開いたら、第1章が丸ごと「開発環境を整える」だったの。本題に入る前にやることが多くて、もう挫けそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
初心者の最初の壁が、まさにここなのじゃ。今日は何が必要で、何を揃えれば最低限動くか、をやさしく見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
途中で意味不明になって、何度もやり直したくなる感じ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
全部一度に揃える必要はない。「何を、なぜ入れるか」を分かっておけば、つまずいても戻ってこられる。
::

## 開発環境はプログラムを書いて動かすための道具一式

開発環境（development environment）は、プログラムを書く・動かす・確認するために必要な道具を、自分のPCに揃えた状態のことです。料理に例えるなら、キッチン・包丁・鍋・ガスコンロを揃えて、いつでも調理に取りかかれる状態、というイメージです。

### 最低限必要な3つ

ほぼすべての言語で共通して要るのが、次の3つです。

- **エディタ** コードを書くテキストエディタ
- **言語処理系** 書いたコードを動かす本体（Python、Node.jsなど）
- **ターミナル** コマンドで指示を出す画面

これに加えて、Git（バージョン管理）、ブラウザ（Web開発）、各種拡張機能などが、用途に応じて入っていきます。

<!-- 図提案: VSCode画面の基本レイアウト解説 | 種別: 構造図 | キャラ: なし | 内容: VSCodeのウィンドウ全体のモックを描き、4つの主要エリアに色付きの枠と矢印ラベルを引く。「左サイドバー=ファイルエクスプローラー(プロジェクトのファイル一覧)」「中央上=エディタエリア(コードを書く本体、タブで複数ファイル切替)」「中央下=統合ターミナル(コマンドを打つ黒い画面)」「下端ステータスバー=Gitブランチ名・行番号・言語表示」を明示。「エディタ・ターミナル・Gitが1画面に揃う」という最低限環境の実物イメージを視覚化する。 -->


::character-dialog{character="yui2" emotion="surprised" position="left"}
たった3つでいいの？　もっと大変だと思ってた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
最初はそれで十分じゃ。慣れてから必要なものを増やしていけばよい。「全部最初に」はかえって混乱する。
::

## エディタ　いまの定番はVSCode

エディタはコードを書く道具。Wordや一般的なメモ帳ではなく、プログラミング専用のものを使います。

### Visual Studio Code（VSCode）

Microsoftが無料で提供しているエディタ。現在のプログラマーの大半が使っている定番です。

- 無料・軽量・高機能
- 拡張機能で言語ごとに最適化できる
- WindowsもMacもLinuxも対応
- 日本語化が簡単
- GitやAIの補完機能も統合

迷ったらVSCodeで間違いありません。

### 他の選択肢

- **Cursor、Windsurf** VSCodeをベースにしたAI重視のエディタ
- **WebStorm、IntelliJ IDEA** JetBrains社の高機能IDE（有料）
- **Vim、Emacs** 歴史ある軽量・キーボード重視のエディタ
- **Xcode（Mac）、Android Studio** モバイル開発の標準

学習目的なら、まずVSCodeから入って、慣れたら他も触る、で十分です。

## 言語処理系　書いたコードを動かす本体

書いたコードを実際に動かすには、言語ごとの**処理系**をPCに入れます。

- **Python** python.orgから本体をインストール
- **JavaScript / Node.js** nodejs.orgからインストール
- **Ruby** ruby-lang.orgから
- **Java** JDKをインストール
- **Go** go.devから

「言語名 install Windows」「言語名 install Mac」で検索すると、公式または定評ある手順が見つかります。バージョン管理ツール（pyenv、nvm、rbenvなど）を使うと、複数バージョンの切り替えが楽になりますが、これは少し慣れてからで十分です。

## ターミナル　コマンドで指示する画面

ターミナル（コマンドプロンプト、PowerShell、bash、zshなど）は、文字でPCに指示を出す画面のことです。

- **Windows** 「コマンドプロンプト」「PowerShell」「Windows Terminal」
- **Mac** 「ターミナル」が標準で入っている
- **Linux** 標準

「Hello, World!」を出す、ファイル一覧を見る、プログラムを動かす、Gitで変更を保存する、といった基本操作はすべてここから行います。

最初は怖く感じますが、よく使うコマンドは10個もないので、慣れれば手の延長のように使えるようになります。

::character-dialog{character="yui2" emotion="surprised" position="left"}
あの黒い画面、ハッカーみたいで怖いイメージだった。でも10個くらい覚えれば十分なんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。最初の見た目で身構えるが、毎日使うのは「ls」「cd」「git」あたりに限られる。慣れるまでの数日が山じゃ。
::

## Gitとバージョン管理

最初は不要に見えますが、すぐに必要になるのがGit。コードの変更履歴を管理する道具です。

- ファイルの**いつ・どこを・なぜ**変更したかを記録
- 過去のバージョンに戻せる
- 複数人での共同作業を支える
- GitHub、GitLabなどのサービスと連動

「あー、昨日まで動いてたのに、今日いじったら壊れた」という時、Gitがあれば1コマンドで昨日に戻せます。保険のような存在ですが、入れておくと安心感が違います。

## 初心者がつまずきやすいポイント

開発環境の構築は、初心者にとって最初の地獄になりがちです。よくあるつまずきと、その対策。

### PATHが通っていない

「コマンドが見つかりません」と言われる、もっとも頻発するエラー。インストールしたプログラムの場所が、ターミナルから見えていない状態です。インストール時に「PATHに追加」のチェックを入れ忘れていることが多いので、インストーラを再実行するのが早道。

### バージョン違い

教科書がPython 3.8前提なのに、自分のPCがPython 3.12で挙動が違う、というケース。最新版は基本的に推奨ですが、教材の指定バージョンに合わせる方が安全なこともあります。

### Windowsの設定の罠

Windows特有のパス区切り（バックスラッシュ）や、改行コードの違い（CRLF vs LF）で、Mac/Linux前提の教材が動かないことがあります。WSL（Windows Subsystem for Linux）を使うと、Windows上でLinuxの環境を動かせて、教材どおりに進められます。

### 古い情報に振り回される

ネットの情報には「5年前は推奨だったがいまは古い」が多数あります。投稿日付を確認し、できるだけ新しい情報を見るのがコツ。公式ドキュメントが結局は最新で正確です。

::character-dialog{character="yui2" emotion="normal" position="left"}
最初の壁、技術じゃなくて環境構築なんだね。聞いておいてよかった。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。多くの初心者がここで折れる。原因と対策を知っておるだけで、最初の山を越えやすくなる。
::

## クラウド開発環境という選択肢

PCに環境を作らず、ブラウザだけで開発できるサービスも増えています。

- **GitHub Codespaces** GitHub純正、無料枠あり
- **Replit** 気軽に試せる、教育向け
- **Gitpod** オープンソースとの相性が良い
- **Glitch** Webアプリの試作に強い

「自分のPCを汚したくない」「環境構築で挫折したくない」「複数のPCを使い分ける」場合に向きます。初心者の最初の一歩として、ブラウザ完結のサービスから始める、というのは現代的な選び方です。

## 「全部最初に揃える」はやらなくていい

最後に、安心してもらうための一言を。

開発環境は、必要になったときに少しずつ追加していけばOK。最初から全部揃えようとすると、本題に入る前に疲れて挫折します。

- まず VSCode + Python（または何か1つの言語）だけ入れる
- 「Hello, World!」を出す
- 簡単なプログラムを書いて動かす
- 慣れてからGitを足す
- さらに慣れたらフレームワークやデータベース

積み上げていく感覚で進めると、無理がありません。完璧な環境を整えてから始める必要はなく、**最初の1行を動かす**までの距離を最短にするのがコツです。

::character-dialog{character="yui2" emotion="normal" position="left"}
全部一度に揃えなくていい、って言葉に安心した。私、入門書の前提条件全部やろうとして毎回折れてた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よくある罠じゃ。最低限で動かして、必要に応じて足していく。それが現実的な進め方じゃ。
::

## まとめ

- 開発環境はプログラムを書いて動かす道具一式
- 最低限はエディタ・言語処理系・ターミナルの3つ
- エディタはVSCodeが定番、迷ったらここから
- Gitは早めに入れると安心、変更履歴の保険になる
- PATH・バージョン・Windows特有・古い情報が4大つまずき
- ブラウザだけで完結するクラウド開発環境もある
- 「全部最初に揃える」はやらず、必要に応じて足していく

::character-dialog{character="yui2" emotion="happy" position="left"}
開発環境、最初に全部揃える必要ないんだね。まずVSCodeとPythonだけ入れて、Hello Worldから始めてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい入口じゃ。完璧を求めず、動かして遊ぶ。それが何より続く力になる。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
詰まったら、PATHが通ってないか、バージョン違うか、を最初に疑ってみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。原因の見当がついておるだけで、解決にかかる時間は半分になる。
::
