---
title: "「#FFFFFF」って何の暗号？　色を表す16進数の世界"
description: HEXカラーコードは色をシャープと6桁で表すWeb標準の表記。RGBとの関係、よく見るカラーコードの意味、便利な色取得ツール、デザインで気を付けたいコントラストを初心者向けに解説します。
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
ブログのテーマ色を変えようと設定を開いたら「#FFFFFF」みたいな暗号が並んでて。これって色のこと？　全然分からないから適当に触ってる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
Webの世界で標準の色の書き方じゃ。今日はその意味を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
規則性ありそうだけど、覚えないと使えないのかな？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
仕組みを知れば暗号には見えなくなる。読み終わるころには、よく見る色の意味も分かるはずじゃ。
::

## HEXカラーコードは「#と6桁で色を表す書き方」

HEXカラーコード（16進数カラーコード）は、色を「#」記号と6桁の英数字で表すWeb標準の表記方法です。

### 基本の構造

「#RRGGBB」の形になっています。

- **「#」** これは色の指定ですよ、という目印
- **RR** 赤の強さ（00〜FF）
- **GG** 緑の強さ（00〜FF）
- **BB** 青の強さ（00〜FF）

### よく見る色の例

- **#FFFFFF** 真っ白（赤・緑・青すべて最大）
- **#000000** 真っ黒（すべて最小）
- **#FF0000** 真っ赤（赤だけ最大）
- **#00FF00** 真緑（緑だけ最大）
- **#0000FF** 真っ青（青だけ最大）
- **#FFFF00** 黄色（赤＋緑）
- **#FF00FF** マゼンタ（赤＋青）
- **#00FFFF** シアン（緑＋青）

光の三原色を組み合わせて、約1670万色を表現できます。

<!-- 図提案: 光の三原色のベン図とHEXコード対応 | 種別: 構造図 | キャラ: なし | 内容: 黒背景に赤・緑・青の3つの円を一部重ねたベン図を描く。各円の単独部分=赤(#FF0000)・緑(#00FF00)・青(#0000FF)を実際にその色で塗る。重なり部分は赤+緑=黄(#FFFF00)、緑+青=シアン(#00FFFF)、赤+青=マゼンタ(#FF00FF)、3色全部の中央=白(#FFFFFF)を該当する色で塗り、各領域にHEXコードを付記。背景の黒部分=#000000を示す。テキストの色名と16進数だけでは「なぜ赤+緑=黄なのか」「白がなぜFFFFFFなのか」の直感が掴めず、加法混色の包含関係をベン図で見せるのが説明の核。 -->


### 16進数って何？

普段使う数字は0〜9の10種類（10進数）。HEXは16種類で表現します。

- **0〜9** そのまま
- **A** 10、B：11、C：12、D：13、E：14、F：15

「00が最小、FFが最大（10進数の255）」を表します。

### なぜ16進数を使うのか

- コンピューターは2進数で動く
- 2進数は人間には長すぎる（8ビットなら「11111111」）
- 16進数なら2桁で済む（同じ値が「FF」）

人間にとっても短くて、コンピューターとの相性もよい、というのが16進数の利点です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
16種類で1桁ってちょっと不思議だけど、面白い仕組みだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。普段は10進数しか使わぬが、コンピューターの世界では16進数も日常じゃ。
::

## RGBとの関係

HEXと並んで「RGB」という色の表現方法もあります。

### RGBの書き方

- **rgb(255, 255, 255)** 真っ白
- **rgb(0, 0, 0)** 真っ黒
- **rgb(255, 0, 0)** 真っ赤

### HEXとRGBは同じものを違う書き方で表しているだけ

- #FFFFFF ＝ rgb(255, 255, 255)
- #FF0000 ＝ rgb(255, 0, 0)

同じ色を、16進数で書くか10進数で書くかの違いだけ。HEXは短く書ける、RGBは数値が直感的、というのが使い分けの理由です。

### 透明度も表現できる

- **RGBA** rgb(...) の末尾に透明度を追加（rgba(255, 0, 0, 0.5)）
- **HEX** 8桁にして末尾2桁で透明度（#FF000080）

「半透明の赤」みたいな表現ができるので、デザインの幅が広がります。

## 3桁の短縮形

HEXには短縮形もあります。

- #FFF ＝ #FFFFFF
- #000 ＝ #000000
- #F00 ＝ #FF0000

同じ文字が2回連続する場合のみ、1文字に短縮できる、というルールです。基本色をサッと書きたい場面で便利ですが、3桁では表せない色も多いので、デザインの現場では6桁が標準です。

## よく見るWebカラー

知っておくと便利な定番カラー。

- **#FFFFFF** 白（背景の定番）
- **#000000** 黒（文字の定番）
- **#F5F5F5** 薄いグレー（背景）
- **#333333** 濃いグレー（文字）
- **#1DA1F2** Twitterブルー
- **#4267B2** Facebookブルー
- **#E1306C** Instagramピンク
- **#FF0000** YouTubeレッド
- **#34A853** LINEグリーン
- **#FF6900** Slackオレンジ

SNSのブランドカラーも全部HEXで表せます。「#FFFFFF」を見たら白、と反射的に分かるようになると、設定画面が一気に親しみやすくなります。

## 色を取得する便利ツール

「あのサイトの色のHEXコードを知りたい」と思ったときに使えるツール。

### カラーピッカー（スポイトツール）

- **ColorPick Eyedropper** Chrome拡張、画面の色を取得
- **Digital Color Meter** macOS標準
- **PowerToys Color Picker** Windows、Microsoft純正
- **Adobe Color** 配色提案も

「気になる色をスポイトで取る」感覚で、すぐにHEXコードが分かります。

### 配色提案ツール

- **Coolors** 配色組み合わせを自動提案
- **Adobe Color** 色相環で関連色を生成
- **Color Hunt** 美しい配色集
- **Realtime Colors** 自分のサイトに当てた様子をプレビュー

自分のブログやサイトに合う色を探す時の強い味方です。

::character-dialog{character="yui2" emotion="normal" position="left"}
気に入った色を取れるんだ。今度ブログのテーマ色決めるときに使ってみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
デザイナーも感覚と道具を組み合わせておる。お主も道具を借りるのが近道じゃ。
::

## 印刷とWebの色は別物

HEXカラーは、Web（画面）の世界専用の表現です。

- **Web（画面）** RGB系（HEX、RGB）、光の三原色で表現、黒は光のない状態
- **印刷** CMYK（シアン・マゼンタ・イエロー・キープレート）、インクで表現、白は紙の色

「画面で見た色と印刷した色がずれる」のは、両者の根本的な仕組みの違いから来ます。Webデザインだけなら気にしなくてOKですが、印刷物を作るときはCMYKを意識する必要があります。

## アクセシビリティとコントラスト

色を選ぶときには、読みやすさにも気を配るのが現代のお作法です。

### コントラスト比が大事

文字と背景のコントラストが弱いと、読みにくくなります。色弱の方、高齢者、屋外で画面を見る人にとって、コントラストは死活問題。

- **WCAG（Webアクセシビリティ基準）** 本文は4.5:1以上、大きな見出しは3:1以上が推奨

### 確認ツール

- **WebAIM Contrast Checker** 2色のコントラスト比を計算
- Coolorsのコントラストチェック機能
- ブラウザの開発者ツールにも組み込まれている

「綺麗な配色」と「読みやすい配色」の両立。デザインの腕の見せ所です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
コントラスト比、考えたことなかった。今のブログ、見にくくないか確かめてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい姿勢じゃ。お主のブログに、誰もがアクセスできる優しさを足す。それも大事な配色じゃ。
::

## 色を選ぶときの目安

- 文字色と背景色は、十分なコントラストを取る
- メインカラーは1〜2色に絞る（色を増やしすぎない）
- アクセントカラーで強調する場所を1つ
- 中間のグレーは複数段階用意すると統一感が出る
- 「同じ色のバリエーション」より「役割で色を割り当てる」と整う

迷ったら、定評ある配色ツール（Coolorsなど）で組み合わせを試すと外しません。

## まとめ

- HEXカラーコードは #と6桁で色を表すWeb標準
- #RRGGBB で赤・緑・青の強さを指定
- 16進数は2進数を人間が読みやすくした表記
- RGBと同じ色を16進数で短く書いただけ
- カラーピッカーで画面の色を取得できる
- 印刷のCMYKとは別の色表現、コントラスト比で読みやすさを担保

::character-dialog{character="yui2" emotion="happy" position="left"}
「#FFFFFF」って暗号じゃなくて、ちゃんと意味があったんだね。RGBで赤・緑・青の強さを表してたんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい整理じゃ。仕組みを知れば、暗号は読める文字になる。Webの色を選ぶのが楽しくなるはずじゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
ブログのテーマ色、Coolorsで自分好みのを組んでみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。自分のブログが「自分の色」を持つ、それは小さいが嬉しい一歩じゃ。
::
