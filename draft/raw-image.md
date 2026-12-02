---
title: "カメラの「RAW」って何の写真？　JPGと違って後から自由に調整できる元データ"
description: RAWはカメラのセンサーが捉えたままの写真データ。JPGとの違い、後から明るさや色を大きく調整できる理由、ファイルサイズの大きさ、編集ソフトの必要性を初心者向けに解説します。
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
カメラの設定に「RAW」って項目があるんだけど、JPGとの違いがピンと来てないの。「画質が良い」って聞くけど、「ファイル重すぎ」って人もいて、結局どっち？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
両方とも本当じゃ。RAWは最高画質、ただし扱う手間が要る。今日はその中身を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
プロが使うイメージなんだけど、素人の私にも意味あるの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
場面によっては大いに意味がある。読み終わるころに、自分にも要るかどうか判断できる。
::

## RAWは「センサーが捉えたままの生データ」

RAW（ロー）は、カメラのセンサーが光を受けた瞬間の情報を、ほぼそのまま記録したファイル形式のことです。「raw」は英語で「生の、加工していない」の意味。その名のとおり、未加工の素材です。

### JPGとの違い

- **JPG** カメラの中で色・明るさ・コントラストが調整され、圧縮された最終形
- **RAW** センサーが捉えた全情報をそのまま持つ、後で自分で調整する素材

料理に例えるなら、

- **JPG** 完成した料理（味付けも盛り付けも終わっている）
- **RAW** 材料そのもの（自分で味付けして仕上げる素材）

### 「現像」が必要

RAWはそのままでは扱いにくく、専用ソフトで「現像」してJPGなどに変換する作業が必要です。フィルム時代の暗室作業と同じ言葉が、デジタル時代でも使われています。

::character-dialog{character="yui2" emotion="surprised" position="left"}
料理と材料、ってたとえですごく分かる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。完成品を撮るか、素材を撮るか。手間と仕上がりのバランスで選ぶことになる。
::

## RAWの最大の強み　後から大きく調整できる

JPGは加工済みなので、後から大きく変えると画質が崩れます。RAWは元情報をそのまま持っているので、

- 明るさを大幅に上げ下げできる
- 白飛びした空のディテールを救える
- 暗く潰れた影の中の情報を引き出せる
- ホワイトバランス（色味）を撮影後に変更できる
- 色のニュアンスを自由に調整できる

「撮影時に多少失敗しても、現像で救える」のがRAWの最大の魅力です。

### 失敗を救う実例

- 室内撮影で色が変だった → 自然な色に補正
- 逆光で顔が暗くなった → 顔だけ明るく
- 雪景色が青っぽくなった → 自然な白に戻す
- 夕日の色を強調したい → より印象的に演出

JPGでもある程度調整できますが、RAWは元データの幅が広いぶん、はるかに広い範囲を破綻なく調整できます。

<!-- 図提案: 逆光写真のRAW現像Before/After+JPG限界比較 | 種別: 構造図 | キャラ: なし | 内容: 同じ逆光写真(背景が明るく顔が真っ黒に潰れた人物写真)を3パネルで横並びに描く。①撮影直後=顔が真っ黒、空が真っ白に飛んでいる素材。②JPG調整=顔をある程度明るくできたが、空は飛んだまま、顔のノイズが目立ち画質が荒れている(劣化サイン:ブロックノイズ表現)。③RAW現像=顔が自然に明るくなり、空のディテール(雲の階調)も復活、全体が破綻なく仕上がっている。各パネルの下に明るさ調整スライダーのモックを置き、JPGは「+2段で限界」、RAWは「+5段でも余裕」と振れ幅を可視化。「捨てていない情報量の差=救える幅の差」と注記。本文の「JPGとRAWの調整余地の差」はテキストでは伝わらない見た目の品質差。実写比較が唯一の有効な表現。 -->


## RAWの弱点

便利な反面、いくつか弱点があります。

### ファイルサイズが大きい

- **JPG** 1枚 2〜5MB程度
- **RAW** 1枚 20〜50MB程度（カメラによる）

JPGの10倍前後の容量を使います。SDカードもPCのストレージもすぐ満杯になります。

### そのままでは見にくい

専用ソフトがないと、PCやスマホ標準のアプリで開けないことが多い。サムネイル表示も対応していないことがあります。

### 現像作業に時間がかかる

撮ったら終わり、ではなく1枚1枚調整する時間が必要。何百枚撮ったら、それだけで何時間もかかります。

### メーカー独自の形式

- **Canon** .CR3
- **Nikon** .NEF
- **Sony** .ARW
- **Fujifilm** .RAF
- **iPhone（ProRAW）** .DNG（汎用形式）

メーカーごとに違うので、現像ソフトの対応状況に注意。

### 現像ソフトが必要

- **Adobe Lightroom** プロの定番、月額サブスク
- **Adobe Camera Raw** Photoshop付属
- **Capture One** プロ向け、定評
- **DxO PhotoLab** 高画質
- **Darktable、RawTherapee** 無料、オープンソース
- **iPhone標準写真アプリ** ProRAWに対応

「現像ソフトを使えるか」が、RAW活用のハードルです。

## どんな人にRAWが向くか

### RAWが向く人

- 写真の仕上がりにこだわりたい
- 後から自分で調整したい
- 大事な瞬間を撮る（結婚式、子どもの成長、旅行）
- 失敗を後で救いたい場面が多い
- 作品として残したい

### RAWが過剰な人

- 撮ったらすぐLINEで送る
- SNSにそのまま投稿する
- そんなにたくさん撮らない
- 編集の時間が取れない
- 見た目が良ければ満足

「毎日のスナップはJPG、ここぞの一枚はRAW」が現実的な使い分けです。

## iPhoneの「ProRAW」

最近の上位iPhone（12 Pro以降）には「ProRAW」という機能があります。

### iPhone ProRAWの特徴

- iPhone標準カメラでRAWが撮れる
- 形式は汎用のDNG
- 標準写真アプリで現像可能
- カメラの計算写真処理（HDR、暗所補正）を活かしたままRAW

「気軽にRAW入門」できる仕組みとして、写真好きに重宝されています。1枚25MB前後なので、たくさん撮るとすぐストレージを圧迫します。

### 設定方法

設定 → カメラ → フォーマット → 「ProRAWと解像度コントロール」をオン。撮影時、画面右上のRAWボタンで都度切り替え可能です。

## RAW + JPG同時撮影が便利

多くのカメラには「RAWとJPGを同時に保存」するモードがあります。

### 同時撮影のメリット

- 普段はJPGですぐ確認・共有
- 後で気になった写真だけRAWから現像
- 失敗しても保険になる

容量は倍になりますが、「RAWの保険を持ちつつ、JPGの手軽さも得られる」ので、初心者にも実用的な方式です。

::character-dialog{character="yui2" emotion="normal" position="left"}
RAW+JPG両方撮るのって、初心者にも安心な方法だね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
普段はJPGで済ませて、本気で仕上げたい時だけRAWから現像。賢い使い方じゃ。
::

## 現像の流れ

Lightroomで例えると、

1. RAWファイルを読み込む
2. プレビューを確認
3. 露出（明るさ）、コントラスト、ハイライト、シャドウを調整
4. 色温度・色合いを整える
5. 必要に応じて部分補正（顔だけ明るくなど）
6. シャープネス、ノイズ除去
7. JPGとして書き出し

慣れれば1枚数十秒〜数分。100枚を一気に同じ設定で処理する一括処理も可能です。

## RAWを学ぶリソース

- **YouTube** Lightroom解説の動画が多数
- **書籍** 「Lightroom入門」関連書
- **公式チュートリアル** Adobeのチュートリアルが充実
- **Instagram** 写真家のbefore/afterから学ぶ

「最初の1枚を現像してみる」体験が、RAWの世界の入口になります。

::character-dialog{character="yui2" emotion="normal" position="left"}
次の旅行で大事な瞬間だけRAW撮って、Lightroomの無料体験で現像してみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい入口じゃ。一度現像の感覚を掴めば、写真への向き合い方が変わる。
::

## まとめ

- RAWはセンサーが捉えたままの生データ
- JPGはカメラ内で調整・圧縮済みの最終形
- RAWの強みは後から大きく調整できる、失敗を救える
- 弱点はファイルサイズ、現像ソフト、時間
- iPhoneの上位機種はProRAWで気軽にRAW入門可
- RAW+JPG同時撮影が初心者にも実用的

::character-dialog{character="yui2" emotion="happy" position="left"}
RAW、料理の素材って例えで一気に理解できた。普段はJPG、大事な時はRAW、で使い分けてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい整理じゃ。場面で使い分けるのが、最も得をする使い方じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
Lightroomの無料体験、申し込んでみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。最初の現像が、お主の写真の世界を一段広げる。
::
