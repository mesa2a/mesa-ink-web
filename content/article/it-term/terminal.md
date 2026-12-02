---
title: "「ターミナル」「コマンドプロンプト」って何の画面？　文字で命令する黒い画面"
description: ターミナルは文字で命令を入力してPCを操作する画面。Windows・Mac・Linuxでの違い、よく使うコマンド、初心者が始めるための入口を初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - デバイス
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/e_hue:160/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
プログラミングの記事で、よく黒い画面に文字打って何かやってるの見るんだけど、あれって「ターミナル」って言うらしくて。コマンドプロンプトとも違うの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
似たもの同士じゃ。今日はターミナルの正体と入口を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
ハッカーが使うやつ、っていうイメージで怖い。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
見た目は地味じゃが、使い方を知れば普通の操作と同じ。順に整理しよう。
::

## ターミナルは文字で命令を入力してPCを操作する画面

ターミナル（terminal）は、マウスの代わりに文字でPCに命令を出す画面のことです。

**黒い背景に白い文字、コマンドを打ち込むあれ**がターミナル。古くからある操作方法ですが、今も現役の開発・運用ツールです。

### マウスとの違い

- **マウス操作** アイコンをクリック、メニューから選ぶ
- **ターミナル** コマンド名を入力、Enterで実行

「メニューを開いて、項目を探して、クリック」を、「コマンドを書いて、Enter」に置き換える、というイメージです。

<!-- 図提案: GUIエクスプローラーvsターミナル画面の同一操作比較 | 種別: 構造図 | キャラ: なし | 内容: 横並びに2画面のモックアップ。左「GUIファイル操作」: Finder/エクスプローラーのウィンドウで、Documentsフォルダ内のtest.txtを右クリック→メニュー「削除」を選ぶ→確認ダイアログ→ゴミ箱へ、を矢印で3ステップ図示。右「ターミナル」: 黒背景に `$ cd Documents` `$ ls` (test.txt表示) `$ rm test.txt` の3行が打ち込まれている画面。プロンプト記号($)とコマンド入力、出力結果のリアルな見た目を再現。「同じことを違う方法でやる」を実画面で並べることで、ターミナルへの心理的ハードルを下げる -->


### 名前のバリエーション

- **Windows** コマンドプロンプト、PowerShell、Windows Terminal、WSL
- **Mac** ターミナル
- **Linux** ターミナル、bash、zsh
- **開発系** VSCodeの統合ターミナル

**やっていることは同じ、呼び方とOS文化で違いがある**というのが基本です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
名前いっぱいあるけど、根本は同じものなんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。OSと時代で呼び方が違うだけ。中身の文化は共通じゃ。
::

## なぜ文字で操作するのか

「マウスで便利なのに、なぜわざわざ文字？」と思いがちですが、ターミナルには独自の強みがあります。

### 速い

慣れれば、マウスより圧倒的に速く操作できます。ファイル100個の名前を一括変更、フォルダの中身を別の場所にコピー、のような作業がコマンド1行で済む。

### 自動化できる

同じコマンドの組み合わせをスクリプトとして保存しておけば、繰り返し作業が一発で終わります。

### サーバー操作に必須

クラウドサーバーやLinuxサーバーには、そもそもマウス操作のGUIがありません。リモートサーバーを触るには、ターミナル経由しか方法がない。

### 細かい設定ができる

GUIに出てこない隠し設定や、強力なオプションが使えます。

### プログラマーの共通言語

エンジニアの会話、ドキュメント、チュートリアルは、ほとんどコマンドで書かれています。**ターミナルが使える**は、IT世界の基礎リテラシーになっています。

## OS別のターミナル

### Windows

#### コマンドプロンプト（cmd）

- 古くからあるWindows標準
- コマンドが独自仕様
- 現在はあまり推奨されない

#### PowerShell

- Microsoftが推奨する後継
- より高機能
- スクリプティングが強力

#### Windows Terminal

- 2019年登場のモダンなターミナル
- タブ機能、見た目もきれい
- 上記を統合して使える

#### WSL（Windows Subsystem for Linux）

- Windows上でLinux環境を動かす
- 開発者にはほぼ必須
- bashやzshが使える

### Mac

#### ターミナル.app

- macOS標準
- 内部はUnix（zsh）
- そのまま使える

#### iTerm2

- Mac定番のサードパーティターミナル
- 機能豊富、見た目もカスタマイズ可能

### Linux

- 標準のターミナル
- bashが伝統的、zshも人気
- Linuxを使う＝ターミナルを使う、と言ってもいい

### モダンなターミナル

近年は、よりリッチなターミナルが登場しています。

- **Warp** AI統合、見た目モダン
- **Tabby** クロスプラットフォーム
- **Alacritty、Kitty** 超高速、ミニマル

## よく使う基本コマンド

とりあえず10個覚えれば、ある程度何でもできるようになります。

### ファイル・フォルダ操作（Unix系）

- **`pwd`** 今いる場所を表示
- **`ls`** フォルダの中身一覧
- **`cd フォルダ名`** フォルダを移動
- **`cd ..`** 1つ上のフォルダへ
- **`mkdir 名前`** フォルダ作成
- **`rm ファイル`** ファイル削除（注意：戻せない）
- **`cp 元 先`** コピー
- **`mv 元 先`** 移動・リネーム
- **`cat ファイル`** ファイル表示
- **`echo 文字列`** 文字列を表示

Mac/Linuxはこれらが共通。Windowsの cmd は別コマンドですが、PowerShellでは似たエイリアスが使えます。

### Windows コマンドプロンプト系

- **`dir`** フォルダ一覧（ls相当）
- **`cd`** 移動（共通）
- **`mkdir`** フォルダ作成（共通）
- **`del`** 削除（rm相当）
- **`copy`** コピー
- **`type`** ファイル表示（cat相当）

### 共通の便利コマンド

- **`git`** バージョン管理
- **`npm`、`pip`、`brew`** パッケージマネージャー
- **`curl`、`wget`** Web経由のダウンロード
- **`ssh`** リモートサーバーへ接続

## 初心者がつまずきやすい点

### 黒い画面が威圧的

最初は怖く感じるのが普通です。色を変える（背景を白に、文字色を変更）、フォントを大きくするなどでカスタマイズすると、心理的な敷居がぐっと下がります。

### 「rm」の取り返しがつかない

`rm` で削除したファイルは、ゴミ箱を経由せず即削除されます。慣れるまでは、特に `rm -rf` のような強力なコマンドは避けるのが安全。

### コピペが普通と違う

ターミナルでは Ctrl+C は実行中止、Ctrl+V も効かないことが多い。

- **Windows Terminal** Ctrl+C／Ctrl+V でOK
- **Mac** ⌘+C／⌘+V でOK
- **古いLinux** Shift+Ctrl+C／Shift+Ctrl+V

### パスの違い

- **Mac/Linux** `/Users/yui/Documents`
- **Windows** `C:\Users\yui\Documents`

スラッシュ／バックスラッシュの違いに注意。

### 大文字小文字を区別する

`File.txt` と `file.txt` は別物。Windowsは区別しないが、Mac/Linuxは厳密に区別します。

::character-dialog{character="yui2" emotion="normal" position="left"}
背景白にしていいんだ。それだけで気が楽になりそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。見た目で身構える必要はない。色も文字も自由に変えてよい。
::

## ターミナルを開く方法

### Windows

- 検索バーで「Terminal」「PowerShell」「cmd」と入力
- スタートメニューから

### Mac

- LaunchPad → ユーティリティ → ターミナル
- ⌘+Spaceで「terminal」と入力

### スマホ

- 標準では入っていない
- iSH（iPhone）、Termux（Android）などのアプリで体験可能

## 始め方のおすすめ

ターミナルに慣れる近道は、

1. 「pwd」「ls」「cd」「mkdir」「touch」あたりから触る
2. 自分の作業フォルダの中身を表示してみる
3. 簡単なファイル作成・削除を試す
4. Gitコマンドを覚える（add / commit / push）
5. プログラミング言語のコマンドを使う（python、node、ruby）

コマンド1個ずつ覚えるより、**実際の作業で使いながら覚える**のが定着します。

### AIに聞きながら学ぶ

ChatGPT、Claudeに「このコマンドの意味を教えて」「こんなことをしたい時のコマンドは？」と聞けば、丁寧に答えてくれます。AIアシスタント時代、ターミナル学習のハードルは大きく下がりました。

## モダンなターミナル文化

近年は、ターミナルを使い込む人の文化もリッチになっています。

- **カスタムプロンプト** Starship、ohmyzsh
- **ファジー検索** fzf
- **モダンな代替ツール** bat（cat代替）、exa（ls代替）、ripgrep（grep代替）
- **マルチプレクサー** tmux、screen

自分専用に整えたターミナルを持つのは、エンジニアの楽しみのひとつ。

## まとめ

- ターミナルは文字で命令を入力してPCを操作する画面
- Windows・Mac・Linuxで名前は違うが、本質は同じ
- 速い・自動化できる・サーバー操作に必須
- 10個のコマンドを覚えれば実用的に
- 黒い画面に身構えず、色やフォントは自由にカスタマイズ
- AIアシスタントと組み合わせれば学習が一気に楽に

::character-dialog{character="yui2" emotion="happy" position="left"}
ターミナル、ハッカーのものってイメージだったけど、ただの操作方法のひとつなんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。マウスとキーボードと同じ、ただの道具。慣れれば手の延長のように使える。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
まずMacのターミナルで pwd と ls 試してみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。最初の1コマンドが、新しい世界の入口になる。
::
