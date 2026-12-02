---
title: "関数の「引数」と「戻り値」って何？　データを渡して受け取る仕組み"
description: 関数は引数で値を受け取り、戻り値で結果を返す。自販機の例で理解し、複数引数・デフォルト引数・戻り値なしの違い、関数を上手に書くコツを初心者向けに具体例で解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - ソフトウェア
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
プログラミングの本を読んでたら、「引数」「戻り値」って言葉が出てきたの。関数に何かを渡して、何かが返ってくる、までは分かったんだけど、もうちょっと中身を知りたい。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
プログラミングの土台にあたる仕組みじゃ。今日は引数と戻り値を、身近な例から見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
イメージしやすい例だと、何かに置き換えられる？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
自販機がぴったりじゃ。お金とボタンを渡すと、商品が出てくる。あれが引数と戻り値そのものなのじゃ。
::

## 引数と戻り値は「関数への入力と出力」

引数（Argument）は関数に渡す値、戻り値（Return Value）は関数から返ってくる値です。関数を「入力 → 処理 → 出力」の小さな工場と考えると、入力が引数、出力が戻り値にあたります。

```javascript
function add(a, b) {  // a, b が引数
    return a + b;     // 戻り値
}

let result = add(3, 5);  // result は 8
```

`add` という関数に `3` と `5` を渡し、`a + b` を計算して `8` を返している。これが関数の基本的な動きです。

::character-dialog{character="yui2" emotion="surprised" position="left"}
シンプル。入力を入れて、結果が出てくる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。中で何が起きておるかを呼び出し側は知らずとも、結果を受け取れる。これが関数の便利さじゃ。
::

## 自販機で理解する

自販機の動きをそのまま関数に置き換えると、引数と戻り値の役割がよく見えます。

1. お金を入れる … 引数1
2. ボタンを押す … 引数2
3. 商品が出てくる … 戻り値

```javascript
function vending(money, button) {
    if (money >= 150 && button === "コーラ") {
        return "コーラ";
    }
    return null;
}

let drink = vending(200, "コーラ");
// drink = "コーラ"
```

同じ自販機を多くの人が使えるように、同じ関数も何度でも呼べます。中身の動きは隠したまま、入口と出口だけ意識すればよい、というのが関数の設計思想です。

<!-- 図提案: 自販機と関数の対応 | 種別: 構造図 | キャラ: なし | 内容: 左に自販機（お金・ボタン投入口→商品取り出し口）、右に関数のブロック（引数 money, button → return 商品）。矢印で対応関係を示す -->

## 複数の引数を扱う

引数は1つでなくて構いません。必要な数だけ並べられます。

```javascript
function calcRectangle(width, height) {
    return { area: width * height, perimeter: 2 * (width + height) };
}

let r = calcRectangle(5, 3);
// { area: 15, perimeter: 16 }
```

ここで気を付けたいのは引数の順番。`divide(10, 2)` と `divide(2, 10)` は結果が違います。順番は呼び出す側が守らないといけません。

### 引数が多すぎたら工夫する

引数が4つ、5つと増えると、呼ぶ側がどれが何の値か分からなくなります。そんなときはオブジェクトでまとめてしまうのが定番です。

```javascript
function createUser({ name, age, email }) {
    // ...
}

createUser({ name: "田中", age: 25, email: "tanaka@example.com" });
```

名前付きで渡せるので、順番を間違える事故が減ります。

## デフォルト引数

引数に初期値を持たせる書き方もあります。呼び出し側で省略しても、決めておいた値が使われます。

```javascript
function greet(name = "ゲスト") {
    return `こんにちは、${name}さん`;
}

greet();        // "こんにちは、ゲストさん"
greet("田中");  // "こんにちは、田中さん"
```

「普段の使い方なら省略OK、必要なときだけ指定」という書き方ができるので、呼び出し側のコードがすっきりします。

::character-dialog{character="yui2" emotion="normal" position="left"}
省略できると、毎回全部書かなくていいから読みやすそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。よく使う値をデフォルトに置いておけば、本当に必要な引数だけを呼び出し側に書ける。
::

## 戻り値がない関数

すべての関数が値を返すわけではありません。「表示する」「保存する」「送信する」のように、動作そのものが目的の関数は、戻り値を持たないことが多いです。

```javascript
function logMessage(message) {
    console.log("[LOG]:", message);
    // return がない
}
```

戻り値がない関数は、画面に出す、ファイルに書く、メールを送るなどの「副作用」を起こすのが仕事です。命名も `save`、`send`、`print` のように動詞から始めると、読む人に役割が伝わります。

## 複数の値を返す

戻り値はひとつ、というのが多くの言語のルールですが、オブジェクトや配列にまとめれば実質的に複数値を返せます。

```javascript
function getMinMax(numbers) {
    return [Math.min(...numbers), Math.max(...numbers)];
}

let [min, max] = getMinMax([3, 1, 4, 1, 5]);
// min = 1, max = 5
```

受け取り側で「分割代入」を使えば、ひとつの戻り値からスッと複数の変数に取り出せます。

## いい関数を書くためのコツ

経験を積んだ人が共通して大事にする、いくつかの目安があります。

- 1つの関数で1つの仕事に絞る
- 名前は動詞から（calculate、get、save、fetchなど）
- 引数は3個までを目標に、増えたらオブジェクトにまとめる
- 引数や外の変数を勝手に書き換えない
- 失敗したときに何が起きるかを明確にする

特に「1つの関数で1つの仕事」は、後から読み返したときに効きます。何でもやる長大な関数は、バグの原因を探すのも、テストを書くのも難しくなります。

::character-dialog{character="yui2" emotion="surprised" position="left"}
1関数1仕事、シンプルだけど大事なんだね。私もメモの整理は1ページ1テーマにすると探しやすいから、似た感覚かも。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい喩えじゃ。同じ原則が文章にもコードにも効く。1つの単位に1つの役割、それが整理の基本じゃ。
::

## 身近な実用例

最後に、よく出てくるパターンを3つだけ。

```javascript
// 税込価格
function taxIncluded(price, rate = 0.10) {
    return Math.floor(price * (1 + rate));
}

// 日付フォーマット
function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

// メールアドレスっぽいかの簡易チェック
function looksLikeEmail(email) {
    return email.includes("@") && email.includes(".");
}
```

どれも「入力をもらって、加工して、結果を返す」という基本形に収まっています。引数と戻り値が分かれば、こうした関数は自分でも書けるようになります。

## まとめ

- 引数は関数に渡す値、戻り値は関数から返ってくる値
- 自販機のお金とボタン、商品の関係と同じ構造
- 複数引数、デフォルト引数、可変引数で柔軟に書ける
- 戻り値なしの関数は副作用が目的、動詞名で命名
- 複数の値はオブジェクトや配列でまとめて返す
- 1関数1仕事、引数は少なめ、副作用は控えめ

::character-dialog{character="yui2" emotion="happy" position="left"}
関数の中身、自販機イメージで腑に落ちた。入れるものと出てくるもの、ってシンプルに考えれば怖くない。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい入口じゃ。入力と出力の二点だけ意識して、中はあとから整える。それでよい関数になっていく。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
今夜は自分の家計計算を関数にしてみよう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
身近な作業を関数化する、それが上達の近道じゃ。書いては直し、を繰り返すほど手になじむ。
::
