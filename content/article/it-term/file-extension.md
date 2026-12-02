---
title: "拡張子って何？　.jpgや.pdfがファイル名の後ろについている理由"
description: ファイルの後ろにある.jpgや.pdfは拡張子と呼ばれ、中身の種類をパソコンに伝える目印です。役割や代表的な種類、勝手に変えるとどうなるか、開けないときの対処までを身近な例で解説する。
created_at: 2026-05-04
updated_at: 2026-05-25
blog_tags:
  - IT用語
  - 初心者向け
  - 拡張子
eyecatch: /article/it-term/eyecatch/file-extension.png
chara: /article/it-term/chara/file-extension.png
isArchived: false
difficulty: beginner
ogp_image: https://mesa.ink/ogp.webp
---

::character-dialog{character="yui2" emotion="normal" position="left"}
弟から送ってもらった写真、ファイル名の後ろが.heicってなってて私のパソコンだと開けなかったんだよね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
それが**拡張子**じゃ。「これはこういう中身じゃ」と知らせる目印で、これがないと開き方が決まらないのじゃ。
::

::character-dialog{character="yui2" emotion="normal" position="left"}
あの点とアルファベット、中身を教える役目だったんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
普段は裏方じゃから気にしないのも無理はない。今日はその働きを見ていくぞ。
::

## 拡張子はファイルの中身を示すラベル

「旅行写真.jpg」「請求書.pdf」のように、ファイル名末尾の**ピリオドと数文字のアルファベット**が拡張子です。前は自由に決められ、後ろがファイルの種類を表します。

ファイルはパソコンの中では0と1の並びで保存され、中身を覗いても写真か文書かは区別がつきません。外側に**封筒のラベル**のように種類を貼っておくのが拡張子の役目です。

### 同じ画像でも拡張子は分かれる

ややこしいのは、同じ画像でも種類が違うこと。スマホ写真は.jpgや.heic、スクショは.png、動くスタンプは.gif。保存の仕方が違うため別のラベルが割り当てられています。

::character-dialog{character="yui2" emotion="normal" position="left"}
スクショが.pngなのも拡張子の話だったんだね。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
中身の作りが違うのじゃ。スクショは文字をくっきり残したいから.pngが選ばれておる。
::

## 拡張子があるからアプリは正しく開ける

拡張子の一番大事な仕事は**ダブルクリックでどのアプリを起動するかを決めること**です。.xlsxならExcel、.pdfならPDF表示アプリが立ち上がるのは、パソコンが拡張子で担当アプリを呼び出しているからです。

新しい画像アプリを入れた途端、写真をダブルクリックすると見慣れないアプリが起動するようになった経験はないでしょうか。入れたアプリが.jpg担当を自分に書き換えたために起きます。戻したいときはWindowsの**規定のアプリ**から付け替えられます。

### iPhoneの.heicで困ったときの逃げ道

.heicは画質そのままで容量を抑えられるiPhoneの新形式で、Windowsや古いAndroidだと標準で開けません。送る側のiPhoneで**設定→カメラ→フォーマット**を**互換性優先**にすると、以降の写真は.jpgで保存されて誰でも開けます。

## 拡張子を書き換えても中身は変わらない

.pngを.jpgに書き換えれば変換できそうに見えますが、それは起きません。拡張子はあくまで**外側のラベル**で、中身そのものは書き換わらないからです。表だけ張り替えるとアプリが「ラベルと中身が違う」と混乱してエラーになります。

本当に形式を変えたいときは**変換**が必要です。Windowsの**ペイント**やMacの**プレビュー**で開いて別形式で書き出します。ファイル名を編集中にピリオドから後ろを消してしまった事故も、中身は無事なので元の拡張子を打ち直せば開けます。

::character-dialog{character="yui2" emotion="surprised" position="left"}
ファイル名いじってて.jpgまで消しちゃったことある気がする。あれって戻せたんだ。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
中身は消えておらないからのう。慌てて捨てる前に書き直してみるのが先じゃ。
::

## 隠された拡張子に騙されない

Windowsの初期設定では**有名な拡張子は隠されて表示されません**。「家族写真.jpg」が画面上で「家族写真」とだけ見える、あれです。

メール添付でよくある手口が「**写真.jpg.exe**」というファイル。.exeはWindowsの実行ファイルで、開くと勝手に何かが動き出します。拡張子が隠れていると画面には「写真.jpg」としか見えず、写真のつもりで開いて被害に遭います。

エクスプローラー上部の**表示**メニューから**ファイル名拡張子**にチェックを入れれば末尾が見え、こうした偽装を見抜けます。

<!-- 図提案: 拡張子を隠した状態 vs 表示した状態のエクスプローラー画面 | 種別: 比較表 | キャラ: ユイ・メサニア | 内容: 横並び2枚のWindowsエクスプローラー風モックアップ。左「拡張子を隠した状態」: ファイル一覧に「家族写真」「請求書」「写真です」が並び、すべて画像アイコン風に見える。右「拡張子を表示した状態」: 同じ一覧が「家族写真.jpg」「請求書.pdf」「写真です.jpg.exe」と表示され、3つ目だけ末尾が.exeで赤マーカー。本文で説明する偽装の見抜き方を、実際にユーザーが目にする画面の差として示す。テキストでは伝わらない見た目の違いが図で初めて成立。左の「写真です」を開こうとしているユイが「え、普通の写真ファイルだよね？」とやや不安そうな吹き出し、右の「写真です.jpg.exe」の赤マーカーをメサニアが指さして「末尾が.exeじゃ。これが偽装の正体、開いてはいかんのじゃ」と警告する構図。 -->


::character-dialog{character="yui2" emotion="panic" position="left"}
前にメールで「写真です」って届いたやつ、開きそうになったことあったかも。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
怪しいと感じたら送り主に「これ送った？」と確かめるのが一番じゃ。アイコンの見た目も偽装されるからのう。
::

## まとめ

- 拡張子はファイル名末尾につく、中身の種類を示すラベル
- パソコンは拡張子を見てどのアプリで開くかを決めている
- 書き換えても中身は変わらない。変えたいなら変換が必要
- Windowsは初期設定で拡張子を隠している。見える設定にすると安全

::character-dialog{character="yui2" emotion="happy" position="left"}
拡張子って、ただの飾りじゃなくてパソコンへのお知らせだったんだね。
::

::character-dialog{character="mesa" emotion="happy" position="right"}
中身が見えるようになると、変な添付に一歩立ち止まれる。それだけで安全度は一段上がるのじゃ。
::

::character-dialog{character="yui2" emotion="happy" position="left"}
今度.heicが届いたら、慌てずに形式変えてって言えそうかも。
::

::character-dialog{character="mesa" emotion="normal" position="right"}
能動的に動けるようになるのは何よりじゃ。弟も少し見直すかもしれないぞ。
::
