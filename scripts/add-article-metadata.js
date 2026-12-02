/**
 * 記事のfrontmatterにメタデータを追加するスクリプト
 * - difficulty: 難易度（beginner/intermediate/advanced）
 * - estimatedReadTime: 推定読了時間（分）
 * - goals: 学習ゴール（配列）
 * - hasQuiz: 練習問題有無（boolean）
 *
 * 使い方:
 *   node scripts/add-article-metadata.js          # 実行
 *   node scripts/add-article-metadata.js --dry-run # プレビュー（変更なし）
 */

const fs = require('fs');
const path = require('path');

const CONTENT_DIR = path.join(__dirname, '..', 'content', 'article');
const DRY_RUN = process.argv.includes('--dry-run');

// 日本語の読速（分あたり文字数）
const CHARS_PER_MINUTE = 400;

// frontmatterを解析（簡易YAMLパーサー）
function parseFrontmatter(content) {
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return { data: {}, content: content, raw: '' };
  }

  const yamlStr = match[1];
  const body = match[2];

  // 簡易YAMLパーサー
  const data = {};
  const lines = yamlStr.split('\n');
  let currentKey = null;
  let isArray = false;

  for (const line of lines) {
    if (line.trim() === '') continue;

    // 配列項目
    if (line.match(/^\s+-\s+/)) {
      if (currentKey && isArray) {
        const value = line.replace(/^\s+-\s+/, '').trim();
        if (!data[currentKey]) data[currentKey] = [];
        data[currentKey].push(value);
      }
      continue;
    }

    // キー: 値
    const keyMatch = line.match(/^([a-zA-Z_][a-zA-Z0-9_.]*)\s*:\s*(.*)$/);
    if (keyMatch) {
      currentKey = keyMatch[1];
      const value = keyMatch[2].trim();

      if (value === '' || value === '[]') {
        isArray = true;
        data[currentKey] = [];
      } else if (value === 'true') {
        data[currentKey] = true;
        isArray = false;
      } else if (value === 'false') {
        data[currentKey] = false;
        isArray = false;
      } else if (/^\d+$/.test(value)) {
        data[currentKey] = parseInt(value, 10);
        isArray = false;
      } else {
        data[currentKey] = value.replace(/^["']|["']$/g, '');
        isArray = false;
      }
    }
  }

  return { data, content: body, raw: yamlStr };
}

// タグから難易度を推定
function getDifficulty(tags, category) {
  if (!tags || !Array.isArray(tags)) {
    return 'beginner';
  }

  const tagsLower = tags.map(t => t.toLowerCase());

  // 上級者向け
  if (tagsLower.some(t => t.includes('上級') || t.includes('advanced'))) {
    return 'advanced';
  }

  // 中級者向け
  if (tagsLower.some(t => t.includes('中級') || t.includes('intermediate'))) {
    return 'intermediate';
  }

  // 初心者向け
  if (tagsLower.some(t => t.includes('初心者') || t.includes('基礎') || t.includes('入門'))) {
    return 'beginner';
  }

  // カテゴリベースの推定
  const advancedCategories = ['TypeScript', 'accessibility', 'performance'];
  const intermediateCategories = ['css_layout', 'css_animation', 'JavaScriptLap3', 'JavaScriptLap4', 'JavaScriptLap5'];

  if (advancedCategories.includes(category)) {
    return 'advanced';
  }
  if (intermediateCategories.includes(category)) {
    return 'intermediate';
  }

  return 'beginner';
}

// 本文から読了時間を推定
function getEstimatedReadTime(content) {
  // frontmatterを除いた本文の文字数をカウント
  const textOnly = content
    .replace(/```[\s\S]*?```/g, '') // コードブロック除去
    .replace(/::[\s\S]*?::/g, '')   // ディレクティブ除去
    .replace(/\n/g, '')
    .replace(/\s+/g, '');

  const minutes = Math.ceil(textOnly.length / CHARS_PER_MINUTE);
  return Math.max(5, Math.min(minutes, 30)); // 5〜30分の範囲
}

// 本文から練習問題の有無を判定
function checkHasQuiz(content) {
  const quizPatterns = [
    /## *練習問題/,
    /::quiz/,
    /## *クイズ/,
    /## *演習/,
    /## *問題/
  ];

  return quizPatterns.some(pattern => pattern.test(content));
}

// 本文からゴールを抽出
function extractGoals(content) {
  const goals = [];

  // "この記事のゴール"や"学習目標"セクションを探す
  const goalSectionPatterns = [
    /## *(?:この記事の)?(?:ゴール|目標|学習目標|できること)[\s\S]*?(?=\n## |$)/i
  ];

  for (const pattern of goalSectionPatterns) {
    const match = content.match(pattern);
    if (match) {
      // 箇条書きを抽出
      const listItems = match[0].match(/[-*] +(.+)/g);
      if (listItems) {
        goals.push(...listItems.map(item => {
          let text = item.replace(/^[-*] +/, '').trim();
          // マークダウン記法を除去（YAMLで問題になる）
          text = text.replace(/\*\*/g, '');  // **bold**
          text = text.replace(/\*/g, '');    // *italic*
          text = text.replace(/`/g, '');     // `code`
          return text;
        }));
      }
      break;
    }
  }

  // ゴールが見つからない場合はundefined
  if (goals.length === 0) {
    return undefined;
  }

  return goals.slice(0, 3); // 最大3つ
}

// ディレクトリを再帰的に探索
function getAllMarkdownFiles(dir) {
  const files = [];

  if (!fs.existsSync(dir)) {
    return files;
  }

  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...getAllMarkdownFiles(fullPath));
    } else if (item.endsWith('.md')) {
      files.push(fullPath);
    }
  }

  return files;
}

// メイン処理
function main() {
  console.log(`${DRY_RUN ? '[DRY RUN] ' : ''}記事メタデータ追加スクリプト`);
  console.log('='.repeat(50));

  const files = getAllMarkdownFiles(CONTENT_DIR);
  console.log(`対象ファイル数: ${files.length}`);

  let updatedCount = 0;
  let skippedCount = 0;
  let errorCount = 0;

  for (const filePath of files) {
    try {
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const { data: frontmatter, content: body, raw: rawYaml } = parseFrontmatter(fileContent);

      // カテゴリを取得
      const relativePath = path.relative(CONTENT_DIR, filePath);
      const category = relativePath.split(path.sep)[0];

      // 既にメタデータがある場合はスキップ
      if (frontmatter.difficulty && frontmatter.estimatedReadTime !== undefined) {
        skippedCount++;
        continue;
      }

      // 追加するフィールド
      const newFields = [];

      // difficulty
      if (!frontmatter.difficulty) {
        const difficulty = getDifficulty(frontmatter.blog_tags, category);
        newFields.push(`difficulty: ${difficulty}`);
        frontmatter.difficulty = difficulty;
      }

      // estimatedReadTime
      if (frontmatter.estimatedReadTime === undefined) {
        const readTime = getEstimatedReadTime(body);
        newFields.push(`estimatedReadTime: ${readTime}`);
        frontmatter.estimatedReadTime = readTime;
      }

      // hasQuiz
      if (frontmatter.hasQuiz === undefined) {
        const hasQuizValue = checkHasQuiz(body);
        newFields.push(`hasQuiz: ${hasQuizValue}`);
        frontmatter.hasQuiz = hasQuizValue;
      }

      // goals
      if (!frontmatter.goals) {
        const extractedGoals = extractGoals(body);
        if (extractedGoals) {
          newFields.push(`goals:`);
          extractedGoals.forEach(g => newFields.push(`  - ${g}`));
          frontmatter.goals = extractedGoals;
        }
      }

      if (newFields.length === 0) {
        skippedCount++;
        continue;
      }

      // 新しいfrontmatterを生成
      const newYaml = rawYaml + '\n' + newFields.join('\n');
      const newContent = `---\n${newYaml}\n---\n${body}`;

      if (DRY_RUN) {
        console.log(`\n[PREVIEW] ${relativePath}`);
        console.log(`  difficulty: ${frontmatter.difficulty}`);
        console.log(`  estimatedReadTime: ${frontmatter.estimatedReadTime}分`);
        console.log(`  hasQuiz: ${frontmatter.hasQuiz}`);
        if (frontmatter.goals) {
          console.log(`  goals: ${JSON.stringify(frontmatter.goals)}`);
        }
      } else {
        fs.writeFileSync(filePath, newContent, 'utf-8');
      }

      updatedCount++;
    } catch (error) {
      console.error(`Error processing ${filePath}: ${error.message}`);
      errorCount++;
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log(`完了: ${updatedCount}件更新, ${skippedCount}件スキップ, ${errorCount}件エラー`);

  if (DRY_RUN) {
    console.log('\n[DRY RUN] 実際にファイルは変更されていません。');
    console.log('変更を適用するには --dry-run オプションを外して実行してください。');
  }
}

main();
