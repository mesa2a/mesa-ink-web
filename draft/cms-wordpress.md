---
title: "「CMS」と「WordPress」って何？　コードを書かずにWebサイトを作る仕組み"
description: CMSはコンテンツ管理システムの略で、HTMLを書かずにWebサイトを更新できる仕組み。代表のWordPressが世界中で使われる理由、メリットとデメリット、選び方を初心者向けに解説します。
created_at: 2026-05-17
updated_at: ''
blog_tags:
  - IT用語
  - 初心者向け
  - Webサービス
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
個人ブログを始めようと調べてたら、「WordPress」って名前が何度も出てきたの。「CMS」っていう言葉も一緒に出てくるんだけど、これって何の話？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
個人ブログから企業サイトまで、世界中でいちばん使われておる仕組みじゃ。今日はCMSとは何か、WordPressがなぜ強いのか、を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
WordPressって聞いたことはあるけど、何をしてくれるものか曖昧。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
プログラムを書かなくてもWebサイトを作って育てていける、それが要点じゃ。読み終わるころには、自分に向くかどうか判断できるはずじゃ。
::

## CMSは「コードを書かずにサイトを更新する仕組み」

CMS（Content Management System、コンテンツ管理システム）は、HTMLやプログラミングを直接書かなくても、Webサイトのコンテンツを管理・更新できる仕組みのことです。

たとえば「新しい記事を投稿する」「画像を差し替える」「ページのタイトルを変える」といった作業を、文章を書くのに似た感覚で行えるようにしてくれます。

### ノートに書く感覚で記事を増やせる

CMSがない時代は、ブログ記事1本ごとにHTMLファイルを書き、サーバーに手動でアップロードして、目次にもリンクを足して……という作業が必要でした。CMSは、これらをまとめて自動でやってくれる存在です。

書く人は本文の中身に集中し、見た目や仕組みはCMS側が引き受けてくれる、という分業が実現しました。

::character-dialog{character="yui2" emotion="surprised" position="left"}
コードを書かなくてもサイトが作れる、っていうのは魅力的。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。専門知識の壁を下げて、書きたい人が書ける形に整えてくれる。それがCMSの本質的な役割じゃ。
::

## WordPressは「世界でいちばん使われているCMS」

WordPress（ワードプレス）は、CMSの中でいちばん有名で、世界中のWebサイトのおよそ4割を占めると言われているソフトです。

- 個人ブログ
- 企業の公式サイト
- 大手メディアのサイト
- オンラインショップ
- ポートフォリオ

ここまで広い用途に使われている理由は、無料で誰でも使えること、そして拡張性の高さにあります。

### 無料で使えるオープンソース

WordPressそのものは無料です（厳密には、サーバーやドメインの費用は別途必要）。世界中の開発者がメンテナンスを続けており、安心して使い続けられます。

### 「テーマ」で見た目を変える

「テーマ」と呼ばれる着せ替えファイルを変えるだけで、サイト全体のデザインが切り替わります。無料・有料あわせて何千ものテーマがあり、ブログ風、企業サイト風、ECサイト風など、目的に合うものを選べます。

### 「プラグイン」で機能を追加

プラグインと呼ばれる拡張機能を入れるだけで、新しい機能を足せます。

- お問い合わせフォーム
- SEO対策
- ショッピングカート
- バックアップ
- 多言語対応
- セキュリティ強化

「テーマで見た目、プラグインで機能」を組み合わせれば、ほとんど何でも実現できる、というのがWordPressの強みです。

## WordPress.com と WordPress.org の違い

<!-- 図提案: WordPress.comとWordPress.orgの構造比較図 | 種別: 構造図 | キャラ: なし | 内容: 左右に2つの建物イラストを並べる。左は「.com=賃貸マンション」で、運営者(WordPress社)のロゴが屋根にあり、住人(ユーザー)は内装のみ変更可能、サーバー/ドメイン管理はマンション側が引き受けるイメージ。右は「.org=持ち家」で、土台に「自分で借りたサーバー」のラベル、建物全体がユーザーの管理範囲で、テーマ/プラグイン/メンテナンスも自分で行う様子を描く。両者の「自由度」と「責任範囲」を建物の所有関係で視覚化し、テキスト比較表よりも違いを直感的に伝える。 -->

ここで混乱しやすいのが、「WordPress.com」と「WordPress.org」の2つがあること。

### WordPress.com

会員登録するだけで使えるブログサービス。無料プランから有料プランまで。サーバーの管理は不要、ただし機能やデザインに制約があります。

### WordPress.org

ソフトをダウンロードして、自分が借りたサーバーで運用する形。自由度は最大、ただしサーバー契約・初期設定・更新管理は自分でやる必要があります。

「いますぐ気軽に書き始めたい」ならWordPress.com、「本格的に育てたい・自由にカスタマイズしたい」ならWordPress.orgが向きます。

## 他にもあるCMS

WordPress以外にもCMSはたくさんあります。用途で選び分けるのが現実的です。

- **はてなブログ、note** 書くことに特化した日本発の人気サービス、サーバー管理不要
- **Wix、STUDIO** ドラッグ＆ドロップで作る、デザイン重視
- **Shopify、BASE** オンラインショップ専用
- **Notion** メモから公開ページまで、新しい形のCMS
- **Movable Type** 日本の企業サイトで根強い人気
- **Drupal、Joomla** 海外の大規模サイトで採用

「自分が書きたいものは何か」「どこまで自由にしたいか」「サーバー管理を引き受けられるか」で、向くサービスが変わってきます。

## WordPressのメリット

### 圧倒的な情報量

「困ったらググれば解決策が出てくる」というのがWordPressの大きな強み。日本語の入門書、解説動画、ブログ記事が膨大に存在します。

### 自由度が高い

テーマとプラグインの組み合わせで、ほぼ何でも作れます。個人ブログから大規模メディアまで対応できる柔軟さです。

### SEOに強い

検索エンジンに見つかりやすい構造になっており、SEOプラグインを足せばさらに強くなります。

### コストを抑えられる

WordPress本体は無料。サーバー代も月数百円から始められ、初期費用が低めです。

### スキルが転用できる

WordPress操作に慣れておくと、ブログ運営の他に副業案件やWeb制作の仕事にも繋がりやすくなります。

## WordPressのデメリット

### セキュリティ対策が必要

普及している分、攻撃の的にもなりやすい。定期的な更新、強いパスワード、セキュリティプラグインの導入が必須になります。

### サーバーの管理が必要

WordPress.org版は、サーバーやドメインを自分で管理することになります。完全に放置できない、というのは知っておくべき点です。

### 表示が重くなりがち

機能が豊富なぶん、初期設定では表示速度が遅くなりやすい傾向があります。キャッシュプラグインやCDNでの最適化が必要になることが多いです。

### プラグインの相性問題

複数のプラグインを入れていると、たまに相性問題で動作がおかしくなることがあります。

### 初期学習コスト

最初は触り慣れる時間が必要です。ノーコード系のWixやSTUDIOと比べると、学習曲線がやや急に感じる人もいます。

::character-dialog{character="yui2" emotion="normal" position="left"}
便利な反面、ちゃんと管理する責任もある、ってことなんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。自由と責任は表裏一体。自分で家を持つようなものじゃ、と思えば見当が付くじゃろう。
::

## ブログを始めるときの選択肢

参考までに、初心者がブログを始めるときの典型的な選び方を並べます。

- **完全に気軽に** はてなブログ、note、Amebaブログ
- **カスタマイズも少しは** WordPress.com
- **本格運用＆自由度** WordPress.org（レンタルサーバー＋独自ドメイン）
- **写真メイン** tumblr、Instagram、note
- **デザイン重視** Wix、STUDIO、Squarespace

「とりあえずやってみたい」ならハードルの低いサービスから始めて、軌道に乗ってきたらWordPressに引っ越す、という人も多いです。

::character-dialog{character="yui2" emotion="normal" position="left"}
私、引きこもりで時間あるから、書くことから始めて軌道に乗ったらWordPressに移る、っていう流れがいいかも。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい選び方じゃ。最初の壁を低くして、まず書く習慣を作る。引っ越しはいつでもできるからの。
::

## まとめ

- CMSはコードを書かずにWebサイトを更新できる仕組み
- WordPressは世界の約4割のサイトで使われている代表的CMS
- WordPress.comは手軽、WordPress.orgは自由度最大
- テーマで見た目、プラグインで機能を拡張できる
- 情報量と自由度が魅力、セキュリティと管理は責任を伴う
- 初心者は気軽なサービスから始めて、必要に応じてWordPressへ

::character-dialog{character="yui2" emotion="happy" position="left"}
CMSとWordPressの関係、ちゃんと整理できた。書きたい気持ちはあるから、まずは手軽なところから始めてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい踏み出しじゃ。書き続けることが何よりの財産になる。道具は途中で替えても、書いた言葉は残っていく。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
今夜、まずnoteの登録だけしてみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
1記事書けば、もう「書く人」じゃ。続けるかは後で決めればよい。
::
