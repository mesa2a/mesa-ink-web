---
title: "「ファイルパス」って何の住所？　PCの中でファイルを指し示す書き方"
description: ファイルパスはファイルの保存場所を示す住所のような文字列。WindowsとMacでの違い、絶対パスと相対パス、よく出る「~」や「..」の意味を初心者向けに解説します。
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
プログラミングの本を読んでたら「ファイルパス」って言葉が出てきたの。「C:\Users\yui\Documents\test.txt」みたいなやつ。これって何の意味？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
PCの中でそのファイルがどこにあるかを示す住所、と思えばよい。今日は読み方と書き方を順に見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
住所か、なるほど。階層を辿ってる感じだもんね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。郵便番号から番地まで辿る、それと同じ仕組みじゃ。
::

## ファイルパスは「ファイルの保存場所を示す文字列」

ファイルパス（file path）は、コンピューターの中でファイルがどこに置かれているかを示す住所のような文字列です。「パス（path）」は道筋という意味。階層をたどって目的地のファイルにたどり着く道のりを文字で表しています。

### Windowsとmac/Linuxで区切り文字が違う

最初に出会う違いがこれです。

- **Windows** バックスラッシュ「\」または円マーク「¥」で区切る
  - `C:\Users\yui\Documents\test.txt`
- **mac / Linux** スラッシュ「/」で区切る
  - `/Users/yui/Documents/test.txt`

<!-- 図提案: ファイルパスの階層構造ツリー図 | 種別: 構造図 | キャラ: なし | 内容: 縦長のツリー構造を描く。最上段「C:\(ルートドライブ)」または「/(ルート)」から枝分かれし、2段目「Users」、3段目「yui(ユーザーフォルダ)」、4段目「Documents/Pictures/Downloads」、5段目「test.txt」などのファイル名へ階層的に展開。各階層の名前を箱で囲み、親→子へ矢印で繋ぐ。右側に同じツリーをWindows記法「C:\Users\yui\Documents\test.txt」とMac記法「/Users/yui/Documents/test.txt」の両方で書き出し、ツリーの上から下へなぞった結果がパス文字列になることを矢印で示す。階層と文字列の対応関係を視覚化する。 -->


中身は同じ「階層構造を辿る」発想ですが、見た目の区切り文字が違うので最初は戸惑います。プログラミングをするとき、書いたコードを他のOSに持っていったら動かない、ということが起こりがちです。

::character-dialog{character="yui2" emotion="surprised" position="left"}
区切りひとつで違うんだ。同じファイルなのに書き方が変わるんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。中身は同じものを指しておるが、OSごとの方言と思えばよい。
::

## 絶対パスと相対パス

ファイルパスには2つの書き方があります。違いを知っておくとプログラミングや設定で迷いません。

### 絶対パス（フルパス）

ファイルの場所を最上位から完全に書く。地球上の住所で言えば、国名から番地まで全部書く方式。

- `C:\Users\yui\Documents\test.txt`
- `/Users/yui/Documents/test.txt`

どこから見ても同じ場所を指せる、というのが強み。代わりに、移動や引っ越しに弱いという特徴があります。

### 相対パス

「いま自分がいる場所」からの位置を書く。「ここから2階に上がって、右の部屋」のような書き方です。

- `./images/photo.jpg`（同じフォルダのimagesフォルダの中）
- `../docs/manual.pdf`（1階層上のdocsフォルダの中）

スタート位置が変わると指し示す場所も変わる、という特徴があります。

### よく使う記号

- **`.`** 現在のフォルダ
- **`..`** ひとつ上のフォルダ
- **`~`** ユーザーのホームフォルダ（mac/Linux）
- **`/`** ルート、いちばん上の階層（mac/Linux）

「`~/Documents`」と書けば「自分のホームの中のDocuments」、「`../`」は「親フォルダへ戻る」という意味になります。

## どちらをいつ使う？

- 絶対パスが向く場面
  - サーバーのファイルを直接指定したい
  - 設定ファイルや起動スクリプト
  - 「絶対この場所」と固定したい時

- 相対パスが向く場面
  - プロジェクトを別の場所に移しても動くようにしたい
  - Webサイトのリンク（HTMLの中など）
  - 他人のPCでも同じように動かしたい

「移動に強い」のが相対パス、「絶対の住所を示せる」のが絶対パス、と覚えると選びやすくなります。

## URLもファイルパスの親戚

Webサイトを開くときの`https://example.com/articles/2026/05/post.html`という形は、ファイルパスの考え方をネット越しに広げたものです。

- **`https://example.com/`** ドメイン（家のある町まで）
- **`articles/2026/05/`** フォルダ階層（家までの道順）
- **`post.html`** ファイル名

普段使うURLが、急にファイルパスっぽく見えてきます。

::character-dialog{character="yui2" emotion="normal" position="left"}
URLも、よく見ると階層構造になってるね。気付かなかった。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。住所の発想は紙の手紙、PCのファイル、Webページ、ぜんぶ同じ流れの中にある。
::

## つまずきやすいポイント

### Windowsの「\」と「¥」

Windowsのパスで使う「\」と「¥」は、文字コード上では同じ文字。日本語環境では「¥」、英語環境では「\」に見える、という違いです。同じ意味なので、どちらで書いても通じます。

### スペースを含むパス

「`C:\Users\Mesa Nium\Documents\`」のように、フォルダ名にスペースが入ると、コマンドラインで扱うときにダブルクォーテーションで囲む必要があります。

```
"C:\Users\Mesa Nium\Documents\test.txt"
```

スペースありのフォルダ名をPC内で作るときは、こうした手間も意識します。

### 文字化けと日本語

日本語フォルダ名は、ファイルパスに含まれると環境によっては文字化けやエラーの原因に。プログラミング用のフォルダは英数字だけで作るのが、結果的に楽です。

### 大文字小文字

- **Windows / macOS（デフォルト設定）** 大文字小文字を区別しない（test.txtとTest.txtは同じ）
- **Linux** 区別する（別ファイル扱い）

クラウドにアップしたら動かなくなる、という事故の多くがここに原因があります。

## エクスプローラー・Finderからパスを取得する

実際の作業で「このファイルのパスを知りたい」という場面はよくあります。

### Windows

- エクスプローラーでファイルをShift+右クリック →「パスのコピー」
- アドレスバーをクリックすれば、現在のフォルダのパスが表示される

### Mac

- Finderでファイルを右クリック →「optionキーを押しながら」→「"○○"のパス名をコピー」
- ターミナルでファイルをドラッグ＆ドロップするとパスが入力される

これだけで、長いパスを手打ちする苦労から解放されます。

## まとめ

- ファイルパスはPCの中でファイルがどこにあるかを示す住所
- Windowsは「\」「¥」、mac/Linuxは「/」で区切る
- 絶対パスは最上位から完全に書く、相対パスはいまの位置から書く
- 「.」は現在、「..」は1階層上、「~」はホーム
- URLもファイルパスの考え方をネット越しに広げたもの
- スペース・日本語・大文字小文字に注意

::character-dialog{character="yui2" emotion="happy" position="left"}
ファイルパス、住所のたとえですごく腑に落ちた。WindowsとMacで区切りが違う、っていうのは初めて知った。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい入口じゃ。パスを読めるようになると、プログラミングもPC操作もぐっと自由になっていく。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
これから自分のフォルダ、英数字で作るようにしてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それじゃ。最初の癖で長く助かる。地味じゃが効く心がけじゃ。
::
