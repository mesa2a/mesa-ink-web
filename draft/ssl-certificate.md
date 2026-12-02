---
title: "「SSL証明書」って何の証明？　Webサイトが本物かを示す身分証"
description: SSL証明書はWebサイトの身元を証明し通信を暗号化する仕組み。鍵マークの正体、無料化を実現したLet's Encrypt、HTTPSとの関係、私たちが安全を確認するコツを初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - セキュリティ
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
ブラウザの鍵マーク、クリックすると「証明書」って表示が出てくるじゃない？　あの証明書って何を証明してくれてるの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
Webサイトの身分証じゃ。今日はSSL証明書の正体と、見方を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
身分証？　ネットの世界にも身元確認があるんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。見えない相手の正体を確かめる仕組み。順に整理しよう。
::

## SSL証明書は「Webサイトの身元と通信を保証する電子証明書」

SSL証明書（正確にはTLS証明書）は、Webサイトに対して発行される電子的な証明書のことです。次の2つを保証します。

### 1. サイトの身元を証明する

- 「このサイトは本当に○○社のものです」
- 信頼できる第三者機関（認証局、CA）が発行
- 偽サイトと本物のサイトを区別できる

### 2. 通信を暗号化する

- ユーザーとサイトのやり取りを暗号化
- 第三者に盗み見られない
- HTTPS通信の土台

「身元の証明」と「通信の暗号化」を同時に担うのがSSL証明書です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
鍵マーク、ただの飾りじゃなくて2つの意味があったんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。見た目の鍵マーク1つに、深い仕組みが乗っておる。
::

## ブラウザの鍵マークがSSLの印

URLの左側に表示される鍵マークが、SSL証明書が有効に動いている印です。

- **鍵マーク＋URLがhttps://〜** 暗号化＆身元確認済み
- **「保護されていない通信」表示** HTTP（暗号化なし）
- **警告アイコン** 証明書に問題あり

「鍵マークがある＝最低限の信頼性は確保」と覚えておくと、毎日のWeb閲覧で目安になります。

### 鍵マークの「中身」を見る

鍵マークをクリックすると、

- 証明書を発行したのは誰か（認証局）
- どのドメインに発行されたか
- 発行日と有効期限
- 暗号化方式

など、詳細情報が確認できます。普段は見ないものですが、怪しい時にはチェックする価値があります。

## SSLとTLSの違い

ややこしい話ですが、正確な用語は「TLS」です。

- **SSL** 古いプロトコル（Secure Sockets Layer）
- **TLS** 新しいプロトコル（Transport Layer Security）

技術的にはSSLは2015年に廃止され、現在使われているのはすべてTLSです。が、業界の慣習で「SSL証明書」「SSL/TLS」「SSL化」のような呼び方が今も主流。「SSLと言ったらTLSのこと」と思っておけばOKです。

## 認証局（CA）って何

SSL証明書を発行する「信頼できる第三者機関」を、認証局（CA：Certificate Authority）と呼びます。

### 主要な認証局

- **Let's Encrypt** 無料、世界中で広く使われる
- **DigiCert** 商用、大企業向け
- **GlobalSign** 商用、日本でも人気
- **Sectigo（旧Comodo）** 商用、大量発行
- **セコムトラストシステムズ** 日本の認証局

「ブラウザが信頼する認証局のリスト」に登録されている発行元からの証明書だけが、正しいSSL証明書として認められます。

### CAは「信用の連鎖」

CA自体も、より上位のCAから信用を承認されています。「ルート認証局 → 中間認証局 → サイトの証明書」というピラミッド構造で、信用が階層的に成り立っています。

<!-- 図提案: 認証局のピラミッド構造で見る信用の連鎖 | 種別: 構造図 | キャラ: なし | 内容: 3段のピラミッド型ツリー図。最上段=「ルート認証局」(王冠マーク、DigiCert/Let's Encrypt等の例)、ブラウザに最初から信頼登録されている、と注記。中段=「中間認証局」が複数(3〜4個の四角)、ルートから署名の矢印で繋がる。最下段=各Webサイトの証明書(amazon.com、自分のブログ、etc.の枠が10個ほど)、それぞれが中間CAから署名の矢印を受ける。一番下に「ユーザーのブラウザ」のアイコンを置き、サイト訪問時に「中間→ルート」と上に辿って信頼を検証する逆方向の矢印を1本添える。ブラウザが下から上にチェーンを辿ることで「このサイトは信頼できる」と判断する仕組みが、階層図にすると一目で理解できる。本文の「ピラミッド構造」が言葉だけだと抽象的だが、図にすれば証明書の親子関係が空間で見える。 -->


## Let's Encryptが世界を変えた

2015年に登場した「Let's Encrypt」は、無料でSSL証明書を発行する画期的なサービスです。

### Let's Encrypt以前

- SSL証明書は有料（年数千〜数万円）
- 個人サイトは「HTTPSにする必要なし」と妥協
- 中小サイトはHTTP（暗号化なし）が普通

### Let's Encrypt以降

- 無料で誰でも取得可能
- 自動更新の仕組みが整備
- 個人ブログも当たり前にHTTPS化
- 世界のWebサイトのHTTPS化が急加速

「Webの安全性を底上げした」と評される、大きな歴史的出来事です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
無料で証明書もらえる時代になってたんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。Let's Encryptがなかったら、いまだに半分以上のサイトがHTTPだった可能性がある。社会への大きな貢献じゃ。
::

## 証明書の3つのグレード

SSL証明書には、本人確認の厳しさで3段階のグレードがあります。

### DV（ドメイン認証）

- ドメインを所有していることだけを確認
- 自動で発行可能、無料も多い
- Let's Encryptはこれ
- 個人ブログ、小規模サイト向け

### OV（組織認証）

- 法人としての実在性も確認
- 有料、数万円から
- 中規模企業向け

### EV（拡張認証）

- 厳格な審査、書類提出が必要
- 有料、年十数万円〜
- 大企業、金融機関、官公庁向け
- 以前はブラウザに会社名が緑色で表示された

EVは厳格な分、信頼感が高い、というのが業界の位置付けでした。近年はブラウザのUI変更で見た目の差が小さくなり、DVでも十分という流れもあります。

## HTTPSとの関係

HTTPSは「HTTP + SSL/TLS」、つまりHTTP通信をSSL証明書で暗号化したもの。

- **HTTP** 暗号化なし、平文
- **HTTPS** SSL証明書で暗号化済み

「鍵マーク＋https」が表示されていれば、

- 通信が暗号化されている（盗聴防止）
- サイトの身元が確認されている（なりすまし防止）
- 通信内容が改ざんされていない（改ざん防止）

3つの安全が同時に成り立ちます。

### HTTPは絶滅危惧種

- 主要ブラウザは「HTTPは危険」と警告
- HTTPSが事実上の標準
- Googleの検索順位もHTTPS有利
- 2025年現在、Webの95%以上がHTTPS化

「HTTPSは特別」ではなく「HTTPは時代遅れ」、というのが現在の感覚です。

## 詐欺サイトもHTTPSの時代

注意したいのは、「鍵マーク＝安全」ではない、ということ。

- 詐欺サイトも無料SSLを取得できる
- 鍵マーク自体は信頼の絶対基準にならない
- ドメイン名や運営者を併せて確認することが大事

「鍵マークがあるから安心」ではなく、「鍵マークがない時点でアウト」と捉える方が現実的です。

<!-- 図提案: 鍵マーク付きでも詐欺サイトの実例 | 種別: 比較表 | キャラ: なし | 内容: ブラウザのアドレスバー部分を2つ並べる。左「本物」: 鍵マーク+「https://www.amazon.co.jp/」のドメインを緑枠で強調。右「詐欺」: 同じ鍵マーク+「https://www.amaz0n-japan.co.security-xyz.com/」、こちらはドメインを赤枠で強調し、本物そっくりの先頭部分(amaz0n-japan.co)と、本当のドメイン(security-xyz.com)に矢印で「ここが本当の運営者!」と注意書き。両方とも鍵マークがある(=どちらもHTTPS化されている)のがポイント。下に「鍵マークは『通信が暗号化されている』だけ、サイトの信頼性とは別」と注記。本文の警告は文章だけだとピンと来ないが、両方に鍵マークが付いた実画面モックを並べると「鍵マーク=安全」の誤解が即座に解ける。 -->


### 確認すべきこと

- URLのドメイン名が正しいか
- スペルミスがないか
- 公式ブックマークと一致しているか
- 不審な末尾（.xyz、.tkなど）でないか

::character-dialog{character="yui2" emotion="normal" position="left"}
鍵マークがあっても油断できないんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。鍵マークは「最低限の通信路の安全」、相手の信用は別の目で確かめる。
::

## サイトを作る側はどうする

ブログやサイトを始める人は、SSL証明書の設定が必要になります。

- **レンタルサーバー（エックスサーバー、ConoHa等）** Let's Encryptを自動で設定
- **WordPress** プラグインで対応
- **自前運営** certbotコマンドで取得・自動更新
- **Cloudflare** 無料SSLを自動提供

ほとんどのサービスは「数クリックでSSL設定完了」になっており、技術知識がなくても対応できます。

### 更新を忘れずに

Let's Encryptの証明書は90日有効。多くのサービスは自動更新してくれますが、たまに失敗していることも。「鍵マークが急に消えた」「ブラウザに警告が出る」となった時は、更新失敗を疑います。

## まとめ

- SSL証明書はWebサイトの身元証明と通信暗号化を担う
- 鍵マークがSSL有効の印、クリックで詳細を確認可能
- 正確にはTLSだが、慣習で「SSL」と呼ばれる
- Let's Encryptが無料SSL時代を切り開いた
- DV/OV/EVのグレードがある
- 鍵マーク＝絶対安全ではない、ドメインも併せて確認

::character-dialog{character="yui2" emotion="happy" position="left"}
SSL証明書、ただの鍵マークじゃなくて、ちゃんとした身分証だったんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい整理じゃ。仕組みを知れば、毎日のWeb閲覧の安全感が一段深まる。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
これから怪しいサイトでも、鍵マークだけじゃなくドメインも見るようにする。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。封筒の頑丈さと宛先、両方を見る目を持つ人が、ネットの世界で長く安全に過ごせる。
::
