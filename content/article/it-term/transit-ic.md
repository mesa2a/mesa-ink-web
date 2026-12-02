---
title: "SuicaやPASMOってなぜタッチだけで支払える？　非接触ICカードのしくみ"
description: 交通系ICカードはタッチするだけで電車や買い物の支払いができる仕組み。FeliCaという日本独自の技術、スマホでも使えるモバイルSuica、カード内部の仕組みを身近な例で初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - 通信
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/e_hue:45/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
弟が毎日Suicaで改札通ってるの見ると、カードかざすだけで支払いが終わるって、すごい仕組みだよね。電池も入ってないのに何で動くんだろう？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
日本人には当たり前じゃが、海外で同じ仕組みを見ると皆ビックリするやつじゃ。今日はその中身を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
スマホのSuicaも、同じ仕組みなのかな？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。カードもスマホも、根っこは同じ技術じゃ。
::

## 交通系ICカードは「タッチして瞬時に通信するカード」

Suica、PASMO、ICOCAなどの交通系ICカードは、改札機やレジにかざすだけで、瞬時にデータをやり取りして決済する非接触ICカードです。

### カードの中身

- 薄いプラスチックの中にICチップ
- 周りにコイル状のアンテナ
- 電池はなし
- それだけで動く

### 電池なしで動く仕組み

ICカードに電池が入っていないのに動くのは、改札機・レジ側が出す電磁波を、カード内のアンテナが受け取って発電するためです。

1. 改札機が電磁波を発射
2. カードのアンテナが電磁波を受信、電力に変換
3. ICチップが起動し、データを送受信
4. 処理完了、ピッと鳴る

かざした瞬間だけ電気が起きて動く仕組み。受動的に動くので、カード自体は電池切れの心配がありません。

<!-- 図提案: Suicaカード内部の透視図 | 種別: 構造図 | キャラ: なし | 内容: Suicaカード(緑色のペンギンの絵柄)を半透明にして内部構造を見せる断面図。中央に小さな黒い四角の「ICチップ」、その周りをカードの外周に沿ってグルグル巻く「銅色のアンテナコイル」(4〜5周のループ)を描く。カードを改札機にかざしている状態で、改札機側から青い波線(電磁波)が出て、カードのアンテナコイルに当たり、矢印で「電気に変換」→ICチップへ流れる様子。「電池がないのに動く」の物理的なカラクリを実物の透視で見せると、電磁誘導という概念が直感的に理解できる -->


### 1秒以内で処理が終わる

タッチから完了まで1秒もかからないのがSuicaの凄さ。ラッシュ時に何百人が連続でタッチしても、改札が詰まらない。

これは「FeliCa（フェリカ）」という、日本独自の技術によって実現されています。

::character-dialog{character="yui2" emotion="surprised" position="left"}
電池なしで動く仕組み、ちょっと感動的。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。電磁誘導という物理現象を上手に使った、技術の美しい例じゃ。
::

## FeliCaという日本独自技術

Suica・PASMOの根底にある技術が「FeliCa」です。

### FeliCaの特徴

- ソニーが開発した非接触ICカード技術
- 1990年代後半から実用化
- 通信速度が約0.1秒と圧倒的に速い
- セキュリティが高い、暗号化通信
- 大容量データを扱える

### 世界では「Type A/B」が主流

国際標準としては、Type A、Type Bという別規格が使われています。

- 欧州、中国の交通系カード
- 多くのクレジットカードのタッチ決済（VisaタッチなどはType A/B）

FeliCaは日本独自進化で、海外では基本的に使えません。逆に、海外のNFCカードは日本でも互換性がない場合があります。

### スピードの差

- **国際標準（Type A/B）** 約0.4〜0.5秒
- **FeliCa** 約0.1秒

「朝ラッシュの新宿駅で人が詰まらない」のは、このスピード差の積み重ねが効いています。

## モバイルSuica（スマホでのIC決済）

最近はスマホでSuicaが使えるのが当たり前になりました。

### モバイルSuicaの仕組み

- スマホの中にFeliCaチップが内蔵
- カードと同じように改札機やレジにかざせる
- おサイフケータイ、Apple Pay経由

### 対応端末

- **iPhone 7以降** Apple Pay経由でSuica
- Androidおサイフケータイ対応機種
- **Apple Watch、Pixel Watch、Galaxy Watch** 腕時計でも

### カードと比べた利点

- 物理カードを持たなくていい
- チャージはスマホ操作で完結
- 複数のカードを1台に同居（PASMOとSuicaを切替）
- 紛失時の停止が容易
- クレジット連携で自動チャージ

改札にスマホをかざすだけで通れる体験は、初めて使うと感動的です。財布を出さない通勤のスムーズさは、一度味わうと戻れません。

### エクスプレスカード設定

iPhoneは「エクスプレスカード」設定をオンにすると、

- 画面を起こさず、Face ID/Touch IDなしで使える
- スリープ状態のままタッチ可能
- 電池がほぼ切れていても予備電力で動く機種あり（iPhone XS以降）

これでカードと同じ手軽さになります。

::character-dialog{character="yui2" emotion="normal" position="left"}
画面起こさずに使えるって、本当にカードと同じだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。便利のためにApple側が頑張った機能じゃ。設定一つで通勤が劇的に楽になる。
::

## 電子マネーとしての顔

交通系ICカードは、電車賃以外にも幅広く使えます。

### 使える場所

- コンビニ全般
- 自販機
- 駅ナカショップ
- ファストフード、カフェチェーン
- 多くの商業施設
- タクシー
- 一部の医療機関、行政窓口

### チャージの方法

- 券売機・チャージ機（駅）
- コンビニのレジ（1,000円単位）
- クレジットカード経由（モバイル）
- オートチャージ（残高が一定額を下回ると自動補充）

### 上限額

- **物理カード** 上限2万円
- **モバイルSuica** 上限2万円（一部例外）

少額決済の王者が、交通系ICカードの本領です。

## 全国相互利用

各地方の交通系ICカードは、ほぼ全部が全国で使えるようになりました。

- Suica（JR東日本）
- PASMO（首都圏私鉄）
- ICOCA（JR西日本）
- PiTaPa（関西私鉄）
- TOICA（JR東海）
- manaca（名古屋）
- SUGOCA（JR九州）
- nimoca、はやかけん（福岡）
- Kitaca（JR北海道）

2013年からの全国相互利用で、「手持ちのSuicaで関西の地下鉄に乗れる」「PASMOで福岡の地下鉄に」が可能になりました。

### 例外も

- 一部のローカルカード
- 観光バス・モノレールの一部
- 海外発のカードは基本互換性なし（香港のオクトパスは独自規格だがFeliCa系）

## 落とした時・壊れた時

### 物理カードの場合

- **無記名Suica** 紛失したらそれまで（残高消失）
- **記名Suica / モバイルSuica** 利用停止 → 再発行で残高引き継ぎ可能

**記名のものを使う**のが、紛失リスクへの最大の備えです。

### モバイルSuicaの場合

- **iPhone・Androidを紛失** アカウントから利用停止
- 新しいスマホでログイン → 残高復元
- 物理カードよりずっと安全

### 物理的に壊れた場合

- 駅の窓口でカード交換
- 履歴と残高を引き継いで新しいカードに

::character-dialog{character="yui2" emotion="normal" position="left"}
モバイルなら紛失しても残高残るんだね。安心。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。アカウントで守られておるから、物理カードより安全。これが現代のICカードの強みじゃ。
::

## クレジットカードのタッチ決済との違い

近年、コンビニでも「クレジットカードをタッチして支払い」が広がっています。Suicaとの違い。

### Suica/FeliCa

- 事前にチャージが必要
- 上限2万円
- 国内中心
- 通信速度0.1秒

### クレジットタッチ（Visaタッチなど）

- チャージ不要、後払い
- 上限なし（カード次第）
- 世界共通
- 通信速度0.5秒程度

速いSuica vs どこでも使えるVisaタッチの住み分けが進んでいます。両方使い分けるのが現代の支払い術です。

## まとめ

- 交通系ICカードはFeliCa技術で動く非接触ICカード
- 電池なし、改札機の電磁波で発電して動作
- 処理速度0.1秒、世界最速クラス
- スマホ・スマートウォッチでも使える（モバイルSuica）
- 電車賃＋電子マネーとして幅広く使える
- 全国で相互利用可能、紛失対策にはモバイルか記名カードが有利

::character-dialog{character="yui2" emotion="happy" position="left"}
Suicaって電池なしで動いてたんだ。FeliCaが日本独自技術って知るとちょっと誇らしい。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい整理じゃ。当たり前すぎる技術ほど、知ると味わい深い。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
モバイルSuica、今度設定してみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。財布なしで通勤できる軽さは、一度味わうと戻れない。
::
