---
title: "プログラミングの「ループ」って何？　同じことを繰り返させる仕組み"
description: ループは同じ処理を繰り返す仕組み。for・while・forEachの違い、無限ループの危険性、配列との組み合わせ、なぜプログラミングの核なのかを初心者向けに身近な例で解説します。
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
プログラミングの入門書に「ループ」って言葉が頻繁に出てくるの。同じ処理を繰り返すってことらしいけど、なんでそんなことが必要なの？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
コンピューターのいちばんの強みじゃ。今日はループを見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
繰り返しって、人間も家事とかでやるけど。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
人間が苦手なものを機械が代わりにやる、その代表例じゃ。読み終わるころには、自分でも書ける感覚が掴めるはずじゃ。
::

## ループは「同じ処理を繰り返す仕組み」

ループ（loop）は、同じ処理を何度も繰り返すプログラミングの基本構造です。「loop」は英語で「輪」「循環」。条件を満たす間、ぐるぐる回って同じ処理を実行します。

### なぜ必要か

- 同じ処理を10回、100回、1万回と書き並べるのは現実的でない
- データ件数が事前に分からないことも多い
- コンピューターは1秒に何百万回もの処理ができる強みを持つ

「人間が手で繰り返したら数日かかる作業を、機械なら数秒で終わらせる」のがループの本領です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
人間が苦手なことが、コンピューターは得意なんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。だから役割分担。退屈な繰り返しは機械に任せ、人間は考える方に回る。
::

## for文の基本

最もよく使うループが for文 です。

```javascript
for (初期化; 条件; 更新) {
    繰り返したい処理
}
```

### 例　1から5まで表示

```javascript
for (let i = 1; i <= 5; i++) {
    console.log(i);
}
// 1, 2, 3, 4, 5 と表示
```

### 3つの部分

- **初期化** `let i = 1`（カウンター変数の用意）
- **条件** `i <= 5`（続ける条件）
- **更新** `i++`（1ずつ増やす）

### 動きの流れ

1. `i = 1` に初期化
2. 条件 `i <= 5` をチェック → 真
3. 処理を実行（1を表示）
4. 更新 `i++` で `i = 2`
5. 2に戻る
6. 条件が偽になるまで続ける

「カウンター変数」「条件」「更新」の3点セットが揃って、初めて回ります。

<!-- 図提案: for文の動きをぐるぐる回るフローチャート | 種別: プロセス | キャラ: なし | 内容: 上に「初期化 i=1」の四角、その下に「条件 i<=5 ?」のひし形（分岐）、真なら右へ「処理を実行（iを表示）」→「更新 i++」→ループ矢印で「条件」のひし形に戻る。偽なら下へ「ループ終了」。本文の番号付き手順を矢印で繋ぐと「ぐるぐる回る」というループの本質が直感化される。中央に「i = 1 → 2 → 3 → 4 → 5 → 6（終了）」のカウンター推移も添える -->


## while文は「条件次第」

回数が事前に分からない繰り返しには while文 を使います。

```javascript
while (条件) {
    繰り返したい処理
}
```

### 例　合計が100を超えるまで足す

```javascript
let total = 0;
let n = 1;
while (total <= 100) {
    total += n;
    n++;
}
console.log(n - 1);  // 100を初めて超えた時のn
```

### 使い分け

- **for** 回数が決まっている時（5回、配列の長さ分など）
- **while** 条件次第で何回回るか分からない時

### do-while

```javascript
do {
    処理
} while (条件);
```

「最低1回は実行してから条件をチェック」する亜種。「まず1回はやらせたい」場面で使います。

::character-dialog{character="yui2" emotion="normal" position="left"}
forとwhile、使い分けがあるんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。回数が決まっておるか、条件で動くか。場面に合わせて選ぶのが上手な使い方じゃ。
::

## 無限ループの落とし穴

ループを止め忘れると「無限ループ」になり、プログラムが止まらなくなります。

```javascript
let i = 1;
while (i <= 5) {
    console.log(i);
    // i++ を書き忘れ
}
// 1 が無限に表示される
```

### 起きること

- CPUが100%張り付く
- PCが固まる
- 強制終了するしかない

### 初心者がやりがちなパターン

- 条件を更新し忘れる
- 条件が常に真になる書き方をしてしまう
- 配列のサイズを誤って大きい数で回す

「無限ループに入っていないか」を意識して条件と更新を書く、というのが基本のお作法です。

### 意図的な無限ループ

サーバーのプログラムのように、「常時動き続ける」目的の無限ループもあります。その場合は break やシャットダウン信号で抜ける仕組みを組み込みます。

## 配列との組み合わせ

ループの真価が発揮されるのは、配列との組み合わせです。

### 全要素を表示

```javascript
let names = ["田中", "佐藤", "鈴木"];
for (let i = 0; i < names.length; i++) {
    console.log(names[i]);
}
// "田中" "佐藤" "鈴木" 順に表示
```

### forEachでもっとシンプルに

```javascript
names.forEach(name => {
    console.log(name);
});
```

### 配列メソッドの代表

```javascript
// map 全要素を変換
let doubled = [1, 2, 3].map(n => n * 2);
// [2, 4, 6]

// filter 条件に合うものだけ
let evens = [1, 2, 3, 4].filter(n => n % 2 === 0);
// [2, 4]

// reduce 集計
let sum = [1, 2, 3, 4].reduce((acc, n) => acc + n, 0);
// 10
```

「配列の各要素に何かをする」処理は、現代のプログラミングで頻出。`for` で書く方法と、`forEach`、`map`、`filter`、`reduce` のような関数で書く方法の両方を知っておくと表現の幅が広がります。

## break と continue

ループの途中で「抜ける」「飛ばす」を制御するのが break と continue です。

### break　ループを終了

```javascript
for (let i = 1; i <= 10; i++) {
    if (i === 5) {
        break;  // i が 5 になったら終了
    }
    console.log(i);
}
// 1, 2, 3, 4 と表示
```

### continue　次の繰り返しへ

```javascript
for (let i = 1; i <= 5; i++) {
    if (i === 3) {
        continue;  // 3 だけスキップ
    }
    console.log(i);
}
// 1, 2, 4, 5 と表示
```

「特定の条件で早く抜ける」「特定の条件はスキップする」を、シンプルに書けます。

## 実用例

### 合計を計算

```javascript
let scores = [80, 75, 92, 88, 70];
let sum = 0;
for (let i = 0; i < scores.length; i++) {
    sum += scores[i];
}
console.log(sum);  // 405
```

### 最大値を探す

```javascript
let numbers = [3, 7, 2, 9, 5];
let max = numbers[0];
for (let i = 1; i < numbers.length; i++) {
    if (numbers[i] > max) {
        max = numbers[i];
    }
}
console.log(max);  // 9
```

### 条件に合うものを数える

```javascript
let scores = [80, 60, 90, 50, 75];
let passCount = 0;
for (let i = 0; i < scores.length; i++) {
    if (scores[i] >= 70) {
        passCount++;
    }
}
console.log(passCount);  // 3
```

### 九九の表

```javascript
for (let i = 1; i <= 9; i++) {
    for (let j = 1; j <= 9; j++) {
        console.log(`${i} x ${j} = ${i * j}`);
    }
}
```

ループの中にループを書く「ネスト」も、よく使うパターンです。

## ループはプログラミングの核

ループを使えるようになると、

- 大量データを瞬時に処理できる
- 単純作業の自動化が書ける
- 統計や集計の処理が書ける
- ファイルやAPIから来たデータをまとめて扱える
- AI・機械学習で繰り返しの学習を回せる

「ループなしに現代プログラミングは成立しない」というのは大袈裟ではありません。if文と並ぶ、コードの2大基本です。

::character-dialog{character="yui2" emotion="normal" position="left"}
家計簿の1年分のデータを一気に集計するのも、ループで書ける気がしてきた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。手で集計しておった時間が、書いた瞬間にゼロになる。それがループの魔法じゃ。
::

## 練習の入口

ループに慣れる近道は、シンプルな問題を手を動かして書くこと。

- 1から100まで表示する
- 1から100の合計を出す
- 配列の中の偶数だけ表示する
- 九九を表示する
- 文字列の中のスペースを数える

身近な数字遊びをコードにするだけで、ぐっと身につきます。

## まとめ

- ループは同じ処理を繰り返す基本構造
- for は回数が決まっている時、while は条件次第
- 更新を忘れると無限ループ、CPUを食い潰す
- 配列との組み合わせが最強、forEach / map / filter / reduce も活用
- break で抜ける、continue でスキップ
- ループとif文が、プログラミングの土台

::character-dialog{character="yui2" emotion="happy" position="left"}
ループ、覚えるとできることが一気に広がる感じがする。1から100まで表示、まずやってみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい入口じゃ。手を動かす方が、読むよりずっと早く身につく。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
慣れたら、家計簿の月別集計も書いてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
身近なデータを扱うのが、一番続く練習じゃ。書いた成果がそのまま暮らしに効く。
::
