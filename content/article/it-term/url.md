---
title: "URLって何？アドレスバーのあの長い文字列は何なの？"
description: ブラウザーのアドレスバーに並んでいる長い文字列の正体。URLの構造を知ると、怪しいサイトを見分ける目も育つ。
created_at: 2026-04-21
updated_at: 2026-05-25
blog_tags:
  - Webサービス
eyecatch: /article/it-term/eyecatch/url.png
chara: /article/it-term/chara/url.png
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
記事を友達に送ろうとアドレスをコピーしたら、めちゃくちゃ長い文字列で出てきてびっくりしたんだよね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
あれはURLというものじゃ。一見ただの文字の並びでも、中身を覗くと部品が組み合わさっておる。
::

::character-dialog{character="yui2" emotion="surprised" position="left"}
部品があるんだ。サイトを作った人が好きにつけてるだけだと思ってた。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
住所も都道府県、市区町村、番地と分かれておるじゃろう。URLも同じ発想じゃ。
::

## URLはインターネット上の住所

ブラウザーの一番上、「https://〜」で始まる文字列が**URL**です。ページや画像の置き場所を指す住所で、同じURLを送れば相手も同じページを開けます。

### 長いURLは奥の部屋まで指定しているだけ

トップページが短いのに記事ページで急に長くなるのは、短いURLが家の表札まで、長いURLは2階の奥の引き出しまで指定しているような違いだからです。長さは危険のサインではなく、奥のページほど道順が増えるだけです。

## 3つの部品で出来ている

<!-- 図提案: URL文字列の分解アノテーション | 種別: 構造図 | キャラ: ユイ・メサニア | 内容: 中央に大きく実物のURL文字列「https://example.com/news/article-12345」を等幅フォントで表示。3つの部分を異なる色の下線/枠で囲み、それぞれに引き出し線でラベルを出す。①「https」緑枠＝「通信方法（暗号化された会話）」、②「example.com」青枠＝「ドメイン（サイトの本当の名前）」、③「/news/article-12345」橙枠＝「パス（サイト内の場所）」。下に詐欺URL「abc.amazon.fake-site.com」を並べ、本当のドメインは右側の「fake-site.com」であることを赤い矢印で示し、左の「amazon」が飾りに過ぎないことを×印で強調。URLの読み方の目線（右へ追う）を矢印で誘導。詐欺URLの「amazon」の文字を見てユイが「Amazonって書いてあるのに偽物なの！？」と驚いた吹き出し。メサニアが「fake-site.com」の赤い矢印を指さして「本当のドメインはここじゃ、左の飾り文字に惑わされないよう右から読むのじゃ」と落ち着いて諭す構図。 -->

例として `https://example.com/news/article-12345` を分解します。

| 部品 | 例 | 役割 |
|------|---------|------|
| **通信方法** | https | 会話の仕方 |
| **ドメイン** | example.com | サイトの名前 |
| **パス** | /news/article-12345 | サイト内の場所 |

### httpsは安全な通信の印

**https**はブラウザーとサイトのやりとりが暗号化される方式で、アドレスバー左の鍵マークがその証拠です。sがないhttpだとブラウザーが警告を出すことがあり、その画面でカード番号やパスワードを入れるのは避けたほうがよいです。

### ドメインはサイトの本当の名前

**example.com**が**ドメイン**で、世界に同じものは1つしかありません。amazon.comはAmazonしか持てないので、打ち込めば必ず本物に届きます。末尾にも意味があり、**.co.jp**は日本で登記された企業、**.go.jp**は日本の政府機関しか取れません。役所を装ったメールのリンク先が.go.jpでなければ、それだけで怪しいと疑えます。

::character-dialog{character="yui2" emotion="normal" position="left"}
通販サイトの商品ページが「/products/12345」みたいになってるのも、商品の番号なのかな。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
おそらくその通りじゃ。普段眺めておる文字列の中にも、読み取れる情報が潜んでおる。
::

## 「?」の後ろは追加の情報

URLの「?」より後ろは**クエリパラメーター**と呼ばれ、追加の情報を渡しています。通販で検索した後のURLに自分が打った単語がそのまま入っているのもこの仕組みです。

冒頭の「リンクをコピーしたら長くなった」現象は、たいていここに追跡情報がくっついているせいです。SNSのシェアボタン経由でコピーすると、どこから来たか誰が共有したかが自動で足されます。記事の中身には関係ないので、「?」より後ろを削れば、すっきり共有できます。

## 怪しいURLはドメインの右側で見分ける

詐欺サイトはamazonに似たドメインを取って人を惑わせます。次のURLを見てください。

`abc.amazon.fake-site.com`

amazonの文字が入っていますが、本当のドメインは一番右の**fake-site.com**です。ドメインは右側が本体というルールで、左のamazonは飾りにすぎません。URLを見るときは目線を一番右まで運び、見慣れたドメインと一致しているかが要です。

### リンクは長押しで飛び先を確認

メールやSMSのリンクは、開く前に長押しすると飛び先が表示される機種が多いです。本文に「amazon.co.jp」と書かれているのに長押しで別のドメインが出たら、その時点でかなり怪しいです。不安なときは開かず、自分でブラウザーから打ち直して確認すれば確実です。

::character-dialog{character="yui2" emotion="panic" position="left"}
amazonって書いてあったら本物だと思って開いちゃってたかも。右側を見るって発想なかったな。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
気づけたなら大きな一歩じゃ。一番右の文字列だけは、運営者の本物の住所が出る場所なのじゃ。
::

## スマホは省略表示にだまされない

スマホのブラウザーは画面が狭いので、ドメインの一部だけ表示されてパスが省略されていることがあります。短く見えても安全とは限らないので、気になるリンクはアドレスバーをタップして全体を出し、末尾のドメインを確かめるくせをつけておくと安心です。

## まとめ

- URLはインターネット上のページの置き場所を示す住所
- 通信方法、ドメイン、パスの3つで構成されている
- 「?」より後ろは追跡情報のことが多く、削っても本文は届く
- 詐欺サイトを見分けるときはドメインの**右側の末尾**を確認する
- スマホで短く見えても省略表示にすぎず、安全とは限らない

::character-dialog{character="yui2" emotion="normal" position="left"}
ただの長い文字列に見えてたけど、意味のある部品が並んでただけだったんだね。
::

::character-dialog{character="mesa" emotion="happy" position="right"}
今度ブラウザーを開いたとき、上の文字列を一度眺めてみるとよい。住所の続きとして読めてくるはずじゃ。
::

::character-dialog{character="yui2" emotion="happy" position="left"}
長いリンクを送るときも、「?」より後ろは消して大丈夫だってこっそり教えてあげたいかも。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
お主が誰かに教えられるようになったら、もう身についておる証拠じゃ。
::
