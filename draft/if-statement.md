---
title: "プログラミングの「if文」って何？　プログラムが「考える」仕組み"
description: if文は条件によって異なる処理をする条件分岐の基本。日常の「もし〜なら」を表現する仕組み、else・else ifの使い方、比較演算子、よくあるミスを初心者向けに解説します。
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
アプリって「ログインしてない人は別の画面に飛ばす」みたいに、ちゃんと判断してくれるじゃない？　あの「もし〜なら」みたいな判断、プログラムの中ではどうやって書いてるんだろう？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それが「if文」じゃ。プログラミングの基本中の基本。今日はその仕組みを見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
コンピューターが本当に「考えてる」の？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
判断のルールを人間が書いておく、それに沿って分岐するだけじゃ。読み終わるころには、自分でも書ける感覚が掴めるはずじゃ。
::

## if文は「条件によって処理を分ける構造」

if文は、条件に応じて異なる処理を実行する、プログラミングの基本構造です。「if」は英語で「もし」。「もし〜なら、こうする」を、コードに書き起こす仕組みです。

### 基本の書き方（JavaScriptで）

```javascript
if (条件) {
    条件が真なら実行する処理
}
```

### 例

```javascript
let age = 20;
if (age >= 18) {
    console.log("成人です");
}
// "成人です" と表示される
```

「もし age が 18 以上なら、成人ですと表示する」を、そのままコードにしたもの。これがif文の最小構成です。

::character-dialog{character="yui2" emotion="surprised" position="left"}
コンピューターが判断するように見えるけど、ルールは人が書くんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。「こういう時はこうする」を事前に書いておく。それがプログラミングの本質じゃ。
::

## 日常の中にもif文

「もし〜なら」という考え方は、私たちが普段から無意識にやっていることです。

- もし雨なら、傘を持っていく
- もしお腹が空いたら、何か食べる
- もし信号が赤なら、止まる

人間はこれらを無意識に判断していますが、プログラムは明文化しないと動きません。書き出してみると、自分の判断の細かさに気付くこともあります。

## if-else で2択にする

「条件が満たされなかった場合」も書きたければ、else を使います。

```javascript
let age = 15;
if (age >= 18) {
    console.log("成人です");
} else {
    console.log("未成年です");
}
// "未成年です" と表示される
```

ifとelseで、必ずどちらか一方が実行されます。「あれかこれか」をはっきりさせる時に使います。

### else if で3つ以上の分岐

<!-- 図提案: if-else ifの分岐フローチャート | 種別: プロセス | キャラ: なし | 内容: 縦長のフローチャート。最上部に「score=85」の入力、その下に「score >= 90?」のひし形判定→「YES→A」「NO→次へ」、次に「score >= 80?」のひし形→「YES→B（ここに到達）」「NO→次へ」、次に「score >= 70?」→「YES→C」「NO→else→D」。85が80以上の分岐で「停止」する様子を太い矢印で強調。下に注釈「上から順に最初に真になった分岐で停止する」。本文のコードが時系列の判定フローとして物理化され、順番の重要性が直感的に伝わる -->

```javascript
let score = 85;
if (score >= 90) {
    console.log("A");
} else if (score >= 80) {
    console.log("B");
} else if (score >= 70) {
    console.log("C");
} else {
    console.log("D");
}
// "B" と表示される
```

上から順に条件が確かめられ、最初に真になった分岐が実行され、そこで終わります。順番が大事、というのが意外な落とし穴です。

### 順番を間違えると

```javascript
// よくないパターン
if (score >= 70) {     // 80点も90点も、ここで止まる
    console.log("C");
} else if (score >= 80) {
    console.log("B");  // 永遠に実行されない
}
```

「より厳しい条件」を先に書く、「より広い条件」を後に書く、というのが基本のお作法です。

::character-dialog{character="yui2" emotion="normal" position="left"}
順番、ちょっと考えないと罠にはまりそうだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
90点以上を先にチェックせねば、80点以上のところで全員が捕まる。順番ひとつでバグになる。
::

## 比較演算子と論理演算子

if文の「条件」は、比較演算子と論理演算子で組み立てます。

### 比較演算子

- **`==` ** 等しい（型は無視）
- **`===` ** 厳密に等しい（型も同じ）
- **`!=`、`!==` ** 等しくない
- **`<`、`>` ** より小さい、より大きい
- **`<=`、`>=` ** 以下、以上

```javascript
let x = 10;
if (x === 10) { ... }  // 10と厳密に等しい
if (x > 5) { ... }     // 5より大きい
if (x !== 0) { ... }   // 0でない
```

JavaScriptでは `==` より `===` を使うのが安全とされます。「型まで含めて比較」してくれるので、思わぬ落とし穴を避けられます。

### 論理演算子

- **`&&` ** かつ（AND）
- **`||` ** または（OR）
- **`!` ** 否定（NOT）

```javascript
let age = 25;
let hasLicense = true;

if (age >= 18 && hasLicense) {
    console.log("運転可能");
}
// 18歳以上 かつ 免許がある
```

複数の条件を組み合わせて、複雑な判断もコードにできます。

## よくあるミス

### `=` と `==` の混同

- **`=` ** 代入（値を入れる）
- **`==`、`===` ** 比較

```javascript
// よくある間違い
if (x = 5) { ... }   // x に 5 を代入してしまう

// 正解
if (x === 5) { ... } // x が 5 か比較
```

初心者がやりがちな典型。エディタやIDEが警告してくれるので、表示には目を通す癖をつけます。

### インデント忘れ

```javascript
// 動くけど読みにくい
if (x > 5) {
console.log("OK");
}

// 読みやすい
if (x > 5) {
    console.log("OK");
}
```

インデントは「読みやすさのため」だけでなく、自分が後で見たときに必ず効きます。

### 波括弧 `{}` を省略しない

1行だけの処理でも `{}` を書く習慣を。後で行を足したときに、思わぬバグになります。

```javascript
// 略すと事故の元
if (x > 5)
    console.log("OK");

// 安全
if (x > 5) {
    console.log("OK");
}
```

## switch文という選択肢

選択肢が多いときに役立つのが switch文。

```javascript
let day = "月曜";
switch (day) {
    case "月曜":
        console.log("週の始まり");
        break;
    case "金曜":
        console.log("週の終わり");
        break;
    case "土曜":
    case "日曜":
        console.log("週末");
        break;
    default:
        console.log("平日");
}
```

「else if が長くなりそう」な時に読みやすくなります。ただし `break` を書き忘れると次の case まで実行される（フォールスルー）ので、注意が必要です。

## 三項演算子で短く書く

シンプルな2択は、三項演算子で1行にまとめられます。

```javascript
let age = 20;
let status = age >= 18 ? "成人" : "未成年";
console.log(status);  // "成人"
```

「条件 ? 真の値 : 偽の値」の形。短く書きたい時に便利ですが、複雑にすると読みにくくなるので、短い判断にだけ使うのがコツです。

## if文が支えるもの

if文がないとプログラムは、

- 同じ入力に同じ結果を返すだけの計算機
- 状況に応じた動きができない
- 対話的なアプリにならない

if文を入れて初めて、プログラムが「生きた応答」を返せるようになります。エラーハンドリング、ユーザーごとの対応、ビジネスルール（「会員なら割引」「1万円以上は送料無料」）。これらすべてがif文の上に成り立っています。

::character-dialog{character="yui2" emotion="surprised" position="left"}
if文がないと、ただの計算機なんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。判断こそが、プログラムを「動く相棒」にする。if文はその核心じゃ。
::

## 練習のコツ

if文に慣れる近道は、日常の判断をコードにしてみること。

- 「気温が25度以上なら半袖、それ以下なら長袖」
- 「合計金額が3000円以上なら送料無料」
- 「メールが空でなく、@を含んでいたら有効」

身近な「もし〜なら」を1日3つコードにしてみる、というだけでも、感覚がぐっと身につきます。

## まとめ

- if文は条件によって処理を分ける基本構造
- 「もし〜なら〜する」を、そのままコードに書き起こす
- else、else ifで多択に拡張できる
- 比較演算子と論理演算子で条件を組み立てる
- `=` と `===` の混同、インデント、波括弧忘れがよくあるミス
- switch文、三項演算子という別の書き方もある

::character-dialog{character="yui2" emotion="happy" position="left"}
if文、プログラミングの心臓だね。日常の判断をコードに直す練習、やってみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい姿勢じゃ。判断を言葉にしてから書く、それがプログラミング思考の入口じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
今夜、家計簿で「月3万以上なら警告を出す」みたいなのを書いてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。自分の暮らしを少しずつ自動化していく、それがプログラミングを学ぶ醍醐味じゃ。
::
