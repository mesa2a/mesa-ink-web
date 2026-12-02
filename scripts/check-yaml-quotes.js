#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

/**
 * YAMLフロントマターの引用符問題をチェックするスクリプト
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

function checkYamlQuotes(content, filePath) {
  const lines = content.split('\n');
  const issues = [];
  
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
    return issues; // フロントマターがない
  }

  const frontMatterText = lines.slice(frontMatterStart + 1, frontMatterEnd).join('\n');
  try {
    YAML.parse(frontMatterText);
  } catch (error) {
    const linePos = error.linePos?.[0]?.line;
    const lineNum = linePos ? frontMatterStart + linePos : frontMatterStart + 1;
    issues.push({
      line: lineNum,
      content: lines[lineNum - 1] || '',
      issue: `YAML parse error: ${error.message}`,
      suggestion: 'Quote values that start with YAML-reserved characters'
    });
  }
  
  // フロントマター内をチェック
  for (let i = frontMatterStart + 1; i < frontMatterEnd; i++) {
    const line = lines[i];
    const lineNum = i + 1;
    
    // description: "..."の形式をチェック
    if (line.includes('description:') || line.includes('title:') || line.includes('created_at:')) {
      // 引用符で始まっているかチェック
      const match = line.match(/:\s*"([^"]*)$/);
      if (match) {
        // 引用符で始まっているが閉じていない
        issues.push({
          line: lineNum,
          content: line,
          issue: 'Missing closing quote',
          suggestion: line + '"'
        });
      }
      
      // 引用符の数をチェック
      const quotes = (line.match(/"/g) || []).length;
      if (quotes % 2 !== 0 && line.includes(': "')) {
        issues.push({
          line: lineNum,
          content: line,
          issue: 'Unmatched quotes',
          suggestion: 'Check quote pairing'
        });
      }
    }
  }
  
  return issues;
}

function checkAllFiles() {
  console.log('YAMLフロントマターの引用符をチェック中...');
  
  const contentDir = path.join(process.cwd(), 'content');
  if (!fs.existsSync(contentDir)) {
    console.error('contentディレクトリが見つかりません');
    return;
  }
  
  const markdownFiles = getAllMarkdownFiles(contentDir);
  console.log(`${markdownFiles.length}個のMarkdownファイルをチェック`);
  
  let totalIssues = 0;
  let filesWithIssues = 0;
  
  markdownFiles.forEach(filePath => {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const issues = checkYamlQuotes(content, filePath);
      
      if (issues.length > 0) {
        filesWithIssues++;
        totalIssues += issues.length;
        
        console.log(`\n🔍 ${path.relative(process.cwd(), filePath)}`);
        issues.forEach(issue => {
          console.log(`  Line ${issue.line}: ${issue.issue}`);
          console.log(`    ${issue.content}`);
          if (issue.suggestion !== 'Check quote pairing') {
            console.log(`    提案: ${issue.suggestion}`);
          }
        });
      }
    } catch (error) {
      console.error(`Error processing ${filePath}:`, error.message);
    }
  });
  
  console.log(`\n✅ チェック完了:`);
  console.log(`- 問題のあるファイル: ${filesWithIssues}個`);
  console.log(`- 総問題数: ${totalIssues}個`);
  
  if (totalIssues === 0) {
    console.log('🎉 引用符の問題は見つかりませんでした！');
  }
}

if (require.main === module) {
  checkAllFiles();
}

module.exports = { checkYamlQuotes };
