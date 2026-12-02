---
title: "プログラミングの「データ型」って何？　数字と文字を区別する理由"
description: データ型は値の種類を表す概念。数値・文字列・真偽値・配列・nullなどの主要型、なぜ区別が必要か、静的型と動的型の違いを初心者向けに身近な例で解説します。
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
プログラミング入門書を読んでたら「データ型」って言葉が出てきたの。「100」と「100点」って、どっちも100が入ってるのに、なんでわざわざ区別するんだろう？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
鋭い問いじゃ。区別するからこそ、計算したり連結したりが正確にできる。今日はデータ型を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
文字も数字も同じじゃダメなの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
ダメな理由がいくつかある。読み終わるころには、「なぜ型が要るか」が腑に落ちるはずじゃ。
::

## データ型は「値の種類を表す概念」

データ型（Data Type）は、プログラムで扱う値の「種類」を表す概念です。

代表的なものを並べると、

- **数値（Number）** 100、3.14、-5
- **文字列（String）** 「こんにちは」、「Hello」
- **真偽値（Boolean）** true、false
- **配列（Array）** [1, 2, 3]
- **オブジェクト（Object）** { name: "田中", age: 25 }
- **null / undefined** 「値なし」

それぞれにできることが違うので、種類を区別する意味が出てきます。

### 「同じ100でも意味が違う」

```javascript
let a = 100;     // 数値、計算できる
let b = "100";   // 文字列、連結できる

a + 5;   // 105（数値の足し算）
b + 5;   // "1005"（文字列の連結）
```

見た目は似ていても、できる操作が違います。型がないと、プログラムは「足し算したいのか、連結したいのか」を判断できません。

<!-- 図提案: 値と型と可能な操作の対応表 | 種別: 比較表 | キャラ: なし | 内容: 横3列の表を描く。1列目「値の例」、2列目「型」、3列目「できる操作」。行は「100→数値→+,-,*,/,大小比較」「"100"→文字列→連結,長さ,大文字化,置換」「true→真偽値→if判定,&&,||」「[1,2,3]→配列→[0]アクセス,長さ,並び替え」「{name:'田中'}→オブジェクト→.プロパティアクセス」「null→null→値なし判定のみ」の6行。各値を箱で囲み、型と操作の対応を視覚化する。「同じ100でも型で操作が変わる」をひと目で示す。 -->


::character-dialog{character="yui2" emotion="surprised" position="left"}
1 + 1 が 2 になるのか「11」になるのか、型で決まるんだ。なるほど。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。同じ「+」でも、両側の型で結果が変わる。型を意識せねば、思った通りに動かんことが起きる。
::

## 主要な型をざっと見る

### 数値（Number）

整数と小数の両方を扱えます。

```javascript
let age = 25;
let pi = 3.14;
```

計算ができ、`+`、`-`、`*`、`/` などが使えます。注意点として、小数の計算には微妙な誤差が出ます。

```javascript
0.1 + 0.2;  // 0.30000000000000004
```

これはコンピューターが2進数で小数を扱うことから来る仕様で、金融計算では整数換算が定石です。

### 文字列（String）

ダブルクォート、シングルクォート、バッククォート（テンプレートリテラル）で囲んで書きます。

```javascript
let name1 = "田中";
let name2 = '佐藤';
let greeting = `こんにちは、${name1}さん`;
```

連結（`+`）、長さ取得（`.length`）、大文字化（`.toUpperCase()`）、置換（`.replace()`）など、扱う関数が豊富です。

### 真偽値（Boolean）

`true` か `false` のどちらかしか取らない、最もシンプルな型。

```javascript
let isAdult = true;
let isLoggedIn = false;

if (isAdult) { /* ... */ }
```

条件分岐の中で活躍します。プログラムは結局のところ「はい/いいえ」の判断の積み重ね、と言ってもよいくらい大切な型です。

### 配列（Array）

複数の値をひとまとめにする型。

```javascript
let scores = [80, 75, 92];
scores[0];  // 80
```

順番が大事なデータ、繰り返し処理したいデータが得意です。

### オブジェクト（Object）

キーと値のペアでデータを持つ型。

```javascript
let person = {
    name: "田中",
    age: 25,
    isStudent: true
};
person.name;  // "田中"
```

「人」「商品」「注文」のように、複数の属性を持つ現実の物を表現するのに使います。

### null と undefined

「値がない」を表す特別な値が2つあります。

```javascript
let a;        // undefined（まだ何も入っていない）
let b = null; // null（意図的に空を入れた）
```

`0` や 空文字列 `""` とは別物で、「値がそもそもない」状態を表します。

## 静的型と動的型

言語によって、型の扱い方が違います。

### 静的型言語

変数を宣言するときに型を指定し、コンパイル時にチェックする。

```typescript
let age: number = 25;
let name: string = "田中";
```

代表的な言語はJava、C/C++、Go、TypeScript、Rust、Swift

### 動的型言語

変数を宣言するときに型を書かず、実行時に決まる。

```javascript
let age = 25;
let name = "田中";
```

代表的な言語はJavaScript、Python、Ruby、PHP

### 比較

- **静的型** コーディング前にエラーを発見できる、大規模開発に強い、ただし書くのが少し手間
- **動的型** 書き始めが軽快、小回りが利く、ただし実行してみないと型のミスに気付けない

「両方の良いとこ取り」を狙ったTypeScript（JavaScriptに型を後付けする言語）が、ここ数年で大きく普及しました。大規模なJavaScriptプロジェクトはほぼTypeScriptが選ばれる、というのが今の世界の流れです。

::character-dialog{character="yui2" emotion="normal" position="left"}
言語ごとに、型に対する考え方が違うんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。「型あり」と「型なし」は、プログラミング言語の世界観が分かれる大きな分岐点じゃ。
::

## 型変換とその落とし穴

型は固定ではなく、状況に応じて変換できます。

### 明示的な変換

```javascript
let num = 100;
let str = String(num);   // "100"
let n2 = Number("200");  // 200
```

### 暗黙の変換に注意

JavaScriptは「自動で型を変換」してくれる場面が多く、意図しない結果になることがあります。

```javascript
"5" + 3;   // "53"（文字列連結）
"5" - 3;   // 2（数値計算）
"5" * "2"; // 10（数値計算）
```

「`==` ではなく `===` を使う」が現代の鉄則です。型まで含めて厳密に比較してくれるので、暗黙変換による事故が減ります。

```javascript
"5" == 5;   // true（型を揃えて比較）
"5" === 5;  // false（厳密に比較）
```

## なぜ型が大事なのか

最後に、型が重要な理由をまとめておきます。

- **意味の明確化** 100が数値か文字列か、ひと目で分かる
- **エラー防止** 文字列を割り算するような無茶を、事前に発見できる
- **読みやすさ** 「この変数は何の型か」が共通言語になる
- **高速化** 静的型ならコンパイラが最適化できる
- **チーム開発** 大人数で同じコードを触るときの共通理解になる

「型なしには、現代の大規模ソフトウェアは成立しない」と言って大げさにはなりません。

::character-dialog{character="yui2" emotion="surprised" position="left"}
型って、書くのが面倒なだけかと思ってたけど、意味がたくさんあるんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。最初は手間に感じても、書く先で何度も助けられる。型は窮屈な縛りではなく、お主を守る案内人じゃ。
::

## まとめ

- データ型は値の種類を表す概念
- 数値・文字列・真偽値・配列・オブジェクト・null/undefined が主要な型
- 同じ100でも数値か文字列かでできる操作が違う
- 静的型は事前チェックに強く、動的型は書き始めが軽快
- 暗黙の型変換は事故の元、`===` を使うのが安全
- 型を意識すると、意味が明確になりバグが減る

::character-dialog{character="yui2" emotion="happy" position="left"}
データ型、ちゃんと意識して書くようにする。最初は手間でも、後で助けられるんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい姿勢じゃ。型を意識する人は、ソフトを長く育てられる人じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
TypeScript、ちょっと興味出てきた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
JavaScriptに慣れたら、自然な次の一歩じゃ。型の世界を覗くと、見えるコードがぐっと整って見えるはずじゃ。
::
