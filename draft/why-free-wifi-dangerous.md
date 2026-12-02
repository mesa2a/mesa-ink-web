---
title: "「無料Wi-Fi」って本当に危ない？　カフェで使う時の注意点"
description: 無料Wi-Fiは通信盗聴・偽スポット・マルウェアなどの危険がある。HTTPSやVPNでの対策、銀行アプリは避ける、偽Wi-Fiの見抜き方、テザリングという選択肢を初心者向けに解説します。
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
カフェで無料Wi-Fi使ってたら、友達に「危ないよ」って言われたの。本当に？　みんな使ってるじゃない。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
リスクがあるのは本当じゃ。今日は無料Wi-Fiの危険と、安全な使い方を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
具体的に何が危ないんだろう？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
盗聴、偽スポット、マルウェアなど多種多様じゃ。読み終わるころに、安全な使い方が分かるはずじゃ。
::

## 無料Wi-Fiの主なリスク

無料Wi-Fi（公衆Wi-Fi）は、便利な反面、複数のセキュリティリスクがあります。

### 主なリスク

- 通信の盗聴（他人に見られる）
- 偽Wi-Fiスポット（なりすまし）
- マルウェア感染
- 個人情報漏洩
- アカウント乗っ取り

### よく提供される場所

- カフェ（スターバックス、ドトールなど）
- 駅、空港
- ホテル
- ファストフード
- ショッピングモール
- 公共施設

### 「誰でも繋げる」がリスクの原因

- パスワードがない、または公開されている
- 同じネットワーク上に何百人もいる
- その中に攻撃者がいる可能性

「無料の便利さと引き換えに、リスクがある」というのが現実です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
便利だけど、こんなにリスクあるんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。「無料」には理由がある。注意して使うべきじゃ。
::

## 具体的な危険

### 通信の盗聴

- 同じWi-Fiに繋いだ他人が通信を盗み見できる
- 暗号化されていない通信は丸見え
- 専用ツールで簡単にできる

### 偽Wi-Fiスポット（Evil Twin Attack）

- 店名を真似た偽Wi-Fiを設置
- 「Starbucks_Free_WiFi」のすぐ隣に「Starbucks-FreeWiFi」
- 接続すると犯人のサーバー経由
- 全通信が監視される

<!-- 図提案: カフェ店内の本物Wi-Fiと偽Wi-Fi並列画面 | 種別: 構造図 | キャラ: なし | 内容: スマホのWi-Fi選択画面モックアップ。店内のカフェ風景イラストを背景に、Wi-Fi一覧画面が前面に表示。リストに紛らわしい複数のSSIDが並ぶ: 「Starbucks_Free_WiFi(本物・緑チェック)」「Starbucks-FreeWiFi(偽・赤×)」「Starbucks_FreeWiFi_2(偽・赤×)」「STARBUCKS_FREE(偽・赤×)」「Free_WiFi(怪しい・黄)」など、ハイフン/アンダースコア/大文字小文字の微差を強調表示。本物の隣に攻撃者のノートPCアイコンを置き、偽Wi-Fiから「あなたの通信」が攻撃者へ吸い込まれる矢印。文字の微差は実例を見せないと読者が判別できない -->


### 中間者攻撃

- 通信の間に犯人が割り込む
- 読み取り・改ざんが可能
- HTTPS でない通信が特に危険

### マルウェア配信

- 接続時にマルウェアを自動ダウンロード
- バックグラウンドで感染
- 長期的な被害

### DNS書き換え

- 正規サイトにアクセスのつもりが偽サイトへ
- 本物そっくりの偽ページ
- 個人情報を入力してしまう

### セッションハイジャック

- ログイン中の認証情報を盗む
- アカウント乗っ取り
- パスワード変更されると取り戻し困難

「外の Wi-Fi は戦場」、これが業界の認識です。

## HTTPSの重要性

無料Wi-Fiの危険を大きく減らすのが「HTTPS」。

### HTTPSの効果

- 通信が暗号化される
- 盗聴されても中身は読めない
- 基本的な防御として強力

### HTTPはダメ

- 暗号化されていない平文通信
- 盗聴で全て読まれる
- パスワードも丸見え

### 鍵マーク確認の習慣

- ブラウザのアドレスバーの鍵マーク
- 鍵マークがあればHTTPS、なければHTTP
- 無料Wi-Fi利用時は必ず確認

### 現代はほぼHTTPS

- 大手サイトはHTTPS化済み
- Googleが「HTTPSでないと警告」を始めた
- HTTPの方が珍しい時代に

### HTTPSでも完璧ではない

- 偽の証明書を使った偽装
- 証明書エラーが出たらアクセス中止
- 過信は禁物

「鍵マークがある＝最低限の安全、ない＝危険」というのが目安です。

## VPNで強力な対策

VPN（Virtual Private Network）が無料Wi-Fi対策の決定打。

### VPNの効果

- Wi-Fi上の全通信を暗号化
- 盗聴されても解読不能
- 偽Wi-Fiの影響も大幅に軽減
- 通信全体がトンネルで包まれる

### 主要な有料VPN

- **ExpressVPN** 高品質、世界中にサーバー
- **NordVPN** 機能豊富、コスパ良
- **Surfshark** 同時接続無制限
- **Proton VPN** プライバシー重視
- 月額数百円〜千円程度

### 無料VPNは要注意

- 通信ログを売っているサービスあり
- マルウェア混入の事例
- 「無料セキュリティ」は信用しない

### 設定は簡単

- アプリをインストール
- 接続ボタンを1つ押すだけ
- 初心者でも難しくない

「月数百円で外出時の通信安全を買う」が、現代の合理的な選択です。

::character-dialog{character="yui2" emotion="normal" position="left"}
VPN、月数百円なら安いね。検討してみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。外出時の通信をまとめて安全にできる。投資対効果が抜群じゃ。
::

## 安全に使う8つのルール

### 1. 重要操作は避ける

- 銀行取引、ATM操作
- クレジットカード入力
- パスワード入力を伴うログイン
- これらは自宅のWi-Fi、または4G/5Gで

### 2. HTTPS確認

- アドレスバーの鍵マークを毎回確認
- 鍵マークないサイトは入力しない

### 3. 公式アプリを使う

- ブラウザより公式アプリの方が安全
- アプリ独自の暗号化
- 銀行・SNSは公式アプリで

### 4. VPNを使う

- 無料Wi-Fi利用時はVPNオン
- 通信を暗号化して保護

### 5. ファイル共有設定をオフ

- PCの「ファイル共有」を必ずオフ
- 他人から覗かれない設定

### 6. 2段階認証を有効化

- 万一漏洩しても、追加防御で守れる
- メイン対策の補強

### 7. 使い終わったらWi-Fiオフ

- 自動再接続設定に注意
- 不要な時はWi-Fiオフ

### 8. 怪しいWi-Fiに接続しない

- 不明なSSIDは避ける
- 店員にWi-Fi名を確認
- 「Free」だけのシンプル名は警戒

## 偽Wi-Fiを見抜く

「Evil Twin（邪悪な双子）」と呼ばれる偽Wi-Fi攻撃を避ける方法。

### 怪しいサイン

- 店名が微妙に違う
- 「Free」「FreeWiFi」だけのシンプル名
- パスワードなしですぐ繋がる
- 接続後のログイン画面が怪しい
- HTTPSの証明書エラーが出る

### 確認方法

- 店員にWi-Fi名を直接聞く
- 店内のWi-Fi案内を確認
- レシートにSSIDが書いてあることも
- 公式アカウントで名前を確認

### よくある偽パターン

- 「Free_WiFi_Cafe」と「Cafe_FreeWiFi」
- 「Starbucks_Free」と「Starbucks-Free」
- 大文字・小文字違い

### 安全な選択

- 確信が持てないWi-Fiは使わない
- 4G/5Gのデータ通信で代用
- 急がない用事は自宅まで持ち帰る

「ちょっと面倒でも確認、それが自衛」が鉄則です。

## カフェの正規Wi-Fiでも油断禁物

「正規のWi-Fiなら安全」と思いがちですが、リスクは残ります。

### 同じWi-Fiの他人が脅威

- スターバックス公式Wi-Fiでも、繋いでいる他人が攻撃者の可能性
- 同じネットワーク内での盗聴は可能
- VPNなしでは防げない

### 店側がハッキングされる場合

- Wi-Fiルーターが侵害されると全顧客が被害
- 店側の管理ミスでも個人が痛い目に
- どの店も100%安全はない

### ログが残る可能性

- 接続記録、閲覧履歴
- プライバシーの懸念
- 店側のポリシー次第

「正規Wi-Fi＋追加対策」が現代の合理的なやり方です。

## モバイル回線・テザリングという選択

「無料Wi-Fiを使わない」というのも有効。

### モバイル回線（4G/5G）

- キャリアの暗号化で守られる
- 個人専用回線、他人と共有しない
- 比較的安全

### テザリング

- スマホをWi-Fi親機に
- PCをスマホ経由で接続
- 自分専用Wi-Fi

### 大容量プランなら気にしない

- 20GB、無制限プランが主流
- 動画以外なら容量に余裕
- 「Wi-Fi探さなくて済む」が最大の利点

### 動画ストリーミングだけ注意

- テザリングで動画は容量大
- テキスト・SNS中心なら問題なし

「個人専用Wi-Fi＝最強の対策」、これがテザリングの本質です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
正規のカフェWi-Fiでも、油断できないんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。外のWi-Fiは家のWi-Fiより、常に警戒モードで使うべきじゃ。
::

## まとめ

- 無料Wi-Fiは盗聴・偽スポット・マルウェアなど多数の危険
- HTTPS確認は最低限の対策
- VPNが最も強力な対策、月数百円の価値あり
- 銀行・カード・パスワード入力は無料Wi-Fiで避ける
- 偽Wi-Fi（Evil Twin）は名前確認で見抜く
- 正規Wi-Fiでも油断禁物、追加対策必須
- テザリングは最強の代替手段

::character-dialog{character="yui2" emotion="happy" position="left"}
カフェのWi-Fiで銀行アプリ開いたことある…。これからは絶対やらない。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい姿勢じゃ。便利さと安全のバランスを取れる人が、賢い使い手じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
VPNとテザリング、両方検討してみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。月数百円の投資で、外出時の安全が買える。価値ある選択じゃ。
::
