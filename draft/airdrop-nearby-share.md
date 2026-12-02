---
title: "AirDropや「ニアバイシェア」で写真が一瞬で送れるのはなぜ？　近距離共有のしくみと注意点"
description: AirDropやニアバイシェアは近くの端末同士で直接ファイルをやり取りする機能。ネットを使わずに高速で送れる仕組み、知らない人から飛んでくる迷惑な共有を防ぐ設定、便利に使えるシーンを身近な例で解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - 通信
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
旅行で友達と撮った写真を、その場でiPhoneから「AirDrop」で送ってもらったの。山の上でWi-Fiもなかったのに、動画まで一瞬で届いてびっくり。これってどうやって送ってるの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
ネット回線を経由せず、もっと近い場所で完結しておる仕組みじゃな。今日はその裏側を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
Androidの友達には送れなかったんだけど、Android同士でも同じような機能はあるのかな？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
あるぞ。両方の使い分けまで、まとめて見ていけばよい。
::

## AirDropは「近くの端末同士で直接ファイルをやり取りする」機能

AirDropは、Apple製品（iPhone・iPad・Mac）同士で、近距離にあるとき直接データを送り合える機能です。写真、動画、連絡先、URL。ネット回線を経由せず、数秒で渡せます。

### 仕組みは「BluetoothとWi-Fiの合わせ技」

AirDropは、Bluetoothで相手を見つけてからWi-Fiで本体のデータを送る、という二段構えになっています。

- **Bluetooth** 近くにAirDropできる端末があるかを探す連絡係
- **Wi-Fi（端末同士の直接接続）** 写真や動画の本体を高速で送るパイプ

ここで使うWi-Fiは、いつものルーター経由のWi-Fiとは別物。端末と端末が直接つながる形のWi-Fiを使うので、インターネットが繋がっていなくても動きます。山の上でもトンネルでも、近くに相手がいれば届く、というわけです。

### 普通の送り方より速い理由

写真を送る方法は他にもありますが、AirDropが速いのには理由があります。

- **LINEやメッセージ経由** いったんサーバーに上がって、相手がダウンロード
- **メール添付** メールサーバーを経由するので時間がかかる
- **AirDrop** 端末同士で直接、間にサーバーが入らない

中継地点を全部省くので、スマホからスマホへ動画を10秒で送る、というような芸当が可能になります。

<!-- 図提案: AirDrop vs ふつうの送り方 | 種別: 比較表 | キャラ: 両方 | 内容: 上下2段。上段はLINE経由（yui→クラウド→mesa、長いピンクの経路）、下段はAirDrop（yui→直接→mesa、短い水色の線）。下段に「サーバーを経由しないので速い」のラベル -->

## Androidの「ニアバイシェア」

Androidには長らく標準の近距離共有機能がありませんでしたが、近年は「ニアバイシェア（クイック共有）」が搭載されています。仕組みはAirDropと似ていて、Android同士なら一瞬でファイルを送り合えます。

### Apple同士、Google同士、で完結する

AirDropとニアバイシェアは、お互いには通信できません。iPhoneとAndroidの間でファイルを送りたい場合は、

- LINEなどのメッセージアプリ
- メール
- GoogleドライブやiCloud、Dropboxなどクラウド経由

を使うのが普通です。メーカーやOSが違うと、近距離共有の仕組みは別物になります。

::character-dialog{character="yui2" emotion="surprised" position="left"}
iPhoneとAndroidじゃ、AirDropは使えないんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それぞれが自社の機器同士の連携を売りにしておるからの。便利な反面、垣根もある仕組みなのじゃ。
::

## 知らない人からの「迷惑AirDrop」問題

便利な機能ですが、初期設定のままだと、知らない人からも飛んでくることがあります。電車や駅、混雑したカフェなどで、突然知らない人から不快な写真や広告のファイルが送られてくる、いわゆる「AirDrop痴漢」「ニアバイ痴漢」と呼ばれるトラブルが各地で報告されています。

### iPhoneのAirDrop受信範囲を絞る

設定 → 一般 → AirDrop で、受信範囲を選べます。

- **受信しない** 完全にオフ、誰からも届かない
- **連絡先のみ** 自分の連絡先に登録されている人からだけ
- **すべての人（10分間のみ）** 一時的に誰からでも受信可能（10分後に自動で連絡先のみに戻る）

普段は「連絡先のみ」または「受信しない」にしておき、知人から送ってもらうときだけ一時的に開く、という運用が安全です。

### Androidのニアバイシェアにも同じ設定

設定 → 接続済みのデバイス → クイック共有 で受信範囲を選べます。「連絡先のみ」や「自分のデバイスのみ」にしておけば、知らない人からの共有を防げます。

## 便利に使えるシーン

迷惑対策をした上で使いこなせば、本当に便利な機能です。

- **旅行中の写真共有** 撮った写真を一瞬で
- **会議資料の手渡し** メールではなく目の前のMacへ
- **連絡先の交換** 初対面の人に自分の連絡先を素早く
- **大きな動画ファイルの送付** クラウドにアップロードする手間が省ける

LINEやメールで送ると圧縮されて画質が下がる動画も、AirDropなら元のサイズのまま送れます。「あとで送るね」の口約束を、その場で済ませられるのが地味に大きな魅力です。

## 「機内モード」「Bluetoothオフ」では動かない

便利機能の代わりに、BluetoothとWi-Fiを両方使うのがAirDropやニアバイシェアです。

飛ばないな、と思ったら、次を順に確認します。

- 機内モードがオンになっていないか
- Bluetoothが切られていないか
- Wi-Fiがオフになっていないか
- OSが古すぎないか

節電のために普段Bluetoothを切っている人は、共有を使うときだけオンに戻す、と覚えておくと安心です。

::character-dialog{character="yui2" emotion="normal" position="left"}
私、節電のためにBluetoothいつも切ってた。だから友達のiPhoneから飛ばなかったのかも。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。電池節約は大事じゃが、共有を使う場面では一時オンに戻す、と覚えておけば困らぬ。
::

## まとめ

- AirDrop / ニアバイシェアは近距離の端末同士で直接ファイルを送り合う機能
- 仕組みはBluetoothで相手を発見、Wi-Fiで本体を送る組み合わせ
- インターネット回線がなくても端末同士で完結する
- AirDrop（Apple）とニアバイシェア（Android）はお互い通信できない
- 知らない人からの迷惑共有を防ぐため「連絡先のみ」に絞る
- 使えないときは機内モード、Bluetooth、Wi-Fiの状態を確認

::character-dialog{character="yui2" emotion="happy" position="left"}
AirDropって、ネットを通さず端末同士でやり取りしてるんだね。だから速いし、山でも繋がる。腑に落ちた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
便利な反面、知らぬ相手も近くにおれば届きうる、というのは表裏一体。設定で絞っておけば安心して使えるはずじゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
今日帰ったら、AirDropの設定を「連絡先のみ」にしておく。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
便利さは保ったまま、飛び込みは防げる。よい運用じゃ。
::
