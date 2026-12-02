---
title: "プログラミングの「関数」って何の役割？　同じ仕事をまとめる小さな機械"
description: 関数は同じ処理をまとめて何度でも呼び出せる仕組み。なぜ使うのか、基本の書き方、いい関数の条件、現実の例えで学ぶ初心者向けの解説です。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - ソフトウェア
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/e_hue:300/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
プログラミング入門書を読んでたら「関数」って言葉が、最初の方からずっと出てくるの。これって何のことなんだろう？数学の関数とは違う気がする。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
名前は似ておるが、ちょっと別物じゃな。プログラミングの「関数」は、同じ仕事をまとめて何度でも呼べるようにした道具じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
道具？　数学の「y=ax+b」みたいなのとは違うの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
仕組みは近いが、現場では「処理をまとめる箱」として使う場面のほうが多い。今日はその発想を見ていこう。
::

## 関数は同じ処理をまとめて何度でも呼び出せる仕組み

関数（function）は、何度も使う処理をひとまとめにして、名前を付けて呼び出せるようにしたものです。

### 自販機で例えると

<!-- 図提案: 関数の自販機メタファー断面図 | 種別: 構造図 | キャラ: なし | 内容: 自販機のイラストを左から右への流れで描く。左の投入口に「引数（a, b）＝3と5」のコインが入る矢印、中央の自販機本体は半透明で内部に「return a + b」の処理が見える、右の取り出し口から「戻り値＝8」の缶ジュースが出てくる。本体の周りに「中身は知らなくてよい」のフキダシ。下に対応するコード「function add(a, b) { return a + b; }」と「add(3, 5) → 8」を並置。関数の「入力→処理→出力」が物理的な自販機の動きとして直感化される -->

関数のイメージは、自販機がぴったりです。

- お金を入れる、ボタンを押す（入力）
- 中で決まった処理が動く
- 商品が出てくる（出力）

中で何が起きているかを呼ぶ側は知らなくてよくて、入力と出力だけ意識すれば使える。これが関数の基本構造です。

### コードで書くと

```javascript
function add(a, b) {  // 関数定義
    return a + b;
}

add(3, 5);  // 関数呼び出し、結果は 8
```

- **`function add(a, b)`** 関数の名前と入力（引数）
- **`return a + b`** 処理結果を返す（戻り値）
- **`add(3, 5)`** 別の場所から呼び出す

一度書けば、何度でも呼べる。これが**関数を作る最大のメリット**です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
中身を知らなくても使える、っていうのが自販機っぽいね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。「中身を隠す」という考え方が、ソフトを大きく育てる土台になっておる。
::

## なぜ関数を使うのか

同じ処理を何度も書く代わりに、関数にまとめると次のメリットがあります。

### 重複を避ける

税込価格を計算する処理を、関数にしておけば、何百回でも `taxIncluded(price)` の1行で済みます。同じコードをコピペすると、後から税率が変わったとき全部直す羽目になります。

### 名前で意図を伝える

`calculatePriceWithTax(price)` という名前が付いていれば、コードを読む人は中身を見なくても「税込価格を出している」と分かります。コード自体がドキュメントになります。

### 修正の影響を局所化できる

関数の中身を直せば、その関数を使っている全ての場所に変更が反映されます。あちこちのコードを書き換える必要がない。

### テストしやすい

「この関数に1を渡したら2が返るか」のような確認テストが書きやすくなります。バグの発見が早まります。

## 基本の書き方

JavaScriptで例を見ます。書き方は言語ごとに違いますが、考え方は共通です。

### 基本形

```javascript
function 関数名(引数) {
    // 処理
    return 戻り値;
}
```

### 引数なし・戻り値なしの関数

```javascript
function greet() {
    console.log("こんにちは！");
}

greet();  // "こんにちは！" と表示
```

### 引数を受け取る関数

```javascript
function greetWithName(name) {
    console.log(`こんにちは、${name}さん！`);
}

greetWithName("yui");  // "こんにちは、yuiさん！"
```

### 戻り値を返す関数

```javascript
function multiply(a, b) {
    return a * b;
}

let result = multiply(4, 5);  // result は 20
```

**入力 → 処理 → 出力**の枠組みは、すべての関数で共通です。

## いい関数の条件

経験を積んだ人が大事にする、関数を書くときの目安。

- 1つの関数で1つの仕事に絞る
- 名前は動詞から始める（calculate、get、save、fetchなど）
- 引数は3個までを目標に、増えたらオブジェクトで渡す
- 副作用を最小限に（外の変数を勝手に変えない）
- 失敗したときに何が起きるかを明確に

特に大事なのが**1関数1仕事**。これを守るだけで、後から読み返したときの理解しやすさが大きく変わります。

### 悪い例

```javascript
function doStuff(data) {
    // データ取得、加工、保存、メール送信を全部1つの関数で
}
```

何でもやる関数は、テストも修正も難しい。何かが壊れたとき、原因を見つけるのに時間がかかります。

### 良い例

```javascript
function fetchUserData(userId) { /* ... */ }
function transformData(data) { /* ... */ }
function saveResult(result) { /* ... */ }
function sendNotification(user) { /* ... */ }
```

役割を分けると、それぞれが小さく分かりやすい。組み合わせて使えば、複雑な処理も読みやすくなります。

::character-dialog{character="yui2" emotion="normal" position="left"}
1関数1仕事、っていうの、家事とかでも同じ感覚かも。「全部いっぺんに」やろうとすると失敗するの。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい喩えじゃ。料理、洗濯、片付けを混ぜると失敗するように、コードも分けて流すのが結局効率がよい。
::

## 関数の名前は思った以上に大事

関数名は、後から読む人へのメッセージです。

### 良い名前

- **`calculateTax(price)`** 税を計算する、と一目で分かる
- **`fetchUserById(id)`** ユーザーを取ってくる
- **`validateEmail(email)`** メールアドレスを検証する

### 悪い名前

- **`doStuff()`** 何をする？
- **`handle()`** 何を扱う？
- **`temp()`** 一時的だが、いつまで残るか不明

「英語が苦手だから日本語の変数名で...」と思っても、現代の開発現場ではほぼ英語が標準。短いカタコトでもいいので、英語の動詞 + 名詞で書いてみるのが上達への近道です。

## 言語ごとの関数の呼び方

- **JavaScript** function、メソッド、アロー関数
- **Python** def
- **Ruby** def
- **Java、C#** メソッド（クラスの中の関数）
- **Go** func

呼び方は微妙に違いますが、**処理をまとめて呼べる単位**という考え方は共通です。

## アロー関数や無名関数

JavaScriptには、関数の書き方がいくつかあります。

```javascript
// 通常の関数
function add(a, b) { return a + b; }

// アロー関数
const add = (a, b) => a + b;

// 関数の中で関数を作る（無名関数）
[1, 2, 3].map(x => x * 2);  // [2, 4, 6]
```

ここまでは入門の範囲では深入りしなくてもOK。「関数は変数に入れられる」「処理を引数として渡せる」というのが、JavaScriptや関数型プログラミングの特徴です。

## 日常で使える関数の感覚

プログラミング以外でも関数の発想は応用できます。

- 「税込価格を計算する」を頭の中で1つの工程として持っておく
- 「メールを送る」「コーヒーを淹れる」を分けて手順化する
- 同じ作業が3回出てきたら、手順をまとめる

**繰り返す処理は1つの単位にまとめる**というのは、コードでも生活でも効く考え方です。

## まとめ

- 関数は同じ処理をまとめて何度でも呼び出せる仕組み
- 入力（引数）、処理、出力（戻り値）の3点セット
- 自販機のように、中身を知らなくても使える
- 重複を避け、意図を伝え、修正を楽にする
- いい関数は1つの仕事に絞り、動詞名で表す
- 関数の発想は、コード以外の生活にも応用できる

::character-dialog{character="yui2" emotion="happy" position="left"}
関数、難しい言葉だと思ってたけど、自販機のたとえで一気に親しみが湧いた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい受け止めじゃ。仕組みを見るより、まず喩えで掴む。あとは触りながら身につけていけばよい。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
家計簿の計算、関数で書いてみよう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
身近なものを関数化する、それが上達の近道じゃ。書いては触り、を繰り返すうちに手に馴染んでいく。
::
