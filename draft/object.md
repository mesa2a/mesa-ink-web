---
title: "プログラミングの「オブジェクト」って何？　モノを表す入れ物"
description: オブジェクトは関連するデータと処理をひとまとめにした「モノ」の表現。プロパティとメソッド、クラスとの関係、オブジェクト指向の考え方を身近な例で初心者向けに解説します。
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
プログラミング学習で「オブジェクト指向」って言葉が出てきて、「オブジェクトって何？」のところで止まってる。物体？　部品？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
「モノ」を表す入れ物、と思えば近い。今日はオブジェクトを身近な例で見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
「クラス」とか「インスタンス」とか出てきて、混乱したまま放置してる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
全部つながっておる。順に解いていけば、絡んだ糸がほどけるはずじゃ。
::

## オブジェクトは「関連するデータと処理をまとめた塊」

オブジェクト（object）は、プログラミングで「ひとつのモノ」を表すデータ構造のことです。関連する複数のデータと、それを扱う処理を、ひとつの塊にまとめたものです。

### 「車」をオブジェクトで表してみる

```javascript
const car = {
    color: "赤",
    model: "セダン",
    speed: 0,
    accelerate: function() {
        this.speed += 10;
    },
    brake: function() {
        this.speed = 0;
    }
};
```

- 色、車種、速度 ＝ データ
- 加速する、ブレーキする ＝ 処理

「車」というモノが持っている性質と動作を、ひとつの塊にまとめる。これがオブジェクトの基本イメージです。

### プロパティとメソッド

- **プロパティ** オブジェクトが持つデータ（色、速度など）
- **メソッド** オブジェクトに紐づく処理（加速、ブレーキなど）

オブジェクト ＝ プロパティ + メソッド、という構造になっています。

::character-dialog{character="yui2" emotion="surprised" position="left"}
データと処理を一緒にまとめるんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。バラバラに持つより、「車」というまとまりにしておけば扱いやすい。それがオブジェクトの発想じゃ。
::

## クラスとインスタンスの関係

「クラス」「インスタンス」という言葉も、オブジェクトと切り離せません。

### クラスは「型紙」

クラス（class）は、オブジェクトの設計図のことです。「車とはこういうもの」という型を定義します。

```javascript
class Car {
    constructor(color, model) {
        this.color = color;
        this.model = model;
        this.speed = 0;
    }
    accelerate() { this.speed += 10; }
    brake() { this.speed = 0; }
}
```

### インスタンスは「実体」

インスタンス（instance）は、クラスから作った具体的なモノ。型紙から作った服、設計図から建てた家、のイメージです。

```javascript
const myCar = new Car("赤", "セダン");
const yourCar = new Car("青", "SUV");
```

`myCar` と `yourCar` は別のインスタンスですが、同じ Car クラスから作られています。

<!-- 図提案: クラスとインスタンスの「たい焼き型」メタファー図 | 種別: 構造図 | キャラ: なし | 内容: 左上に「Car クラス（たい焼きの金型のイラスト）」、そこから矢印が下に複数本伸びて「myCar 赤・セダン」「yourCar 青・SUV」「herCar 黒・軽」のたい焼き本体（個々のインスタンス）が並ぶ。金型には「color, model, speed, accelerate(), brake()」の設計情報が刻印、たい焼き本体それぞれには具体値（赤/セダン/速度0など）が記入。本文の「型紙→服」のメタファーをたい焼きで物理化することで、1つのクラスから何個でもインスタンスが作れる関係が一目で分かる -->


### オブジェクト ≈ インスタンス

「オブジェクト」「インスタンス」はほぼ同じ意味で使われることが多いです。厳密には「クラスから作ったオブジェクトをインスタンスと呼ぶ」ですが、日常会話ではどちらでも通じます。

## オブジェクト指向プログラミング

オブジェクトを中心にプログラムを組み立てる考え方を「オブジェクト指向プログラミング（OOP）」と呼びます。

### 3つの大きな特徴

#### カプセル化

データと処理をひとつのオブジェクトにまとめ、外からは決まったやり方でしかアクセスさせない。「車のエンジン内部はユーザーから見えない、ペダルとハンドルだけ操作する」というイメージです。

#### 継承

既存のクラスを引き継いで、新しいクラスを作れる。「車」クラスから「スポーツカー」「トラック」を派生させる、という形で、共通部分を再利用できます。

#### ポリモーフィズム（多態性）

同じ命令でも、相手によって違う動きをする。「動物クラス」の `bark()` メソッドを、犬は「ワン」、猫は「ニャー」と返す、というような仕組み。

### なぜ広まったのか

「現実のモノに対応した形で書ける」「再利用しやすい」「大規模システムを整理しやすい」という利点から、1990年代以降に主流になりました。Java、C#、Python、Rubyなど多くの言語が採用しています。

## 関数指向との対比

オブジェクト指向と並ぶ考え方に「関数型プログラミング」があります。

- **オブジェクト指向** モノ（オブジェクト）を中心に組み立てる
- **関数型** 処理（関数）を中心に組み立てる

近年は、両者を組み合わせる「マルチパラダイム」が主流。JavaScriptもPythonも、オブジェクト指向も関数型も両方使える設計です。

「どちらが正解」ではなく、「場面で使い分ける」のが現代のスタイルです。

## JavaScriptでのオブジェクトの作り方

JavaScriptはいくつかのオブジェクト作成方法があります。

### オブジェクトリテラル（簡単）

```javascript
const user = {
    name: "山田",
    age: 25,
    greet() {
        console.log(`こんにちは、${this.name}です`);
    }
};
user.greet();
```

### クラスを使う（多い）

```javascript
class User {
    constructor(name, age) {
        this.name = name;
        this.age = age;
    }
    greet() {
        console.log(`こんにちは、${this.name}です`);
    }
}
const user1 = new User("山田", 25);
user1.greet();
```

短いものはオブジェクトリテラル、複数作るならクラス、と使い分けます。

## オブジェクト指向で「ECサイト」を考えてみる

実例で考えると感覚が掴めます。

- **User クラス** 会員ごとのオブジェクト
- **Product クラス** 商品ごとのオブジェクト
- **Cart クラス** カートの中身を管理
- **Order クラス** 注文ごとの情報

それぞれのクラスから、ユーザーが100人いれば100個のUserオブジェクト、商品が1000種類あれば1000個のProductオブジェクトが生まれます。

メソッドを使えば、`user.addToCart(product)` のように、自然な日本語に近いコードでロジックが書けます。

::character-dialog{character="yui2" emotion="normal" position="left"}
モノとして考えると、コードと現実が繋がって見えるね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。「世界をモノの集まりで捉える」発想を、コードに持ち込んだ。それがオブジェクト指向の核心じゃ。
::

## オブジェクト指向の批判もある

万能ではなく、批判もあります。

- 概念が抽象的で初心者には難しい
- 設計を間違えると複雑化しやすい
- 継承を多用すると保守が困難に
- 「すべてをオブジェクトに」が無理を生むことも

近年は「クラスを使わない関数型寄り」を好む人も増えてきました。「オブジェクト指向か関数型か」より「シンプルに保つ」を優先する流れがあります。

## オブジェクトに慣れる練習

JavaScriptを学ぶなら、次の順番が無理なく進めます。

1. オブジェクトリテラルで簡単なオブジェクトを作る
2. プロパティの読み書きを覚える
3. メソッドを定義する
4. クラスを使って同じ型のオブジェクトを複数作る
5. 継承で型紙を再利用する

「自分の身近なモノ」（飼い猫、好きな本、家計簿の項目）をオブジェクトにしてみる、というのが続けやすい練習です。

## まとめ

- オブジェクトは関連するデータと処理をまとめた「モノ」の表現
- データはプロパティ、処理はメソッド
- クラスは型紙、インスタンスは型紙から作った実体
- オブジェクト指向はカプセル化・継承・ポリモーフィズムが核
- 関数型と組み合わせて使うのが現代の主流
- 身近なモノを置き換える練習で感覚が掴める

::character-dialog{character="yui2" emotion="happy" position="left"}
オブジェクト、ただの専門用語かと思ってたけど、「モノ」って捉えると親しみやすい。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい姿勢じゃ。世界の見え方を、そのままコードに持ち込む。それがオブジェクト指向の魅力じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
家計簿の項目をオブジェクトで書いてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
身近なものから始めるのが一番じゃ。続ければ、必ず手に馴染んでいく。
::
