const fs = require('fs');
const path = require('path');

// ファイルパスからカテゴリ情報を抽出
function getCategoryInfo(filePath) {
  const parts = filePath.split(path.sep);
  const categoryIndex = parts.findIndex(p => p === 'article');
  
  if (categoryIndex === -1) return null;
  
  const type = parts[categoryIndex];
  const category = parts[categoryIndex + 1];
  const fileName = parts[parts.length - 1];
  
  return { type, category, fileName };
}

// カテゴリ別のテンプレート
const templates = {
  JavaScriptLap1: {
    tags: ['JavaScript', '初心者向け'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  },
  JavaScriptLap2: {
    tags: ['JavaScript', '初心者向け'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  },
  JavaScriptLap3: {
    tags: ['JavaScript', '初心者向け', 'DOM操作'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  },
  JavaScriptLap4: {
    tags: ['JavaScript', '初心者向け'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  },
  JavaScriptLap5: {
    tags: ['JavaScript', '初心者向け'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  },
  php: {
    tags: ['PHP', '初心者向け'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  },
  TypeScript: {
    tags: ['TypeScript', '初心者向け'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  },
  Vue3: {
    tags: ['Vue.js', '初心者向け'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  }
};

// フロントマターを生成
function generateFrontmatter(title, categoryInfo) {
  const template = templates[categoryInfo.category] || {
    tags: ['初心者向け'],
    eyecatch: 'https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp'
  };

  const cleanTitle = title.replace(/^#\s*/, '');
  const titleWithSuffix = cleanTitle.includes('｜めされよ！') ? cleanTitle : `${cleanTitle}｜めされよ！`;
  
  const frontmatter = `---
title: ${titleWithSuffix}
article_title: ${cleanTitle}
description: ${cleanTitle}について初心者向けに分かりやすく解説します。
created_at: 2025-01-17
updated_at: ""
blog_tags:
${template.tags.map(tag => `  - ${tag}`).join('\n')}
keyword:
  - ${cleanTitle.split('：')[0] || cleanTitle.split('を')[0] || cleanTitle.split('で')[0] || cleanTitle}
head.image:
  src: https://mesa.ink/ogp.webp
  alt: An image showcasing My Page.
eyecatch: ${template.eyecatch}
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
article_number: 1.02
isArchived: false
---

`;

  return frontmatter;
}

// フロントマターが欠如しているファイルを修正
function fixMissingFrontmatter(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  
  // 既にフロントマターがある場合はスキップ
  if (content.startsWith('---')) {
    return false;
  }
  
  const categoryInfo = getCategoryInfo(filePath);
  if (!categoryInfo) {
    console.log(`❌ カテゴリ情報が取得できません: ${filePath}`);
    return false;
  }
  
  // 最初の見出しをタイトルとして抽出
  const lines = content.split('\n');
  const titleLine = lines.find(line => line.startsWith('#'));
  
  if (!titleLine) {
    console.log(`❌ タイトルが見つかりません: ${filePath}`);
    return false;
  }
  
  const title = titleLine.replace(/^#+\s*/, '');
  const frontmatter = generateFrontmatter(title, categoryInfo);
  
  // フロントマターを追加してファイルを更新
  const newContent = frontmatter + content;
  fs.writeFileSync(filePath, newContent, 'utf8');
  
  return true;
}

// メイン処理
const missingFiles = [
  'content/article/JavaScriptLap4/js-0740.md',
  'content/article/php/php-0480.md',
  'content/article/php/php-1230.md',
  'content/article/php/php-1930.md',
  'content/article/php/php-1980.md',
  'content/article/php/php-2320.md',
  'content/article/TypeScript/ts-0730.md',
  'content/article/Vue3/vue-1050.md'
];

let fixedCount = 0;

console.log('フロントマターが欠如しているファイルを修正しています...\n');

missingFiles.forEach(filePath => {
  const fullPath = path.join(__dirname, '..', filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`❌ ファイルが見つかりません: ${filePath}`);
    return;
  }
  
  if (fixMissingFrontmatter(fullPath)) {
    console.log(`✅ フロントマター追加: ${filePath}`);
    fixedCount++;
  }
});

console.log(`\n処理完了: ${fixedCount}個のファイルにフロントマターを追加しました。`);