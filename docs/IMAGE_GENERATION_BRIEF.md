# 画像生成の指示書（2026-11 改装）

サイト「めされよ！」で使う画像を、生成して差し替えるための指示をまとめたものです。上から優先度の高い順に並べています。プロンプトは画像生成にそのまま渡せるよう英語で書き、寸法・置き場所・構図の理由は日本語で添えています。

## 0. 先に決めること

**キャラクターの絵柄をどれに統一するか**を最初に決めてください。いまサイトには絵柄が3種類あり、これがそろっていないことが一番の弱点です。

| 場所 | ファイル | 絵柄 |
|---|---|---|
| トップのヒーロー | `public/hero.webp` | 頭身の低いデフォルメ、塗りは厚め |
| about ページ | `public/about/about-hero-duo-4x5.png` ほか | 頭身が高め、水彩調で淡い |
| 記事の吹き出しアイコン | `public/character-icons/*.png` | ちびキャラ、線がはっきり |

この指示書は **about ページの絵柄（水彩調で淡い）を正とする**前提で書いています。別の絵柄を正にする場合は、「共通の指定」の Style の段落だけ差し替えてください。どの絵柄でも、生成のたびに**正とする絵を参照画像として渡す**と、顔や服がぶれにくくなります。

## 1. 共通の指定

すべてのプロンプトの末尾に、次の3つを付けます。

### 絵柄（Style）

```text
Style: polished Japanese slice-of-life anime illustration with delicate watercolor and colored-pencil texture; soft clean line art; bright, gentle, friendly and refined; flat-to-soft shading, no heavy rendering. Palette: rose red #e11d48 as the single strong accent, pale petal pink #fff1f2, warm ivory #fffaf7, honey yellow #ffd451, sky blue #9bdff3, mint #b5e4d1, ink #2b2528. Backgrounds lean warm ivory and pink, never gray.
```

### キャラクター（登場させる画像だけに付ける）

```text
Characters (keep faces, hair and outfits consistent with the supplied reference images):
- Mesania: a friendly ghost shrine maiden who looks about 15. Very long straight silver-white hair with blunt bangs, red-orange eyes, a thin golden halo floating above her head. White kimono top with red trim and wide sleeves, short red hakama skirt, white thigh-high socks with red dashed trim. Cheerful, confident, teacher-like.
- Yui: a 25-year-old woman, shy and gentle. Long pink hair with two buns on top and one white streak in the bangs, cyan eyes. White hooded jacket over a purple dress, black thigh-high socks. Curious, slightly unsure, warm.
```

### 禁止事項（Constraints）

```text
Constraints: no text, no letters, no numbers, no logos, no watermark, no UI screenshots, no real brand marks or real product designs, no photorealism, no 3D render, no dark or neon look, no gray or desaturated background, nothing scary or threatening.
```

文字を画像に入れない理由は、サイト側でHTMLの文字を重ねるためです。OGPだけ例外で、文字の指定を個別に書いています。

### 納品の形

- 形式は WebP（透過が要るものだけ PNG）。色空間は sRGB。
- ファイル名と置き場所は各項目に書いたとおりにしてください。同じ名前で上書きすれば、コードの変更なしで差し替わるものには **（差し替えのみ）** と書いています。
- 目安の容量は、ヒーローが 200KB 以下、アイキャッチが 120KB 以下、アイコンが 40KB 以下です。

---

## 2. 最優先（サイトの顔）

### 2-1. トップのヒーロー（PC）

- **寸法**: 2944×1664（16:9）
- **置き場所**: `public/hero.webp` **（差し替えのみ）**
- **構図の制約**: 画面の**右45%**に文字のパネルが重なります。上端60pxはヘッダーに隠れます。キャラクターのまわりに「API」「Wi-Fi」などの丸いラベルが漂うので、キャラクターの頭上と左下に少し余白が要ります。下端は白っぽくぼかして次の帯につなげます。

```text
Use case: hero key visual for the top page of a beginner-friendly IT glossary website.
Asset type: wide landscape illustration, 16:9.
Primary request: Mesania and Yui together at a desk in a bright, cozy room. Yui sits on a chair with an open laptop, looking at the screen with a small relieved smile. Mesania leans in from behind her left shoulder, pointing at the screen and explaining cheerfully. They look like a teacher and a student who get along well.
Scene/backdrop: a sunlit room in warm ivory and pale pink. A large window with soft morning light, sheer curtains, a few plants, a bookshelf out of focus. The right side of the room is open and simple: a pale wall and soft light, with only faint shapes.
Composition/layout: both characters fill the LEFT 55% of the frame, shown from the knees up. The RIGHT 45% must stay calm, bright and low-detail because HTML text is placed there. Leave a little empty air above the characters' heads and at the lower left corner. Keep the top 4% of the image free of important detail. The bottom edge fades to a light, simple floor.
```

＋ 共通の Style、Characters、Constraints

### 2-2. トップのヒーロー（スマホ）

- **寸法**: 1600×1000（16:10）
- **置き場所**: `public/hero-mobile.webp`
- **注意**: いまはPC用の絵の左側を切り出して表示しています。専用の絵を用意する場合は、コード側の対応（小さな変更）が必要です。用意しない場合はこの項目を飛ばしてください。
- **構図の制約**: 文字は絵の下に置くので、絵の中に文字用の余白は要りません。右側に丸いラベルが3つ漂います。

```text
Use case: hero key visual for the mobile top page of a beginner-friendly IT glossary website.
Asset type: landscape illustration, 16:10.
Primary request: the same scene as the desktop hero: Yui sitting with an open laptop, Mesania leaning in from behind and pointing at the screen.
Composition/layout: both characters centered slightly LEFT, shown from the waist up, large in the frame. Leave soft empty space on the RIGHT 30% (pale wall and window light) for small floating labels. No important detail in the top 6%.
```

＋ 共通の Style、Characters、Constraints

### 2-3. シェア画像（OGP）

- **寸法**: 1200×630
- **置き場所**: `public/ogp.webp` **（差し替えのみ）**
- **参照画像**: ロゴ `public/logo.webp` を渡して、そのまま使わせてください。
- **構図の制約**: XやLINEでは四隅が切れることがあるので、上下左右60pxには大事なものを置きません。

```text
Use case: Open Graph social preview card for the whole website.
Asset type: complete 1200x630 landscape card, no browser chrome.
Primary request: a clean, high-impact social card. Place the supplied logo artwork faithfully, large and crisp, in the left-center. Under the logo, set exactly this Japanese line in a rounded bold typeface, rose red on ivory: 「IT用語、もう怖くない」. On the right, Mesania and Yui from the chest up, smiling toward the viewer, Yui holding a smartphone.
Scene/backdrop: warm ivory to pale pink background with a few soft floating shapes (circles, a speech bubble, a small star) in rose, honey yellow and sky blue.
Composition/layout: logo and line occupy the left 55%; characters occupy the right 40%; keep 60px safe margins on all sides.
Constraints: the only text allowed is the supplied logo and the exact line above, both perfectly readable; no other letters; no extra logos; no watermark; no UI.
```

＋ 共通の Style、Characters（Constraints はこの項目のものを使う）

---

## 3. 記事のアイキャッチ（一覧と記事ページの上部）

いまは**204本中174本が同じ部屋の絵**（`heya_blue`）です。一覧に同じ絵が並ぶのが、サイトが素人っぽく見える最大の原因なので、ここが次の優先です。

204枚を一度に作る必要はありません。次の順で進めるのをおすすめします。

1. まず**テーマ別の背景15枚**（3-2）を作り、記事のタグに応じて割り当てる。これで同じ絵が並ぶ状態は解消します。割り当てはスクリプトで一括にできます。
2. そのあと、読まれている記事から順に**記事ごとの1枚**（3-3）に置き換えていく。

### 3-1. アイキャッチ共通の構図

- **寸法**: 1600×900（16:9）
- **置き場所**: `public/article/eyecatch/<名前>.webp`
- **構図の制約**（記事ページでは絵の上に2つのものが重なります）:
  - **上の35%**にタイトルの吹き出しが載ります。上部は空や壁など、単純な面にしてください。
  - **右下**にキャラクターの立ち絵が重なります。右下の4分の1には主役のモチーフを置きません。
  - つまり主役のモチーフは**中央から左下**に置きます。
  - 一覧のカードでは小さく表示されるので、モチーフは大きく1〜2個に絞ります。
- **キャラクターは描きません**（立ち絵を別に重ねるため）。

各テーマのプロンプトの前後に、次を付けます。

```text
Use case: article header background for a beginner-friendly IT glossary website.
Asset type: landscape illustration, 16:9, no characters, no people.
Composition/layout: the main motif sits in the center-to-lower-LEFT area, large and simple. The TOP 35% is a calm plain surface (wall, sky or soft light) because a title balloon is overlaid there. The LOWER-RIGHT quarter is quiet and low-detail because a character cutout is overlaid there. One or two motifs only; readable even as a small thumbnail.
```

＋ 共通の Style、Constraints

### 3-2. テーマ別の背景（15枚）

`Primary request:` の後ろに入れる内容です。括弧内はファイル名と、割り当てるタグや連載です。

| # | ファイル名 | 割り当て | Primary request |
|---|---|---|---|
| 1 | `theme-web-service` | Webサービス | A tidy desk with an open laptop showing abstract colorful blocks like a website layout, a mug beside it, a window with soft light behind. |
| 2 | `theme-smartphone` | デバイス（スマホ系） | A smartphone standing on a small stand on a wooden table, with rounded app-like tiles floating gently out of the screen as soft shapes, earphones beside it. |
| 3 | `theme-computer` | デバイス（パソコン・周辺機器） | A desktop corner with a monitor, keyboard and mouse seen slightly from above, a small potted plant, warm lamp light. |
| 4 | `theme-security` | セキュリティ | A sturdy but cute padlock and a small key resting on a desk next to a closed notebook, a soft shield-shaped paper cutout pinned on the wall. Reassuring, not alarming. |
| 5 | `theme-account` | アカウント、パスワード | A row of small house-shaped mailboxes on a pale wall, each a different pastel color with a tiny keyhole, one door slightly open with warm light inside. |
| 6 | `theme-software` | ソフトウェア、アプリ | A shelf of colorful rounded boxes and jars like a toy shop, each with a simple abstract symbol (circle, star, wave), one box open on the table. |
| 7 | `theme-network` | 通信、ネットワーク、Wi-Fi | A living room corner with a small home router on a shelf, gentle curved lines of light spreading from it across the room toward a sofa. |
| 8 | `theme-cloud` | クラウド、バックアップ | A window open to a bright sky with a few plump clouds, small paper documents and photos floating up toward the clouds like kites. |
| 9 | `theme-file` | ファイル、拡張子、保存 | An open drawer cabinet with neatly sorted colorful folders and index tabs, one folder pulled halfway out, a paper clip on the desk. |
| 10 | `theme-browser` | ブラウザー、キャッシュ、Cookie | A round window frame like a porthole looking out on a miniature town with paths leading in many directions, a plate with two cookies on the windowsill. |
| 11 | `theme-programming` | プログラミング | A workbench with building blocks stacked into a small machine, a blank blueprint sheet, a pencil and a ruler. |
| 12 | `theme-ai` | AI 関連 | A friendly round desk robot the size of a teapot beside a stack of books, a soft glowing sphere hovering above its open hand. |
| 13 | `theme-origin-study` | IT語源ものがたり（基本） | An old-fashioned study desk with an open thick dictionary, a brass desk lamp, a globe and a feather pen, warm evening light through a window. |
| 14 | `theme-origin-journey` | IT語源ものがたり（人名・地名由来） | An antique map spread on a table with a compass, a small sailing ship model and a magnifying glass, postcards pinned on the wall. |
| 15 | `theme-incident` | セキュリティ事件簿 | A detective-style desk, bright and tidy: a closed case folder tied with a ribbon, a magnifying glass, a desk lamp, a corkboard with blank cards connected by red string on the wall. Curious and calm, never dark. |

### 3-3. 記事ごとの1枚（あとから順に）

記事ごとに作るときは、3-1 の前後の文をそのまま使い、`Primary request:` だけを記事に合わせて書きます。書き方の型は次のとおりです。

```text
Primary request: <その用語を、身近な物1〜2個で表した静物>. <置かれている場所と光>.
```

例（「二段階認証」の記事）:

```text
Primary request: A front door with two different locks, one above the other, a small key in the lower lock and a smartphone resting on the doormat. A bright entrance hall with morning light.
```

用語を図解しようとせず、**記事の導入で使っているたとえ**をそのまま絵にすると、本文とつながります。

---

## 4. キャラクターの素材

### 4-1. 立ち絵（記事ページの右下に重なる）

いまは174本が同じ立ち絵（`yui_stand`）です。ポーズが数種類あると、記事ごとの表情が出ます。

- **寸法**: 900×1500、**背景は透過**（PNG または透過WebP）
- **置き場所**: `public/article/chara/<名前>.webp`
- **構図の制約**: 全身、正面からやや斜め。足元まで入れます。画面に対して小さく表示されるので、線ははっきり、ポーズは大きく。

```text
Use case: character cutout overlaid on article header images.
Asset type: full-body standing character on a fully transparent background, portrait 3:5.
Primary request: <下の表のポーズ>
Composition/layout: whole body from head to shoes inside the frame with a small margin, facing slightly toward the left of the image. Clean silhouette, no ground shadow, no background objects.
```

＋ 共通の Style、Characters（該当する1人だけ）、Constraints

| ファイル名 | ポーズ |
|---|---|
| `yui-wonder` | Yui tilting her head with a finger on her chin, curious. |
| `yui-phone` | Yui holding a smartphone in both hands, looking at it with a slightly puzzled face. |
| `yui-relief` | Yui with a hand on her chest, smiling with relief. |
| `mesa-explain` | Mesania raising one index finger, explaining cheerfully. |
| `mesa-proud` | Mesania with hands on her hips, proud and friendly. |
| `mesa-think` | Mesania with arms crossed and eyes looking up, thinking. |

### 4-2. 吹き出しのアイコン（絵柄を変える場合だけ）

絵柄を about の水彩調に統一する場合は、会話のアイコン14枚も作り直しが必要です。いまの絵柄のままにするなら不要です。

- **寸法**: 512×512、背景は淡い単色（メサニアは `#fff1f2`、ユイは `#eef6ff`）
- **置き場所**: `public/character-icons/<キャラ>_<表情>.png` **（差し替えのみ）**
- **キャラ**: `mesa`、`yui2`
- **表情**: `normal`、`happy`、`surprised`、`panic`、`angry`、`cry`、`excited`

```text
Use case: small round avatar shown next to speech balloons in articles.
Asset type: square bust-up portrait, head and shoulders, centered, flat pale background.
Primary request: <キャラクター名> with a <表情> expression. The face is large and readable at 64px.
Composition/layout: head fills about 70% of the frame, eyes on the upper-middle line, same framing and same lighting across all 14 images so they look like one set.
```

＋ 共通の Style、Characters（該当する1人だけ）、Constraints

表情の英語は次を使ってください。normal = calm gentle smile / happy = big bright smile with closed eyes / surprised = wide eyes and small open mouth / panic = flustered with sweat drops / angry = puffed cheeks, lightly annoyed, still cute / cry = teary eyes, about to cry / excited = sparkling eyes, leaning forward

---

## 5. あると良いもの

### 5-1. 連載ごとのシェア画像（4枚）

いまは連載ページをシェアすると、サイト共通の画像が出ます。連載ごとの画像があると、SNSでの見分けがつきます。用意する場合は、コード側の対応（小さな変更）が必要です。

- **寸法**: 1200×630
- **置き場所**: `public/ogp-<連載>.webp`（`it-term`、`name-origin`、`security-incident`、`motion`）
- **色**: 連載ごとの色を背景の主役にします。

| 連載 | 背景の色 | 絵の内容 |
|---|---|---|
| ITことば帖 | ローズ `#fff1f2` と `#ff6b8b` | Two large speech balloons, one filled rose and one white with a rose outline, floating among small everyday devices (a smartphone, a router, a laptop). |
| IT語源ものがたり | はちみつ色 `#fff5d9` と `#ffb938` | An open book with a large four-pointed star rising from its pages, small stars around it, an old map texture faintly in the background. |
| セキュリティ事件簿 | 水色 `#eaf6fa` と `#4cb8d9` | A large friendly shield with a check mark, a magnifying glass leaning against it, a tidy case folder beside it. |
| CSSアニメ図鑑 | ミント `#eef9f4` と `#3dcf9f` | A circle, a rounded square and a triangle mid-motion with soft motion trails, like a playful diagram of movement. |

```text
Use case: Open Graph social preview card for one series of the website.
Asset type: complete 1200x630 landscape card, no characters.
Primary request: <表の絵の内容>
Composition/layout: the motif group sits on the RIGHT 50%, large. The LEFT 50% is a calm flat area in the series background color, left empty for a title that is added later. 60px safe margins on all sides.
```

＋ 共通の Style、Constraints

### 5-2. 見つからないとき・空のときの絵（2枚）

- **寸法**: 800×600、背景は透過
- **置き場所**: `public/illust/not-found.webp`、`public/illust/empty.webp`

| ファイル名 | 使う場所 | Primary request |
|---|---|---|
| `not-found` | 404ページ | Yui holding a paper map upside down, looking around with a lost but not sad expression; Mesania floating beside her, pointing the right way with a smile. |
| `empty` | 検索で何も見つからないとき | Yui peeking into an empty drawer with a puzzled face, a small magnifying glass in her hand. |

```text
Use case: small spot illustration for an empty or error state.
Asset type: characters with a few props on a fully transparent background, 4:3.
Composition/layout: the group is centered with generous empty margin, clean silhouette, no ground shadow.
```

＋ 共通の Style、Characters、Constraints

---

## 6. 記事の中の図（別の流れで進めるもの）

記事と下書きの中には、図の案が **438個** 書き込まれています（`<!-- 図提案: ... -->` というコメント）。1つずつに「何を、どう並べて、どこを強調するか」が書いてあるので、そのコメントの「内容」をそのまま `Primary request` に使えます。

数が多いので、記事を公開用に仕上げるタイミングで、その記事のぶんだけ作るのが現実的です。図の共通の指定は次のとおりです。

- **寸法**: 1600×900（表や流れ図で縦長になるものは 1200×1500）
- **置き場所**: `public/article/figure/<記事のslug>-<連番>.webp`

```text
Use case: explanatory diagram inside a beginner-friendly IT article.
Asset type: flat infographic-style illustration on a warm ivory #fffaf7 background.
Primary request: <図提案コメントの「内容」を英訳したもの>
Style: flat rounded shapes, soft clean outlines in ink #2b2528, generous spacing, at most three accent colors chosen from rose #e11d48, honey #ffd451, sky blue #9bdff3 and mint #b5e4d1. One clear focal point.
Composition/layout: elements arranged left to right in reading order with simple arrows; leave blank label areas (empty rounded rectangles) where captions belong.
Constraints: no text, no letters, no numbers inside the image; captions are added in HTML. No logos, no real brand marks, no photorealism, no 3D.
```

図に文字を入れないのは、生成画像の日本語が崩れやすいことと、あとで文言を直せるようにするためです。キャラクターを入れる指定がある図（コメントの「キャラ」欄）だけ、共通の Characters を付けてください。

---

## 7. 枚数のまとめ

| 優先 | 内容 | 枚数 | コード側の対応 |
|---|---|---|---|
| 1 | ヒーロー（PC） | 1 | 不要（差し替えのみ） |
| 1 | シェア画像（OGP） | 1 | 不要（差し替えのみ） |
| 2 | アイキャッチ テーマ別 | 15 | 記事への割り当てが必要 |
| 2 | 立ち絵 | 6 | 記事への割り当てが必要 |
| 3 | ヒーロー（スマホ） | 1 | 小さな変更が必要 |
| 3 | 連載ごとのシェア画像 | 4 | 小さな変更が必要 |
| 3 | 見つからない・空の絵 | 2 | 小さな変更が必要 |
| 任意 | 吹き出しのアイコン | 14 | 不要（絵柄を変える場合だけ作る） |
| 随時 | 記事ごとのアイキャッチ | 最大204 | 記事ごとに指定 |
| 随時 | 記事の中の図 | 最大438 | 記事ごとに挿入 |

優先1と2の計23枚がそろうと、トップ・一覧・記事ページ・シェアの見た目がすべて入れ替わります。
