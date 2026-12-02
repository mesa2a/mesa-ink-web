---
title: "「Git」って何のツール？　ファイルのタイムマシンと共同作業の救世主"
description: Gitはファイルの変更履歴を記録するバージョン管理システム。過去版に戻る・複数人で同じファイルを編集する・分岐して試すという基本機能、GitHubとの関係、個人でも便利な理由を初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - ソフトウェア
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/e_hue:210/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
プログラマーの友達が「Gitなしじゃ仕事できない」って言ってたの。Gitって何？　プログラマー以外には関係ないものなのかな？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
プログラマーの定番ツールじゃが、一般の人にも役立つ考え方じゃ。今日はその正体を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
GitとGitHub、同じものだと思ってたけど別物?
::

::character-dialog{character="mesa" emotion="normal" position="right"}
別物じゃ。読み終わるころには、両者の役割の違いまではっきりするはずじゃ。
::

## Gitはファイルの変更履歴を記録するツール

Git（ギット）は、ファイル（主にプログラムコード）の変更履歴を細かく記録して、いつでも過去のどの時点にも戻れるようにするソフトウェアです。

### ファイルのタイムマシンのイメージ

- いつ、誰が、何を変えたかを全部記録
- 過去のどの瞬間にも戻れる
- 複数人が同じファイルを同時に編集できる
- 「試しに変えてみる」を安全に試せる

コードの歴史をすべて覚えてくれる、優秀な秘書のような役割です。

### バージョン管理システムという分類

Gitは**バージョン管理システム（VCS）**の代表選手。他にもSVN、Mercurialなどがありますが、現在のソフトウェア開発ではGitがほぼ独占しています。世界中の開発者の標準ツールです。

::character-dialog{character="yui2" emotion="surprised" position="left"}
過去のどの瞬間にも戻れるって、すごい仕組み。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。「変えたら動かなくなった」というとき、3秒で元に戻せる。命綱と呼ぶ人が多いのも分かる仕組みじゃ。
::

## なぜ必要なのか

### Gitなしの開発がどんなに大変か

Gitがないと、プログラマーは次のような事態に頻繁に陥ります。

- 「コードをいじったら動かなくなった、元に戻したい」→ 手作業で元の状態を覚えていないと無理
- 「複数人で開発」→ ファイルを上書きし合って混乱
- 「3つの案を試したい」→ `code_v1`、`code_v2`、`code_v3` と複数保存
- 「いつから動かなくなったか分からない」→ 原因探しが地獄

### Gitがあるとどうなるか

- 過去のどの時点にも戻せる
- 複数人で同じファイルを安全に編集できる
- 試行錯誤を別の場所で行い、本流を汚さない
- 変更の理由をメッセージとして残せる

**保険があるから挑戦できる**というのが、Gitの最大の効用です。

## 基本の3操作

Gitの基本は、3つの操作の繰り返しで成り立っています。

### 1. add（ステージング）

変更したファイルの中から今回の保存対象を選ぶ操作。

```bash
git add ファイル名
```

### 2. commit（コミット）

選んだ変更を履歴に記録する操作。「この変更には〇〇という意味がある」というメッセージも残します。

```bash
git commit -m "ユーザー登録機能を追加"
```

### 3. push（プッシュ）

ローカル（自分のPC）の履歴を、リモート（GitHubなど）に送る操作。他の人と共有できるようになります。

```bash
git push
```

add → commit → push の3ステップを日に何度も繰り返すのが、Git利用の日常です。

## ブランチで並行作業

Gitの本領は、ブランチ（枝分かれ）機能にあります。

### ブランチとは

- メインの開発ラインから枝分かれして別の作業をする仕組み
- 試行錯誤しても本流に影響しない
- うまくいったら本流に合流（マージ）

### 例

- メインの `main` ブランチ
- 新機能のために `feature-login` ブランチを作る
- そこで自由に試す
- 完成したら `main` にマージ

**バックアップを取った状態で安心して挑戦できる**のが、ブランチの強みです。

### 複数人での共同作業

- Aさんは `feature-login` を作業
- Bさんは `feature-payment` を作業
- 同じプロジェクトで互いを邪魔せず進める
- それぞれ完成したら `main` に合流

チームで衝突せずに開発できるのは、Gitのブランチがあるおかげです。

::character-dialog{character="yui2" emotion="normal" position="left"}
枝分かれして並行作業、っていう発想が面白い。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。複数の道を試して、よいものを本道に取り込む。Gitの知恵じゃ。
::

<!-- 図提案: ブランチのイメージ | 種別: 構造図 | キャラ: なし | 内容: メインのmainブランチから2本の枝（feature-login、feature-payment）が分岐し、それぞれ進んだあとmainに合流する図 -->

## GitとGitHubの違い

GitとGitHubは混同されがちですが、別物です。

### Git　ツール（手元で動く）

- 自分のPCで動くソフト
- 無料
- 履歴管理だけならネット不要

### GitHub　サービス（クラウド）

- Gitのリポジトリ（プロジェクト）をクラウドに保管するサービス
- 世界中の開発者と共有できる
- 無料プランと有料プラン
- 現在はMicrosoftの傘下

**Gitはツール、GitHubはそれを使うサービス**という関係です。

### 似た立ち位置のサービス

- **GitLab** 競合、自社運用にも対応
- **Bitbucket** Atlassian社
- **Codeberg** 非営利

GitHubが圧倒的シェア、というのが現在の現実です。

## プログラマー以外にも役立つ

「自分はコードを書かないから関係ない」と思いがちですが、Gitは様々な人に役立ちます。

- **小説・執筆活動** 推敲履歴を残す
- **論文・レポート** 過去版に戻せる
- ブログ記事の管理
- 写真や設定ファイルの変更履歴
- 家計簿や時刻表のCSV

書いたものの履歴を残したい場面で、Gitは強力な助っ人になります。

### GitHubを個人で使う

- 公開リポジトリで作品を世界に発信
- 学習中のコードを記録（自分の成長の記録）
- GitHub Pagesで無料Webサイトを公開
- 他人のコードを参考に学ぶ

ポートフォリオサイトを持ちたい人にとっても、GitHubは強い味方です。

## 学ぶための入口

### おすすめの始め方

- **サル先生のGit入門** 日本語、無料、定番
- **Progate Gitコース** 手を動かしながら学べる
- 公式チュートリアル
- **入門書** 『いちばんやさしいGit&GitHubの教本』など

最初のコミットまで30分で、Gitの世界に入れます。

### GUIツールも豊富

コマンドラインが苦手な人は、画面操作で使えるツールから入るのもアリ。

- **GitHub Desktop** GitHub公式、シンプル
- **Sourcetree** 高機能、無料
- **GitKraken** 見た目が美しい
- **VSCodeのGit統合機能** エディタの中で完結

コマンドでも画面操作でも、自分のやり方で使えるのが現代のGitです。

::character-dialog{character="yui2" emotion="surprised" position="left"}
コマンドだけじゃなくていいんだ。それなら私もハードル低そう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。最初はGUIで動きを掴み、慣れたらコマンドで速く、というのも自然な学び方じゃ。
::

## 「.git」フォルダの存在

Gitで管理されたフォルダには、`.git` という隠しフォルダがあります。

### .gitの中身

- すべての変更履歴
- 過去の全ファイルのバージョン
- ブランチ情報
- リモートとの連携情報

これさえあれば、いつでもどの時点にも戻れる、というのがGitの本体です。

### 触らないのが鉄則

`.git` の中身を手動で削除・編集すると、履歴が壊れます。**何かよく分からないなら触らない**というのがGitの鉄則。怖がる必要はなく、放置しておけばよく働いてくれます。

## まとめ

- Gitはファイルの変更履歴を記録するバージョン管理システム
- 過去のどの時点にも戻れる、複数人で安全に開発できる
- 基本は add → commit → push の3ステップ
- ブランチで並行作業、マージで合流
- Git（ツール）とGitHub（サービス）は別物
- プログラマー以外の執筆・記録にも役立つ

::character-dialog{character="yui2" emotion="happy" position="left"}
Gitって、ファイルのタイムマシンだったんだね。ブログ書くときにも使えそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい姿勢じゃ。一度使えば、履歴なしで作業するのが怖くなる。それがGitの魔法じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
週末、GitHubアカウントだけでも作ってみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。世界中の開発者が集まる場所への入口じゃ。眺めるだけでも学びが多い。
::
