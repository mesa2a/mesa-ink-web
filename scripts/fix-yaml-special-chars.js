#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * YAMLフロントマターの特殊文字（コロンなど）を含むフィールドを引用符で囲むスクリプト
 */

function getAllMarkdownFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat && stat.isDirectory()) {
      results = results.concat(getAllMarkdownFiles(fullPath));
    } else if (file.endsWith('.md')) {
      results.push(fullPath);
    }
  });
  
  return results;
}

function fixYamlSpecialChars(content, filePath) {
  const lines = content.split('\n');
  let modified = false;
  
  let inFrontMatter = false;
  let frontMatterStart = -1;
  let frontMatterEnd = -1;
  
  // フロントマターの範囲を特定
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === '---') {
      if (!inFrontMatter) {
        inFrontMatter = true;
        frontMatterStart = i;
      } else {
        frontMatterEnd = i;
        break;
      }
    }
  }
  
  if (frontMatterStart === -1 || frontMatterEnd === -1) {
    return { content, modified }; // フロントマターがない
  }
  
  // フロントマター内を処理
  for (let i = frontMatterStart + 1; i < frontMatterEnd; i++) {
    const line = lines[i];
    
    // title, article_title, descriptionフィールドをチェック
    const fieldMatch = line.match(/^(title|article_title|description):\s*(.+)$/);
    if (fieldMatch) {
      const fieldName = fieldMatch[1];
      const fieldValue = fieldMatch[2];
      
      // 既に引用符で囲まれているかチェック
      if (!fieldValue.startsWith('"') || !fieldValue.endsWith('"')) {
        // 特殊文字が含まれているかチェック（コロン、角括弧、波括弧など）
        if (fieldValue.includes(':') || 
            fieldValue.includes('[') || 
            fieldValue.includes(']') || 
            fieldValue.includes('{') || 
            fieldValue.includes('}') ||
            fieldValue.includes('|') ||
            fieldValue.includes('>') ||
            fieldValue.includes('&') ||
            fieldValue.includes('*')) {
          const quotedValue = `"${fieldValue.replace(/"/g, '\\"')}"`;
          lines[i] = `${fieldName}: ${quotedValue}`;
          modified = true;
          console.log(`  Fixed ${fieldName} in ${path.basename(filePath)}: added quotes for special chars`);
        }
      }
    }
  }
  
  return { content: lines.join('\n'), modified };
}

function processAllFiles() {
  console.log('YAMLフロントマターの特殊文字を修正中...');
  
  const contentDir = path.join(process.cwd(), 'content');
  if (!fs.existsSync(contentDir)) {
    console.error('contentディレクトリが見つかりません');
    return;
  }
  
  const markdownFiles = getAllMarkdownFiles(contentDir);
  console.log(`${markdownFiles.length}個のMarkdownファイルをチェック`);
  
  let processedCount = 0;
  let checkedCount = 0;
  
  markdownFiles.forEach(filePath => {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      checkedCount++;
      
      const { content: fixedContent, modified } = fixYamlSpecialChars(content, filePath);
      
      if (modified) {
        fs.writeFileSync(filePath, fixedContent, 'utf8');
        processedCount++;
        console.log(`Fixed: ${path.relative(process.cwd(), filePath)}`);
      }
    } catch (error) {
      console.error(`Error processing ${filePath}:`, error.message);
    }
  });
  
  console.log(`\n処理完了:`);
  console.log(`- チェックファイル: ${checkedCount}個`);
  console.log(`- 修正ファイル: ${processedCount}個`);
}

if (require.main === module) {
  processAllFiles();
}

module.exports = { fixYamlSpecialChars };