# 記事内コンポーネントガイド

このドキュメントでは、Markdown記事（`content/article/**/*.md`）内で使用できるコンポーネントの使い方を説明します。

---

## 📚 目次

1. [character-dialog - キャラクター会話](#character-dialog---キャラクター会話)
2. [code-preview - インタラクティブコードプレビュー](#code-preview---インタラクティブコードプレビュー)
3. [smart-quiz - クイズコンポーネント](#smart-quiz---クイズコンポーネント)
4. [expansion-panel - 折りたたみパネル](#expansion-panel---折りたたみパネル)

---

## character-dialog - キャラクター会話

記事内でキャラクター同士の会話を表示するコンポーネントです。「めされよ！」の特徴的な会話形式を実現します。

### 基本構文

```markdown
::character-dialog{character="mesa" emotion="normal" position="left"}
会話の内容をここに書くのじゃ
::
```

### パラメータ

| パラメータ | 型 | 必須 | 説明 | デフォルト値 |
|-----------|-----|------|------|-------------|
| `character` | `string` | ✅ 必須 | キャラクター名 | - |
| `emotion` | `string` | ❌ 任意 | 感情表現 | `'normal'` |
| `position` | `string` | ❌ 任意 | 吹き出しの位置 | `'left'` |

#### character（キャラクター名）
- `"mesa"` - メサニア（先生キャラ）
- `"yui2"` - ユイ（生徒キャラ）

#### emotion（感情表現）
- `"normal"` - 通常
- `"happy"` - 嬉しい
- `"surprised"` - 驚き
- `"panic"` - 慌てる
- `"angry"` - 怒り
- `"cry"` - 泣く

#### position（吹き出しの位置）
- `"left"` - 左寄せ（デフォルト）
- `"right"` - 右寄せ

### 使用例

#### 例1: 基本的な会話

```markdown
::character-dialog{character="mesa" emotion="normal" position="left"}
今日はHTMLについて学ぶのじゃ
::

::character-dialog{character="yui2" emotion="happy" position="right"}
よろしくお願いします！
::
```

#### 例2: 感情表現を使った会話

```markdown
::character-dialog{character="yui2" emotion="surprised" position="left"}
え！そんな方法があるんだ！
::

::character-dialog{character="mesa" emotion="happy" position="right"}
そうじゃ。便利じゃろう？
::
```

#### 例3: positionを省略（左寄せ）

```markdown
::character-dialog{character="mesa" emotion="normal"}
positionを省略すると、自動的に左寄せになるのじゃ
::
```

### レスポンシブ対応

- **デスクトップ**: アイコン80px、吹き出し最大500px
- **モバイル（500px以下）**: アイコン48px、吹き出しは画面幅に合わせて自動調整

### 画像URL形式

キャラクター画像は以下の形式で自動生成されます：

```
https://res.cloudinary.com/dqlzsiigv/image/upload/v1716355617/blog/chara-icon/{character}_{emotion}.webp
```

例: `mesa_happy.webp`, `yui2_surprised.webp`

---

## code-preview - インタラクティブコードプレビュー

HTML/CSS/JavaScriptのコードをライブプレビューできるコンポーネントです。

### 基本構文

````markdown
::code-preview
```html
<!DOCTYPE html>
<html>
<head>
  <title>サンプル</title>
  <style>
    body { font-family: sans-serif; }
  </style>
</head>
<body>
  <h1>Hello World</h1>
</body>
</html>
```
::
````

### 機能

1. **タブ切り替え**: HTML、CSS、JavaScriptを個別に表示
2. **レイアウト切り替え**:
   - 横並び（コード｜プレビュー）
   - 縦並び（コード／プレビュー）
3. **コードコピー**: ワンクリックでコードをクリップボードにコピー
4. **リサイズ**: プレビュー領域のサイズ調整可能

### コード形式

#### HTML + CSS + JavaScript

````markdown
::code-preview
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    .box {
      width: 100px;
      height: 100px;
      background: blue;
    }
  </style>
</head>
<body>
  <div class="box"></div>
  <script>
    console.log('Hello!');
  </script>
</body>
</html>
```
::
````

#### HTMLのみ

````markdown
::code-preview
```html
<h1>シンプルな見出し</h1>
<p>段落テキスト</p>
```
::
````

### VS Codeスニペット

効率的に記述するためのスニペットが用意されています：

- `codepreview` + Tab → 基本テンプレート
- `codepreviewjs` + Tab → JavaScript込みテンプレート
- `codepreviewhtml` + Tab → HTML + CSSテンプレート
- `codeproblem` + Tab → 練習問題用テンプレート

### 注意事項

1. **インデント**: コードブロック内のインデントは自動修正されます（`npm run fix-indent`）
2. **サンドボックス**: iframeのsandbox属性により、スクリプトは制限された環境で実行されます
3. **レスポンシブ**: モバイルでは自動的に縦並びレイアウトになります

詳細は [code-preview-workflow.md](./code-preview-workflow.md) を参照してください。

---

## smart-quiz - クイズコンポーネント

記事の理解度を確認するためのインタラクティブなクイズコンポーネントです。

### 基本構文

```markdown
::smart-quiz{saveKey="html-basics-quiz" :questions='[QUESTIONS_ARRAY]'}
::
```

### パラメータ

| パラメータ | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| `saveKey` | `string` | ✅ 必須 | クイズ進捗を保存するユニークなキー |
| `questions` | `array` | ✅ 必須 | 問題オブジェクトの配列（JSON形式） |

### 問題オブジェクトの構造

```json
{
  "id": "問題のユニークID",
  "question": "問題文",
  "options": ["選択肢1", "選択肢2", "選択肢3", "選択肢4"],
  "correctAnswer": "正解の選択肢",
  "explanation": "解説文",
  "difficulty": "easy",
  "category": "カテゴリー名"
}
```

#### 問題フィールド詳細

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| `id` | `string` | ✅ 必須 | 問題のユニークID（例: `"q1"`, `"html-intro-1"`） |
| `question` | `string` | ✅ 必須 | 問題文 |
| `options` | `string[]` | ✅ 必須 | 選択肢の配列（通常4つ） |
| `correctAnswer` | `string` | ✅ 必須 | 正解の選択肢（`options`のいずれかと完全一致） |
| `explanation` | `string` | ❌ 任意 | 解説文（正解後に表示） |
| `difficulty` | `string` | ❌ 任意 | 難易度（`easy`, `medium`, `hard`） |
| `category` | `string` | ❌ 任意 | カテゴリー名（統計用） |

### 使用例

#### 例1: 単一問題

```markdown
::smart-quiz{saveKey="html-doctype-quiz" :questions='[
  {
    "id": "q1",
    "question": "HTML5のDOCTYPE宣言はどれ？",
    "options": [
      "<!DOCTYPE html>",
      "<!DOCTYPE HTML5>",
      "<DOCTYPE html>",
      "<!DOCUMENT html>"
    ],
    "correctAnswer": "<!DOCTYPE html>",
    "explanation": "HTML5では、シンプルに<!DOCTYPE html>と書くだけでOKです。",
    "difficulty": "easy",
    "category": "HTML基礎"
  }
]'}
::
```

#### 例2: 複数問題

```markdown
::smart-quiz{saveKey="css-basics-quiz" :questions='[
  {
    "id": "css-q1",
    "question": "CSSで文字色を赤にするプロパティは？",
    "options": ["color: red;", "text-color: red;", "font-color: red;", "text: red;"],
    "correctAnswer": "color: red;",
    "explanation": "文字色を指定するには、colorプロパティを使います。",
    "difficulty": "easy",
    "category": "CSS基礎"
  },
  {
    "id": "css-q2",
    "question": "CSSで背景色を指定するプロパティは？",
    "options": ["background-color", "bg-color", "color-background", "bgcolor"],
    "correctAnswer": "background-color",
    "explanation": "背景色を指定するには、background-colorプロパティを使います。",
    "difficulty": "easy",
    "category": "CSS基礎"
  }
]'}
::
```

### 機能

1. **進捗表示**: 現在の問題番号と総問題数を表示
2. **タイマー**: 解答時間を計測（オプション）
3. **難易度表示**: 各問題の難易度をバッジで表示
4. **解説表示**: 正解後に解説を表示
5. **結果画面**:
   - スコア（正解率）
   - カテゴリ別スコア
   - 全問題の正誤一覧
6. **進捗保存**: LocalStorageに保存され、再訪問時も続きから開始可能

### 難易度レベル

| 値 | ラベル | 説明 |
|-----|--------|------|
| `"easy"` | 初級 | 基本的な知識を問う問題 |
| `"medium"` | 中級 | 応用的な知識を問う問題 |
| `"hard"` | 上級 | 高度な知識や実践的な問題 |

### saveKeyの命名規則

重複を避けるため、以下の形式を推奨します：

```
{カテゴリ}-{トピック}-quiz
```

例:
- `"html-basics-quiz"`
- `"css-flexbox-quiz"`
- `"js-array-methods-quiz"`
- `"git-fundamentals-quiz"`

### 注意事項

1. **JSON形式**: `questions`の値は有効なJSON形式である必要があります
2. **クォート**: 文字列は必ずダブルクォート（`"`）で囲む
3. **エスケープ**: 文字列内にダブルクォートを含む場合は `\"` でエスケープ
4. **改行**: JSONの可読性のため、1行に収める必要はありません
5. **saveKey**: 各クイズで重複しないユニークな値を設定
6. **id**: 問題ごとにユニークなIDを設定

### テンプレート

詳細なテンプレートは [smart-quiz-template.md](./smart-quiz-template.md) を参照してください。

---

## expansion-panel - 折りたたみパネル

補足情報や詳細説明を折りたたんで表示するコンポーネントです。

### 基本構文

```markdown
::expansion-panel{title="詳細を見る"}
ここに折りたたまれた内容を書きます。

- リスト項目1
- リスト項目2
::
```

### パラメータ

| パラメータ | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| `title` | `string` | ❌ 任意 | パネルのタイトル（クリックで開閉） |

### 使用例

#### 例1: 補足情報

```markdown
::expansion-panel{title="より詳しい説明"}
ここでは、より高度な内容や補足情報を記載します。

初心者は読み飛ばしても問題ありません。
::
```

#### 例2: 参考資料

```markdown
::expansion-panel{title="参考リンク"}
- [MDN Web Docs](https://developer.mozilla.org/)
- [W3C HTML仕様](https://html.spec.whatwg.org/)
::
```

### 特徴

- **初期状態**: 閉じた状態で表示
- **アイコン**: 開閉状態を示すアイコンが自動表示
- **アニメーション**: スムーズな開閉アニメーション

---

## 💡 コンポーネント使用のベストプラクティス

### 1. character-dialog

- **会話のリズム**: 左右交互に配置すると読みやすい
- **感情表現**: 会話の内容に合った感情を選ぶ
- **適度な使用**: 長文の説明は通常のテキストで、要点は会話で

```markdown
<!-- ✅ 良い例 -->
::character-dialog{character="yui2" emotion="surprised" position="left"}
え！そうだったんだ！
::

::character-dialog{character="mesa" emotion="happy" position="right"}
そうじゃ。驚いたじゃろう？
::
```

### 2. code-preview

- **完全なHTMLを提供**: `<!DOCTYPE html>`から始める完全なHTMLを推奨
- **シンプルな例**: 1つの概念に集中した短いコード
- **コメント**: コードにコメントを付けて理解を助ける

````markdown
<!-- ✅ 良い例 -->
::code-preview
```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <title>flexboxの基本</title>
  <style>
    /* フレックスコンテナ */
    .container {
      display: flex;
      gap: 10px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div>アイテム1</div>
    <div>アイテム2</div>
  </div>
</body>
</html>
```
::
````

### 3. smart-quiz

- **適切な位置**: 記事の最後、または各セクションの終わりに配置
- **問題数**: 3〜5問程度が理想的
- **解説**: 正解だけでなく、なぜその答えなのかを説明する

```markdown
<!-- ✅ 良い例 -->
::smart-quiz{saveKey="article-slug-quiz" :questions='[
  {
    "id": "q1",
    "question": "この記事で学んだ重要な概念は？",
    "options": ["選択肢A", "選択肢B", "選択肢C", "選択肢D"],
    "correctAnswer": "選択肢A",
    "explanation": "選択肢Aが正解です。なぜなら、記事で説明した通り...",
    "difficulty": "medium",
    "category": "HTML"
  }
]'}
::
```

### 4. expansion-panel

- **補足情報**: メインコンテンツを邪魔しない補足として使う
- **高度な内容**: 初心者向け記事で高度な説明をする際に活用
- **明確なタイトル**: 何が書かれているか分かるタイトルを付ける

```markdown
<!-- ✅ 良い例 -->
::expansion-panel{title="より高度な使い方（任意）"}
ここでは、より実践的な応用例を紹介します。

初心者の方は読み飛ばしても問題ありません。
::
```

---

## 🔧 トラブルシューティング

### コンポーネントが表示されない

1. **構文チェック**: `::` と `::` で正しく囲まれているか確認
2. **パラメータ**: 必須パラメータがすべて指定されているか確認
3. **クォート**: 文字列が正しくクォートされているか確認

### code-previewのインデントエラー

```bash
# インデント自動修正
npm run fix-indent
```

### smart-quizのJSONエラー

1. **JSON形式**: オンラインJSONバリデーターで検証
2. **クォート**: すべての文字列がダブルクォートで囲まれているか確認
3. **カンマ**: 配列の最後の要素の後にカンマがないか確認

---

## 📚 関連ドキュメント

- [フロントマター仕様書](./FRONTMATTER_SPEC.md) - 記事のメタデータ
- [Smart Quizテンプレート](./smart-quiz-template.md) - クイズの詳細仕様
- [Code Previewワークフロー](./code-preview-workflow.md) - コードプレビューの自動化

---

## 🔄 更新履歴

- **2026-03-06**: 初版作成（全コンポーネントの使用方法を統合）
