---
title: "「JSON」って何のデータ形式？　Webサービス同士の共通の話し言葉"
description: JSONはWebサービス間でデータをやり取りする軽量な形式。キーと値のペアという基本構造、XMLとの違い、APIで標準になった理由、初心者でも読めるサンプルを身近な例で解説します。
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
プログラミング系のニュースに「JSONで返す」「JSONをパースする」って言葉、よく出てくるの。なんとなく分かるけど、ちゃんとは分かってない気がして。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
Web開発で日々使われるデータ形式じゃ。今日はその正体を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
プログラマーじゃない私には関係ない話？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
意外と関係ある。設定ファイルや拡張機能、アプリ連携で顔を出す。読み終わるころには、開発者の話が一段読みやすくなるはずじゃ。
::

## JSONは「データを文字で表す軽量な形式」

JSON（ジェイソン）は JavaScript Object Notation の略。データを構造化して、人にもコンピューターにも分かりやすい文字列で表す形式です。

### Webの共通語

- アプリとサーバーの間のデータ受け渡し
- 異なる言語のシステム同士をつなぐ橋
- ほぼすべてのプログラミング言語で読み書きできる
- APIとの通信で事実上の標準

「Webサービス同士が話す共通の言葉」が、JSONの役割です。

### 由来はJavaScript

名前にJavaScriptが入っていますが、いまではJavaScript以外の言語でも普通に使われます。出自はJavaScriptのオブジェクト記法、だけど現在はもう独立した形式、と思っておけばOKです。

## 基本構造

JSONは「キー（名前）と値のペア」を集めた構造です。

### 簡単な例

```json
{
  "名前": "山田太郎",
  "年齢": 28,
  "メール": "yamada@example.com"
}
```

### 各要素の見方

- **`{` と `}` ** オブジェクト（ひとつのデータの塊）を囲む
- **`"名前"` ** キー（項目名）、ダブルクォートで囲むのが必須
- **`:` ** キーと値の間
- **`,` ** 要素の区切り
- **`"山田太郎"` ** 文字列の値
- **`28` ** 数値の値

「辞書」「住所録」のような感覚で読めます。

### 配列も書ける

```json
{
  "名前": "山田太郎",
  "趣味": ["読書", "映画", "ジョギング"]
}
```

`[` と `]` で囲んで、複数の値を並べます。

### 入れ子もできる

```json
{
  "名前": "山田太郎",
  "住所": {
    "都道府県": "東京都",
    "市区町村": "千代田区"
  }
}
```

オブジェクトの中にオブジェクトを入れれば、複雑な構造も表現できます。

<!-- 図提案: JSONの構文要素を色分けラベルで解説 | 種別: 構造図 | キャラ: なし | 内容: 入れ子のあるJSONサンプル(名前・年齢・趣味配列・住所オブジェクト)を中央に大きく等幅フォントで表示。各構文要素に色違いの引き出し線でラベルを付ける。波括弧{}=「オブジェクトの囲み」(青)、角括弧[]=「配列の囲み」(緑)、ダブルクォート"..."=「キーまたは文字列値」(オレンジ)、コロン:=「キーと値の区切り」(紫)、カンマ,=「要素の区切り」(赤)、入れ子の住所オブジェクトを波線で囲み「オブジェクト in オブジェクト」と示す。本文では構文要素を箇条書きで説明しているが、実コード上のどこを指しているか視覚的に対応付けないと初心者は混乱する。書式サンプルへの直接アノテーションが説明の核。 -->


::character-dialog{character="yui2" emotion="surprised" position="left"}
意外と読みやすい。これなら何が書いてあるかは分かる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。人間にも読みやすい、というのがJSONの大事な特徴じゃ。
::

## 使える値の型

JSONで使える値は、シンプルに6種類です。

- **文字列** `"こんにちは"`（ダブルクォート必須）
- **数値** `42`、`3.14`
- **真偽値** `true`、`false`
- **null** `null`（値なし）
- **オブジェクト** `{ ... }`
- **配列** `[ ... ]`

この組み合わせで、ほぼすべてのデータが表現できます。

## APIの世界でJSONが大活躍

JSONがいちばん使われているのが、APIによるデータのやり取りです。

### よくあるやり取り

1. アプリが「ユーザー情報をください」とサーバーにリクエスト
2. サーバーがJSON形式でデータを返す

```json
{
  "id": 1234,
  "name": "山田太郎",
  "email": "yamada@example.com",
  "registered_at": "2024-01-15"
}
```

3. アプリが受け取って、画面に表示

X（旧Twitter）、Instagram、Google、Amazonなどの公開APIも、ほとんどがJSONでデータを返します。「Webサービス連携の標準」と呼んで差し支えありません。

## XMLとの違い

JSONの前は、XMLという形式がよく使われていました。

### XMLの例

```xml
<user>
  <name>山田太郎</name>
  <age>28</age>
  <email>yamada@example.com</email>
</user>
```

タグで囲む、HTMLに似た形です。

### JSONが好まれる理由

- 書く文字数が少なく、データ量が小さい
- 人間が見て分かりやすい
- JavaScriptでそのまま読み込める
- 解析（パース）が速い

XMLからJSONへの主役交代は、ここ10年ほどで一気に進みました。重い処理を軽くしたい、というWebの要求にちょうど合っていたのが大きいです。

::character-dialog{character="yui2" emotion="normal" position="left"}
XMLって最近聞かないと思ったら、JSONに置き換わってたんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。世代交代の真っ最中というより、もうJSONが主役、というところまで進んでおる。
::

## JSONファイルと拡張子

JSONで書かれたファイルは `.json` という拡張子を使います。

### よく出会うファイル

- **`package.json` ** Node.jsプロジェクトの管理ファイル
- **`tsconfig.json` ** TypeScriptの設定
- **`settings.json` ** VSCodeの設定
- **`manifest.json` ** 拡張機能の設定
- アプリの設定ファイル全般

プログラミングを始めると、自然と毎日触ることになります。

## ブラウザでも見られる

ブラウザでJSONファイルのURLを直接開くと、中身が表示されます。

- Chrome、Firefox、Edge、Safariのいずれも対応
- 「JSON Viewer」「JSON Formatter」のブラウザ拡張を入れると、整形されてさらに見やすく
- VSCodeでも自動整形できる

「JSONが読めるブラウザ」「JSONを整える拡張」を一度入れておくと、開発者の世界が見えやすくなります。

## 書く時によくあるエラー

JSONは書き方に厳密で、ちょっとしたミスでパースエラーが出ます。

### ダブルクォートのみ

```
NG: { 'name': 'yamada' }
OK: { "name": "yamada" }
```

シングルクォートは使えません。

### 末尾のカンマ禁止

```
NG: { "a": 1, "b": 2, }
OK: { "a": 1, "b": 2 }
```

最後の要素の後にカンマを付けないこと。プログラミング言語によっては許される構文なので、混同しやすい部分です。

### コメントは書けない

```
NG: { "a": 1 } // ここはコメント
```

JSONにはコメント機能がありません。JavaScriptと違って `//` や `/* */` は使えない。設定ファイルでコメントを書きたい場合は、JSON5やYAMLなど別形式を選びます。

### 文字エスケープ

文字列の中にダブルクォートや改行を入れたいときは、`\"` や `\n` でエスケープします。

### 助けてくれるツール

- **JSONLint** 構文チェックの定番
- **JSON Formatter** 整形と検証
- **VSCode** 保存時に自動整形・エラー表示
- **Prettier** プロジェクト全体の整形

「エディタかツールに任せる」のが現代の作法。手で書いて手でチェック、はやらなくて済みます。

## 個人で触れる場面

「プログラマーじゃないけどJSONに出会う」場面も増えてきています。

- VSCodeのsettings.jsonをいじる
- ブラウザ拡張のmanifest.json
- WordPressのテーマ設定
- DiscordやSlackのBot設定
- 各種データのエクスポート（家計簿アプリのバックアップなど）

「いま開いた設定ファイルがJSONかどうか」「波括弧があるか」を見れば、すぐに見分けられるようになります。

## YAMLなど他の選択肢

JSONと並んで使われるデータ形式に、YAML（ヤムル）があります。

### YAMLの例

```yaml
name: 山田太郎
age: 28
email: yamada@example.com
```

- インデントで構造を表す
- 人間に読みやすい
- 設定ファイルでよく使われる
- コメントが書ける

「JSONは機械間通信」「YAMLは設定ファイル」と、ざっくり住み分けがあります。両方触れるようになると、技術文書の理解が一段深まります。

::character-dialog{character="yui2" emotion="normal" position="left"}
YAMLも読みやすそう。両方知っておけば、いろんな場面で対応できそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。データ形式の引き出しを持っておくと、新しい技術に出会ったときに焦らぬ。
::

## まとめ

- JSONはWebサービス間でデータをやり取りする軽量な形式
- キーと値のペア、配列、入れ子で表現する
- 文字列・数値・真偽値・null・オブジェクト・配列の6種類
- APIで事実上の標準として使われている
- XMLより短く読みやすく、JavaScriptと相性がよい
- 設定ファイルや個人ツールでもよく出会う

::character-dialog{character="yui2" emotion="happy" position="left"}
JSONって、Webの共通語だったんだね。今度好きなサービスの公開APIドキュメントを覗いてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい好奇心じゃ。多くのサービスが公開ドキュメントにJSON例を載せておる。技術の世界の入口を覗くよい遊びになる。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
VSCodeの設定ファイルも、これからは「JSONだ」って思って触る。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。仕組みを知ると、設定もただの呪文ではなく、意味のある文字列に見えてくる。
::
