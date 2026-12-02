---
title: "「文字化け」はなぜ起きる？　UTF-8やShift-JISって何の話"
description: 文字コードはコンピューターが文字を数字で表現するためのルール。文字化けの原因、UTF-8が世界標準になった理由、Shift-JISとの違い、CSVやメールで文字化けを防ぐコツを身近な例で解説します。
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
Excelで開いたCSVファイルの日本語が「縺薙ｓ縺ｫ縺｡縺ｯ」って意味不明な記号になってて、全く読めなかったの。文字化けって、なんで今でも起きるんだろう？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
減ってはきておるが、いまだに遭遇するトラブルじゃな。今日は原因と対処を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
「UTF-8」「Shift-JIS」って言葉も聞いたことあるけど、文字化けと関係あるの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それが正体じゃ。仕組みを知れば、化けた時に慌てず対応できるようになる。
::

## 文字コードは「文字を数字に対応させるルール」

コンピューターは0と1の数字しか扱えません。だから「あ」「A」「a」のような文字を、それぞれ決まった数字に対応させて保存・表示します。この「文字と数字の対応表」が文字コード（文字エンコーディング）です。

### 世界中に複数のルールがある

問題は、文字コードが世界中で複数存在していること。

- **ASCII** 英語アルファベットの基本セット
- **Shift-JIS** 日本独自、Windowsで長年使われた
- **EUC-JP** 日本のUnix系で使われた
- **ISO-2022-JP** 主にメールで使われた
- **UTF-8** Unicodeの代表的な実装、いまの世界標準

同じ「あ」という文字も、Shift-JISでは「82A0」、UTF-8では「E38182」というように、数字の表し方が違います。

### 文字化けは「違うルールで読んだ」結果

書く人が「Shift-JISで保存」したファイルを、読む人が「UTF-8で読み込もうとする」と、コンピューターはその数字の並びをUTF-8として解釈できず、変な記号として表示してしまいます。これが文字化けです。

::character-dialog{character="yui2" emotion="surprised" position="left"}
書く側と読む側でルールが違うから化けるんだ。納得。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。同じ「あ」でも、ルールが違えば別の数字。読み手の機械はその数字をどう解くか迷う、という話じゃ。
::

<!-- 図提案: 文字化けが起きる仕組み | 種別: 時系列 | キャラ: なし | 内容: 「『あ』をShift-JISで保存（82A0）」→「UTF-8で読み込もうとする」→「82A0はUTF-8の正しい文字ではない」→「化けた記号として表示」の4段階を矢印でつなぐ -->

## UTF-8が世界の標準になった理由

文字コードの歴史は長く、各国・各時代で違うものが使われてきました。いまはUTF-8が事実上の世界標準として定着しています。

### Unicodeで世界中の文字に統一番号

Unicodeは「世界中の文字すべてに1つずつ番号を振ろう」という壮大な企画。日本語、中国語、アラビア語、ハングル、絵文字、古代文字、すべてに番号が振られています。

### UTF-8はUnicodeの最も人気な実装方法

Unicodeを実際にファイルに保存する方法はいくつかありますが、UTF-8が圧倒的に普及しました。理由は次のような点です。

- **ASCII（英語）と互換性がある** 英語だけのファイルはそのまま読める
- **必要なときだけ多バイトを使う** 効率がよい
- **WebもメールもOSも採用済み** どこへ持っていっても通じる
- どの言語の文字も問題なく扱える

「特別な理由がなければUTF-8」が、今の世界の常識です。

## Shift-JISが今でも見える場面

日本ではShift-JISが長く使われてきたので、いまでも顔を出す場面があります。

- 古いExcelで保存したCSVファイル
- 古い業務ソフトのエクスポート
- 昔のホームページの一部
- 役所や金融機関のレガシーシステム

「最近のアプリで開けない」「日本語だけ化ける」の多くは、こうしたShift-JISのファイルをUTF-8で開こうとして起きています。

ExcelやWindowsもUTF-8への移行を進めていますが、過去のファイルとの互換性のために、まだShift-JISが残り続けています。

## 文字化けに遭ったときの対処

### テキストエディタで開き直す

VSCode、Notepad++、サクラエディタなどのテキストエディタは、ファイルを開きながら文字コードを切り替えられます。「UTF-8で開いたら化けた」→「Shift-JISに切り替え」で読めるケースが多いです。

VSCodeなら画面右下に表示されている文字コードをクリックして「Reopen with Encoding」を選ぶだけです。

### ExcelでCSVを開くときは「データから」

CSVを直接ダブルクリックで開いて文字化けする場合、こちらの手順を使います。

1. Excelを起動
2. データタブ →「テキスト/CSVから」
3. ファイルを選択
4. 文字コードを選ぶ画面で「UTF-8」「Shift-JIS」を試す
5. プレビューで日本語が正しく見える方を選んでインポート

一度この手順を覚えれば、文字化けに悩まされる回数がぐっと減ります。

### BOMの有無を変えてみる

UTF-8には、BOM（バイトオーダーマーク）と呼ばれる小さな目印を頭に付けるかどうかの選択があります。Excelで開くなら「BOM付きUTF-8」で保存すると文字化けしないことが多いです。

### 文字コード変換ツールに頼る

オンラインの文字コード変換ツールを使えば、ファイル自体をUTF-8に変換できます。一度変換してしまえば、その後はどのアプリでも素直に開けるようになります。

::character-dialog{character="yui2" emotion="normal" position="left"}
ExcelでCSVを開くときに「データから」っていう入り口があるの、知らなかった。これだけで助かる場面たくさんありそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よく使う手順じゃ。一度通れば、二度目から悩まなくなる。手が覚えるところまで馴染ませるとよい。
::

## メールでも文字化けは起きる

メールも文字コードが絡む場面のひとつです。

- **古いメール** ISO-2022-JPが主流だった
- **近年のメール** UTF-8が主流
- **HTMLメール** ほぼUTF-8

昔の機種から送られたメールが文字化けするのは、メールソフトが古い文字コードに対応していない、もしくは送信側が指定した文字コードと違う扱いをしたのが原因です。本文は読めるけど件名だけ化ける、というのも、両者の文字コード扱いが微妙に違うときに起きる定番のパターンです。

## これから保存するときの基本

新しくファイルを作るときは、UTF-8で保存しておけば、ほぼ間違いありません。

- **テキストエディタ** UTF-8を選ぶ
- **Excel CSV** 「UTF-8（BOM付き）」で書き出す
- **HTML** `<meta charset="UTF-8">` をheadに書く
- **プログラムコード** UTF-8が現代の標準

「特別な理由がなければUTF-8」を覚えておくだけで、相手と文字化けで揉めることが激減します。

::character-dialog{character="yui2" emotion="surprised" position="left"}
迷ったらUTF-8、って合言葉にしておけばいいんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。判断に迷ったら多数派に乗る、というのが余計なトラブルを避ける道じゃ。
::

## まとめ

- 文字コードは文字と数字の対応表
- 書く側と読む側のルールが違うと文字化けする
- いまはUTF-8が世界の標準
- 日本ではShift-JISが古いシステムで残り続けている
- 文字化けに遭ったらテキストエディタやExcelの「データから」で切り替えて試す
- これから作るファイルはUTF-8で保存

::character-dialog{character="yui2" emotion="happy" position="left"}
文字化け、書く側と読む側でルールが違うと起きる、ってイメージできた。あのCSVも、Excelで「データから」で開いてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい姿勢じゃ。仕組みが分かれば、化けた画面を見ても慌てぬ。次に同じことが起きたとき、お主はもう困らなくなっておる。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
今日からファイル保存はUTF-8で統一する。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それで世界中の相手に通じるファイルが残せる。地味じゃが大切な習慣じゃ。
::
