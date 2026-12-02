---
title: "ExcelとGoogleスプレッドシート、どっちを使えばいい？　目的で選び分ける表計算"
description: Excelは老舗の本格派、Googleスプレッドシートはクラウドの共同作業派。価格・機能・共同編集・関数・互換性の違いと、ビジネスと個人での使い分けを初心者向けに整理します。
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
家計簿を作ろうとして、Excelを開くか、Googleスプレッドシートを開くか、毎回ちょっと迷うの。両方ともできること似てる気がするんだけど、結局どっちを使うのが正解？
::

::character-dialog{character="mesa" emotion="normal" position="right"}
両者は出発点の発想が違うのじゃ。今日はそこを整理して、選び方を見ていこう。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
Excelが標準だと思ってたけど、Googleの人気もすごいよね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
昔は完全にExcel一強じゃった。今はGoogleがチーム作業を武器に大きく広がっておる。読み終わるころには、自分用の使い分けが見えるはずじゃ。
::

## どちらも「表計算ソフト」、けれど出発点が違う

ExcelもGoogleスプレッドシートも、表にデータを並べて計算・集計・グラフ化する道具です。基本的にできることは似ています。

ただし、生まれた時代と発想がかなり違います。

### Microsoft Excel

- 1985年生まれ、30年超の老舗
- もとはローカル（自分のPC）で動くソフト
- 後にクラウド対応（Microsoft 365）
- 業界標準として圧倒的シェア

### Google スプレッドシート

- 2006年生まれ
- 最初からクラウドで動く前提
- ブラウザから無料で使える
- 共同編集を強みに広がる

「PCで使う高機能ソフト」がExcel、「みんなで使うクラウドサービス」がGoogle、という出自の違いがそのまま個性になっています。

::character-dialog{character="yui2" emotion="surprised" position="left"}
出発点が違うんだ。だから得意分野も違うんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
そういうことじゃ。同じ表計算でも、設計思想に染まった得意・不得意がある。それを知れば選びやすくなる。
::

## それぞれの強みと弱み

### Excel の強み

- 大量データ（数百万行）の処理に強い
- ピボットテーブル、複雑な関数、高度な分析機能
- マクロ（VBA）で業務自動化
- 完全オフラインで動く
- 業界標準として取引先と揃えやすい
- グラフ表現の自由度が高い

### Excel の弱み

- 有料（個人で月1500円程度、買い切りもあり）
- インストールが必要
- 共同編集はOneDrive経由で可能だがGoogleより不便
- 端末スペックが必要

### Google スプレッドシートの強み

- 完全無料（Googleアカウントだけで使える）
- インストール不要、ブラウザだけでOK
- 自動保存、変更履歴も自動
- 共同編集が極めて滑らか
- どの端末からでも続きが触れる
- Googleフォーム連携でアンケート集計が一発

### Google スプレッドシートの弱み

- ネット環境が原則必須（オフラインモードはあるが制限あり）
- 大量データ処理はExcelより遅い、上限もある
- 高度な分析機能はExcelに分がある
- マクロはApps Script、Excelとは別物

## どんな場面で何を選ぶか

### Excelが向く場面

- 会計・財務など本格的なデータ分析
- 数十万〜数百万行を扱う業務
- 既存のExcelテンプレや業務マクロが多い職場
- オフラインで作業することが多い
- 取引先がExcelで揃えている

### Google スプレッドシートが向く場面

- 複数人で同時に編集したい
- タスク管理・進捗共有
- フォーム回答の自動集計
- スマホでも気軽に編集したい
- お試し・短期間のプロジェクト

「本格分析はExcel、共有・更新はGoogle」を軸にすると外しません。

::character-dialog{character="yui2" emotion="normal" position="left"}
私、家計簿は私一人だけど、毎月どこからでも書き込みたいから、Googleの方が合いそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい判断じゃ。1人利用でも、複数端末で触る用途ならクラウドが軽快じゃ。
::

## 関数はほぼ互換、マクロは別世界

両者の関数は、SUM・AVERAGE・IF・VLOOKUPなど基本部分はほぼ共通です。Excelで覚えた関数の知識は、Googleでもそのまま使えます。

### それぞれ独自の関数

- **Excel独自** XLOOKUP、FILTER、新しいスピル機能、強力な統計関数
- **Google独自** GOOGLEFINANCE（株価取得）、IMAGE（画像表示）、IMPORTRANGE（別シート連携）、ARRAYFORMULA

### マクロは別物

業務自動化のための「マクロ」は、互換性がありません。

- **Excel** VBA（Visual Basic for Applications）
- **Google** Apps Script（JavaScriptベース）

両方を行き来する場合、マクロは作り直しになります。マクロ依存の業務がある会社では、これが移行のハードルになりがちです。

## 互換性と注意点

ExcelファイルをGoogleで開く、Googleで作ったものをExcel形式で書き出す、というのは普通にできます。シンプルな表データならほぼ問題ありません。

ただし、

- **マクロ** 移行できない
- **複雑なグラフ** 細部の見た目がずれることがある
- **一部の特殊な関数** 互換性がない場合あり
- **条件付き書式** 細部のルールが違う

「重要な資料はファイル形式を揃える」「お互いの環境で動作確認する」のが安全です。

## 共同編集の体験差

<!-- 図提案: 共同編集時の画面状態モック | 種別: 構造図 | キャラ: なし | 内容: Googleスプレッドシートの画面モックを描く。表のセル上に3人分のカラー付きカーソル(青=田中・緑=佐藤・赤=鈴木)が別々のセルに同時に表示され、画面右上に3人のアバターアイコンが並ぶ。さらに右側にコメントパネル(「ここの数字、合ってる?」「OK」など複数の吹き出し)を表示し、変更履歴のメニュー(「鈴木が10:30にC4セルを編集」など)も小さく示す。「画面共有しながら全員で書き込む」体験を画面イメージとして具体化する。 -->

Googleスプレッドシートの強みが最も光るのが、共同編集です。

- 複数人が同時に異なるセルを編集
- 誰がいまどこを触っているかが色付きカーソルで分かる
- コメントで議論できる、特定のメンバーに通知
- 変更履歴がすべて自動保存

会議中に画面共有しながら、全員でひとつの表に書き込んでいく、というスタイルが当たり前にできます。

Excelもクラウド経由で共同編集ができるようになりましたが、滑らかさではGoogleの方が一日の長があります。

::character-dialog{character="yui2" emotion="surprised" position="left"}
会議中にみんなで同じ表に書き込めるって、便利すぎる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
革命的な体験じゃ。一度味わうと、メール添付でファイルをやり取りする時代には戻れぬ。
::

## ビジネス現場での実情

会社の文化や契約しているサービスによって、自然と使う方が決まることが多いです。

- **Microsoft 365を契約している会社** Excelが基本
- **Google Workspaceを契約している会社** Googleが基本
- **個人事業主** Googleが多い（無料・気軽）
- **大企業の経理・財務** Excelが根強い

「両方使える」がいまの社会人の現実解になっています。完璧に習得する必要はなく、操作が似ているので両者を行き来できる程度で十分です。

## 個人ユーザーの選び方

個人で使うなら、最初の一歩はGoogleスプレッドシートがおすすめです。

- 無料で始められる
- ブラウザがあれば即使える
- スマホでも操作可能
- 自動保存で安心

慣れてきて、大量データを扱う、本格的な分析、マクロが必要、という場面が出てきたらExcelに移る。両方使えるようになるのが理想ですが、まずGoogleから入って必要に応じてExcel、で困りません。

## 他の選択肢もある

念のため、ExcelとGoogle以外の選択肢にも触れておきます。

- **LibreOffice Calc** 完全無料のオープンソース、Excel互換
- **Apple Numbers** Mac標準、無料、シンプル
- **Airtable** 表とデータベースの中間、新世代
- **Notion** ノートと表が統合された新しい形

「Excel vs Google」だけで世界が回っているわけではありません。用途で最適なものを選ぶ、というのが現代の流儀です。

## まとめ

- どちらも表計算ソフトだが出発点が違う
- Excelは本格派・業界標準・大量データに強い
- Google スプレッドシートは共同編集・無料・手軽
- 関数は基本互換、マクロは互換性なし
- ビジネスでは会社の標準に合わせるのが現実的
- 個人はGoogleから始めて、必要に応じてExcelへ

::character-dialog{character="yui2" emotion="happy" position="left"}
ExcelとGoogle、別物として住み分けてるんだね。私の家計簿はGoogleで、会社の月次レポートはExcel、って分けるとよさそう。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい使い分けじゃ。用途に合わせて道具を選ぶ。それが時間も気力も無駄にしない知恵じゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
共同編集、家族の旅行予算表で試してみる。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
よい使い道じゃ。同じ表をみんなで触る楽しさを、家族で味わってみるとよい。
::
