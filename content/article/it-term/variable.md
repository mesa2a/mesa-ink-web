---
title: "プログラミングの「変数」って何？　名前を付けて値を入れる箱"
description: 変数はプログラムが扱う値に名前を付けて保存する仕組み。なぜ箱に例えられるか、宣言と代入の違い、命名のコツ、初心者がつまずきやすい型と再代入を、Excel関数との対比で初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - プログラミング
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/e_hue:210/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
プログラミングの入門書を読んでたら、最初の方に「変数」って出てきたの。「値に名前を付ける」みたいな説明だったけど、いまいちピンと来なくて。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
プログラミングの最も基本的な概念じゃ。今日は変数の正体を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
変数って、数学で「x=5」みたいに使うやつとは違うの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
似ているが、少し意味が違う。プログラミングの変数は「値を入れておく箱」と考えると分かりやすい。
::

## 変数は「名前を付けて値を入れる箱」

変数（variable）は、プログラムの中で値を一時的に保存しておくための、名前付きの入れ物です。

### 基本のイメージ

```
箱の名前はage
箱の中身は25
```

「age」という名前の箱に「25」という値を入れる。これが変数の基本イメージ。

<!-- 図提案: 変数=ラベル付きの箱メタファー図解 | 種別: 構造図 | キャラ: なし | 内容: 棚に並んだ3つの段ボール箱のイラスト。各箱の前面に大きなラベルが貼ってある。①ラベル「age」=箱の中に数字カード「25」が入っている。②ラベル「name」=箱の中に紙片「山田」。③ラベル「price」=箱の中に「1000」。下の段に「score」の箱があり、中身が「0→10→30」と矢印で変化していく様子(中身が後から書き換わる例)。棚の壁に「変数=名前付きの入れ物」と注釈。プログラマーが棚から「ageの箱を取り出して中身を見る」「scoreの箱の中身を新しい数字に入れ替える」操作をしているような小さな矢印を添える。本文の「箱」メタファーは既知だが、図にすると「ラベル(名前)と中身(値)の分離」が物理的に見えて、なぜ後から中身を変えられるかが直感化される。 -->


### コードでの書き方

```python
age = 25
name = "山田"
price = 1000
```

「変数名 ＝ 値」で、変数に値を入れる（代入する）。

### なぜ「箱」と例えられるか

- 名前で参照できる
- 中身を出し入れできる
- 中身を後から変えられる
- プログラムの色んな所から使える

「数字や文字を直接書くより、名前を付けた方がプログラムが読みやすい」というのが最大の利点。

::character-dialog{character="yui2" emotion="surprised" position="left"}
箱に名前を付ける感じだね。中身を変えられるのも便利そう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。値そのものではなく、値を指す名前で操作できる。これが変数の本質じゃ。
::

## 変数を使う3つのメリット

### 1. 同じ値を何回も使える

```python
税率 = 0.10
価格1 = 1000 * (1 + 税率)
価格2 = 2000 * (1 + 税率)
価格3 = 3000 * (1 + 税率)
```

「0.10」を3回書く代わりに「税率」と書く。後で税率が変わっても、1行直すだけ。

### 2. プログラムが読みやすい

```python
# 悪い例（数字だけ）
result = 1500 * 0.08 + 1500

# 良い例（変数で意味を付ける）
price = 1500
tax_rate = 0.08
result = price * tax_rate + price
```

「何の計算をしているか」が、名前から伝わる。

### 3. 値を後から変えられる

```python
score = 0           # 最初は0点
score = score + 10  # 10点ゲット
score = score + 20  # さらに20点
print(score)        # 30点
```

スコアを少しずつ増やす、設定値を更新する、など値の変化を表現できる。

## 宣言と代入の違い

### 宣言　箱を作る

「これから〇〇という名前の箱を使うよ」と宣言する。

```javascript
let age;        // ageという箱を作る
```

### 代入　箱に値を入れる

```javascript
age = 25;       // ageの箱に25を入れる
```

### 宣言＋代入を一気に

```javascript
let age = 25;   // ageの箱を作って、25を入れる
```

宣言と代入を同時に行うのが普通です。

### 言語ごとの違い

- **Python** `age = 25`（宣言不要）
- **JavaScript** `let age = 25;`、`const age = 25;`
- **Java** `int age = 25;`（型も指定）
- **C言語** `int age = 25;`

言語によって書き方が違うが、本質は同じというのが変数です。

## 命名のコツ

変数名の付け方は、プログラムの読みやすさを大きく左右します。

### 良い変数名

- `userName`（ユーザー名と分かる）
- `totalPrice`（合計金額と分かる）
- `isLoggedIn`（ログイン状態と分かる）

### 悪い変数名

- `a`、`x`、`temp`（何のことか不明）
- `data`（漠然としすぎ）
- `aaa`（適当すぎ）

### 命名のルール

- 中身が想像できる名前
- 英語で意味のある単語
- 単純すぎず、長すぎず
- チームで一貫したスタイル（camelCase、snake_caseなど）

「3ヶ月後の自分が読んで分かる名前」を意識すると、後で困りません。

::character-dialog{character="yui2" emotion="normal" position="left"}
変数名で意味が伝わるって、書く人だけじゃなくて読む人にも優しいんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。コードは書く時間より読まれる時間の方がずっと長い。読みやすさは命じゃ。
::

## Excel関数との比較

変数の感覚は、Excelの「セル参照」に近いです。

### Excelの場合

- A1セルに「100」を入れる
- B1セルに「=A1*1.1」と書く（A1の1.1倍）
- A1の値を変えると、B1も自動的に変わる

### プログラミングの場合

```python
price = 100
total = price * 1.1
print(total)  # 110
```

セル名 ≒ 変数名、セルの中身 ≒ 変数の値、と思うと、感覚が掴みやすい。

### Excelに馴染んだ人へ

- 名前付きセルを使うイメージ
- 「=B1+C1」より「=売上+利益」が読みやすいのと同じ
- プログラミングも「a+b」より「sales+profit」が読みやすい

## 初心者がつまずく所

### 型（タイプ）

変数には「数字用」「文字用」「真偽値用」などの種類（型）があります。

- **数値型** 5, 3.14
- **文字列型** 「山田」、"hello"
- **真偽値型** true / false（はい/いいえ）
- **配列** 複数の値をまとめたもの

```python
age = 25        # 数値
name = "山田"   # 文字列
is_admin = True # 真偽値
```

### 「型エラー」でつまずく

```python
age = 25
name = "山田"
result = age + name  # エラー！数字と文字は足せない
```

「文字列と数字は足せない」など、型が合わないとエラー。Pythonのような動的型付け言語では、実行時に発覚することが多い。

### 同じ名前で違う値

```python
x = 5
x = "hello"   # 同じxに違う型を入れる（言語による）
```

言語によっては許される、許されない、と挙動が違います。

### スコープ（変数の有効範囲）

```python
def func():
    x = 10    # 関数の中だけ有効

print(x)      # エラー！外からは見えない
```

変数がどこから使えるかのルールがあり、初心者がよくハマる罠です。

## 定数　変えたくない値

「変えたくない値」のための「定数」もあります。

### 定数の例

```javascript
const PI = 3.14159;
const MAX_USERS = 100;
const COMPANY_NAME = "ABC社";
```

`const` で宣言すると、後から値を変えられなくなる。

### 定数を使うメリット

- 「ここは変えちゃいけない」と明確
- 後で値を変えやすい（1箇所修正で済む）
- 大文字＋アンダースコアで定数と分かる慣習

「変更されない値」「設定値」「魔法の数字」は、定数にすると保守性が上がります。

## まとめ

- 変数は値に名前を付けて保存する箱
- 宣言（箱を作る）と代入（箱に値を入れる）が基本
- 同じ値を何回も使える、読みやすい、後で変えられる
- Excelのセル参照と感覚は近い
- 良い変数名は中身が想像できる名前
- 型エラー・スコープなど初心者がつまずく所もある
- 変えたくない値は「定数」で守る

::character-dialog{character="yui2" emotion="happy" position="left"}
変数って、ただの「x=5」じゃなくて、プログラムの中で値を整理する仕組みなんだね。Excelのセルと似てるのは分かりやすかった。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい整理じゃ。プログラミングはこの「名前を付ける」を積み重ねて作っていく。基本中の基本じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
変数の名前付け、ちゃんと意味のある単語にしようね。a, b, cにしないようにする。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。半年後の自分が困らぬ名前を付ける。それがプログラマの心得じゃ。
::
