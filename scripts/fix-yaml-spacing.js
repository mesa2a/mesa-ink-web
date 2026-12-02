#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * YAMLフロントマターのフィールド名後のスペース不足を修正するスクリプト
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

function fixYamlSpacing(content, filePath) {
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
    
    // YAMLフィールドの正規表現: field:value (スペースなし)
    const fieldMatch = line.match(/^(\s*)(title|article_title|description|created_at|updated_at|blog_tags|keyword|head\.image|eyecatch|chara|article_number|isArchived):([^:\s].*)$/);
    
    if (fieldMatch) {
      const indent = fieldMatch[1];
      const fieldName = fieldMatch[2];
      const fieldValue = fieldMatch[3];
      
      // スペースを追加
      lines[i] = `${indent}${fieldName}: ${fieldValue}`;
      modified = true;
      console.log(`  Fixed spacing for '${fieldName}' in ${path.basename(filePath)}`);
    }
    
    // 配列要素の場合もチェック
    const arrayMatch = line.match(/^(\s+)-([^:\s].*)$/);
    if (arrayMatch) {
      const indent = arrayMatch[1];
      const arrayValue = arrayMatch[2];
      
      lines[i] = `${indent}- ${arrayValue}`;
      modified = true;
      console.log(`  Fixed array spacing in ${path.basename(filePath)}`);
    }
  }
  
  return { content: lines.join('\n'), modified };
}

function processAllFiles() {
  console.log('YAMLフロントマターのスペースを修正中...');
  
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
      
      const { content: fixedContent, modified } = fixYamlSpacing(content, filePath);
      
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

module.exports = { fixYamlSpacing };