---
title: "動画のファイル形式って何が違う？　MP4、MOV、AVI、WebMの使い分け"
description: 動画ファイルにはMP4、MOV、AVI、WebMなど形式がある。コンテナとコーデックの違い、それぞれの特徴と使い分け、変換が必要な時、容量が大きい理由を初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - ファイル
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
スマホで撮った動画を、編集ソフトに取り込もうとしたら「対応していない形式です」って言われたの。MP4とかMOVとか色々あるみたいだけど、何が違うんだろう？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
動画ファイルの形式は意外と複雑じゃ。今日はその違いを見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
拡張子が違うだけで、中身は同じじゃないの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そこが大きな誤解じゃ。拡張子が同じでも中身が違うことすらある。順に整理しよう。
::

## 動画ファイルは「コンテナ＋コーデック」の組み合わせ

動画ファイルは、複数の要素が組み合わさってできています。

### コンテナ　入れ物

動画と音声をまとめる入れ物のこと。ファイルの拡張子（.mp4、.mov、.aviなど）が、このコンテナの種類を示します。

### コーデック　圧縮方式

動画・音声データを圧縮する方法。同じMP4でも、中の動画はH.264かもしれないし、H.265かもしれない。

### 例えるなら

- **コンテナ** 弁当箱（プラスチック、木製、ガラス…）
- **コーデック** 中身の保存方法（冷凍、レトルト、生）

「弁当箱が同じでも、中身の保存方法は違う」というのが、動画ファイルの実態です。

<!-- 図提案: 動画ファイル「弁当箱の中身」メタファー透視図 | 種別: 構造図 | キャラ: なし | 内容: 3つの弁当箱(MP4・MOV・WebM)を横並びに置く透視図。それぞれの蓋にファイル拡張子のラベル(.mp4/.mov/.webm)。蓋を開けると中に3つの仕切りがあり、それぞれ「映像トラック(H.264/H.265/VP9などのコーデック名タグ付き)」「音声トラック(AAC/MP3/Opus)」「字幕トラック(オプション)」が入っている。同じMP4弁当箱でも中身がH.264の場合とH.265の場合があり、それで「再生できる/できない」が分かれることを矢印で示す。「拡張子は容器、中身は別」を視覚的に納得できる -->


::character-dialog{character="yui2" emotion="surprised" position="left"}
拡張子が同じでも、中身が違うかもしれないんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。だから「.mp4だから絶対再生できる」とは限らない。中身のコーデック次第じゃ。
::

## 主要な動画形式

### MP4（.mp4）

- 最も普及している標準形式
- スマホ、Web、テレビ、ほぼ何でも対応
- 中身はH.264またはH.265コーデックが多い
- 「迷ったらMP4」が現代の正解

### MOV（.mov）

- AppleのQuickTime形式
- iPhone、Macで撮影した動画の標準
- WindowsやAndroidで再生に手間取ることも
- Premiere、Final Cut Proなど編集ソフトで強い

### AVI（.avi）

- Microsoftが1992年に作った古参
- 高画質だが容量が大きい
- 互換性は高いが、Web配信には向かない
- 「家庭用ビデオ時代」の名残

### WebM（.webm）

- Google主導の新しい規格
- 主にWeb用、軽い
- YouTube、Chromeで標準
- 編集ソフトの対応はまだ薄い

### MKV（.mkv）

- 海外のドラマ・映画でよく使われる
- 多言語字幕、複数音声を1つに入れられる
- 機能は豊富、ファイルサイズも大きい
- パソコンでの再生が中心

### FLV（.flv）

- 昔のFlash動画
- もうほぼ使われない
- ファイルが残っていることも

## 主要なコーデック

### H.264（AVC）

- 最も普及している動画コーデック
- ほぼ全ての機器が対応
- 画質と容量のバランスが良い
- 2003年から続く長寿コーデック

### H.265（HEVC）

- H.264の後継、より圧縮率が高い
- 同じ画質で容量約半分
- 4K動画でよく使われる
- ライセンスが複雑、対応機器が限定的

### VP9

- Googleが開発、ロイヤリティフリー
- YouTube、WebMで活躍
- H.265と同等の圧縮率

### AV1

- 最新の高効率コーデック
- VP9の後継
- まだ機器対応は発展途上

### MPEG-2

- DVD・地上波で使われる古い規格
- Blu-rayでも使用
- 容量は大きい

## なぜ動画ファイルは大きいのか

「写真と比べて、動画は桁違いに大きい」その理由。

### 1秒に何十枚も画像

- 動画は1秒間に30枚（30fps）や60枚（60fps）の画像の連続
- 1分の動画 ≒ 1800枚以上の写真
- 単純計算で写真の何千倍

### 圧縮で容量を抑えている

そのままだと巨大すぎて扱えない。コーデックは、

- 前のフレームと変わらない部分を省略
- 動きの少ない部分を圧縮
- 人間が気付きにくい色を間引く

など賢い圧縮で容量を抑えている。「圧縮率が高いコーデック＝同じ画質で小さい」というのが性能の指標です。

### 4Kになると桁違いに大きい

- フルHD（1080p）の4倍の画素数
- 容量も4倍弱（コーデックが頑張ってこの倍率）
- 60fps、HDRが加わるとさらに重い

## 形式変換が必要な時

### 編集ソフトに取り込めない時

- MOV → MP4 に変換
- 古い形式 → 新しい形式に
- HandBrake（無料）、Adobe Media Encoderなど

### Web配信したい時

- MP4（H.264）に統一
- ファイルサイズを抑える
- 高解像度を中解像度にダウングレード

### 容量を減らしたい時

- H.264 → H.265 で約半分に
- 解像度を落とす（4K → 1080p）
- フレームレートを下げる（60fps → 30fps）

### スマホで再生したい時

- MP4（H.264）が最も無難
- 古いAndroidは H.265 非対応の場合あり

### 変換ツール

- **HandBrake** 無料、安定、初心者向き
- **FFmpeg** 上級者向け、コマンドライン
- **Adobe Media Encoder** プロ向け、有料
- **iMovie** Mac標準、簡易変換

::character-dialog{character="yui2" emotion="normal" position="left"}
変換ソフトで簡単に変えられるんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。HandBrakeあたりが無料で使いやすい。設定を覚えればすぐじゃ。
::

## YouTubeにアップする時

YouTubeに動画を投稿する場合の最適な形式。

### 推奨設定

- **形式** MP4
- **コーデック** H.264
- **解像度** 1080p、4K、8K（用途による）
- **フレームレート** 撮影時のまま（24/30/60fps）
- **音声** AAC

「迷ったらMP4＋H.264」が、YouTubeでも世界共通の正解です。

### YouTubeはサーバー側で再エンコード

- どんな形式をアップしても、YouTube側でWebM/MP4に変換
- 視聴者の環境に合わせて自動配信
- アップ前に過剰圧縮しない方が画質が良い

## ファイル名の拡張子だけでは分からない

「.mp4ファイルだけど再生できない」よくあるトラブル。

### 原因

- 中身のコーデックが対応していない
- 古いPC・スマホは新しいコーデック非対応
- 音声コーデックが対応外
- ファイルが破損している

### 対処

- VLC Media Player（ほぼ全形式に対応）で再生試す
- コーデックを確認（MediaInfoというツール）
- 別形式に変換

### 拡張子を勝手に変えないで

- 「.movを.mp4に名前変更すれば再生できる」は誤り
- 中身が変わらない限り、再生できない
- 必ず変換ソフトで本物の変換を

## まとめ

- 動画ファイルは「コンテナ（入れ物）＋コーデック（圧縮方式）」
- MP4は最も普及、迷ったらこれ
- MOVはAppleで強い、AVIは古参、WebMはWeb用
- H.264が最も普及、H.265で容量半分、AV1は新世代
- 動画が大きいのは1秒に何十枚の画像だから
- 形式変換はHandBrakeなど無料ツールで可能
- 拡張子を変えるだけでは再生できない

::character-dialog{character="yui2" emotion="happy" position="left"}
動画ファイルって、拡張子だけじゃなくて中身のコーデックも見ないといけないんだね。MP4＋H.264が無難って覚える。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい整理じゃ。動画は奥が深い世界じゃが、まずはMP4とH.264を押さえれば、9割の場面で困らぬ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
HandBrakeで変換、今度MOVが再生できなくて困ったら使ってみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。1本ツールを持っておくと、トラブルに強くなる。動画ファイルが怖くなくなる。
::
