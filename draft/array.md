---
title: "プログラミングの「配列」って何？　箱を並べてデータをまとめる仕組み"
description: 配列は同じ種類のデータを順番に並べて保存する仕組み。買い物リストの例で理解、インデックスが0から始まる理由、追加・取り出しの基本操作、便利さを初心者向けに解説します。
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
プログラミングの入門書を読んでたら、「配列」って言葉が出てきたの。変数とは別物っぽいんだけど、何が違うのかピンと来ない。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
最初によくつまずく概念じゃな。今日は配列を、買い物リストにたとえて見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
変数をいくつも並べたもの、ってこと？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
近いの。読み終わるころには、なぜ便利か、なぜ番号が0から始まるかまで見えるはずじゃ。
::

## 配列は「同じ種類のデータを並べてまとめる箱」

配列（Array）は、同じ種類のデータを順番に並べて保存する仕組みです。

変数を1つ作るとデータが1つしか入りませんが、配列は1つで何個ものデータをまとめて持てます。「名前1、名前2、名前3」と別々の変数を作る代わりに、「namesという配列に5人ぶんの名前」と書ける、というのが配列の魅力です。

```javascript
let names = ["田中", "佐藤", "鈴木"];
let scores = [80, 75, 92];
```

5個でも100個でも、長さに合わせて柔軟に伸び縮みします。

::character-dialog{character="yui2" emotion="surprised" position="left"}
変数を1個ずつ作るより、ずっと楽だね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そうじゃ。`name1, name2, name3...` と作るより `names` 1つで全員ぶんを扱える。後から人数が変わっても困らぬ。
::

## 買い物リストでイメージする

紙の買い物リストに、買うものを順番に書く。配列はちょうどあれと同じです。

```
1. 牛乳
2. パン
3. 卵
4. リンゴ
5. お米
```

これをコードで書くと、こうなります。

```javascript
let shopping = ["牛乳", "パン", "卵", "リンゴ", "お米"];
```

- 順番がある（牛乳が先、お米が後）
- 全部が「買うもの」で意味が揃っている
- 追加もできる、消すこともできる

買い物リストに「もう1個追加」「やっぱりやめた」と書き足したり消したりするのと同じことが、配列でもできます。

<!-- 図提案: 配列のインデックス対応 | 種別: 構造図 | キャラ: yui | 内容: 横並びの5つの箱（上に番号0,1,2,3,4を明示）、各箱に「牛乳」「パン」「卵」「リンゴ」「お米」。下にyuiが買い物カゴを持って「0から数えるのね」と気付く吹き出し -->

## インデックスは0から始まる

配列で最初につまずきやすいのが「インデックスは0から始まる」というルールです。

```javascript
let names = ["田中", "佐藤", "鈴木"];
names[0]  // "田中"（1番目ではなく0番目）
names[1]  // "佐藤"
names[2]  // "鈴木"
```

人間の感覚では「1番目、2番目」と数えますが、プログラミングでは「0番目、1番目」となります。

なぜ0からなのか。歴史的な経緯としては、コンピューターが内部でデータの位置を「先頭から何個ぶんずれたか」で扱うため、先頭そのものはずれが0、次が1、と数えるのが自然だったから。多くの言語（JavaScript、Python、Java、Cなど）がこの方式を採用しています。

LuaやRのように1から始まる言語もありますが、現代の主流は0から始まる方式です。慣れるまでは戸惑いますが、書いているうちに自然に体に入っていきます。

::character-dialog{character="yui2" emotion="surprised" position="left"}
1番目じゃなくて0番目から、ってちょっと混乱する。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
最初はの。じゃが、何度か書けば慣れる。「配列名[番号]」で取り出すとき、番号は0スタート、と覚えてしまえばよい。
::

## 基本操作の6つ

配列でよく使う操作はざっくり6つに整理できます（JavaScriptで例示）。

```javascript
let names = ["田中", "佐藤", "鈴木"];

// 取り出す
names[0];          // "田中"

// 書き換える
names[1] = "山田";  // 佐藤を山田に変更

// 末尾に追加
names.push("高橋"); // ["田中","山田","鈴木","高橋"]

// 末尾を削除
names.pop();        // 末尾を取り除く

// 長さを取得
names.length;       // 3

// 全部に処理
for (let i = 0; i < names.length; i++) {
    console.log(names[i]);
}
```

この6つを押さえれば、配列を使った大半の処理は書けます。

## 配列が便利な理由

配列のありがたみは、データの数が増えるほど効いてきます。

- 1万人ぶんのデータでも配列ひとつで管理できる
- ループで全員に同じ処理を一気に流せる
- 並べ替えや絞り込みがメソッド一発で書ける
- 動的に追加・削除できる
- 「配列の中に配列」で表のような構造も作れる

変数を1つずつ書いていたら何百行にもなる処理が、配列とループの組み合わせなら数行で済みます。プログラミングを「変数の集まり」で書く段階から「データの集合に対する操作」で書く段階へ進む、その入口に配列があります。

::character-dialog{character="yui2" emotion="normal" position="left"}
私、手書きで家計簿つけてるんだけど、毎月の支出を配列で管理したら、平均とか最大値とか一瞬で出せそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それがまさに配列の出番じゃ。並べてしまえば、合計も平均も最大も、ループ一周で出せる。
::

## 実用例を3つ

```javascript
// 平均点を出す
let scores = [80, 75, 92, 88, 70];
let total = 0;
for (let i = 0; i < scores.length; i++) total += scores[i];
let avg = total / scores.length;  // 81

// 最高点を見つける
let max = scores[0];
for (let i = 1; i < scores.length; i++) {
    if (scores[i] > max) max = scores[i];
}

// ToDoリストの管理
let todos = ["買い物", "宿題", "掃除"];
todos.push("洗濯");   // 末尾に追加
todos.shift();        // 先頭を取り除く（買い物を完了扱い）
// 結果: ["宿題","掃除","洗濯"]
```

「並べる、回す、加工する」という流れが、ほとんどの配列処理の骨格です。

## 言語による呼び方の違い

配列はほぼすべてのプログラミング言語にあります。呼び方は少し違いますが、意味はだいたい同じです。

- **JavaScript** Array（配列）
- **Python** list（リスト）
- **Java / C / C++** Array（配列）

Pythonでは「リスト」と呼びますが、できることは配列とほぼ重なります。

似た仲間として、キーと値で扱う「オブジェクト / 辞書 / マップ」、重複しない値だけの「セット」もあります。順番が大事なら配列、キーで引きたいならオブジェクト、重複を弾きたいならセット、と用途で選び分けます。

## まとめ

- 配列は同じ種類のデータを順番に並べてまとめる仕組み
- インデックスは0から始まる（多くの言語の共通仕様）
- 取り出す・書き換える・追加・削除・長さ・繰り返しの6つが基本操作
- 大量データ管理と繰り返し処理で威力を発揮する
- ほぼすべての言語にあり、呼び方が少し違うだけ
- 似た仲間にオブジェクト、セットなどがあり、用途で選び分ける

::character-dialog{character="yui2" emotion="happy" position="left"}
配列、ちゃんと輪郭が見えた。0から始まるのも、理由を聞いたら納得できた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい入口じゃ。インデックス0スタートの違和感を抜けば、もう配列は怖くない仲間になっていく。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
家計の月別データ、配列にしてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
身近な数字を配列に入れてみる、それが一番早い学び方じゃ。書いては触り、書いては触り、で手になじんでいく。
::
