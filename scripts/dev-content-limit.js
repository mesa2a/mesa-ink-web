/**
 * 開発環境用コンテンツ制限スクリプト
 * 最新50記事のみを一時フォルダにコピーして開発サーバーで使用
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CONTENT_DIR = path.join(__dirname, '../content/article');
const TEMP_CONTENT_DIR = path.join(__dirname, '../content/temp-article');
const DEV_LIMIT = process.env.DEV_CONTENT_LIMIT || 50;

async function createDevContent() {
  try {
    console.log('🚀 開発環境用コンテンツ制限を開始...');
    
    // 既存のtemp-articleディレクトリを削除
    if (fs.existsSync(TEMP_CONTENT_DIR)) {
      fs.rmSync(TEMP_CONTENT_DIR, { recursive: true });
      console.log('📁 既存のtemp-articleディレクトリを削除');
    }
    
    // temp-articleディレクトリを作成
    fs.mkdirSync(TEMP_CONTENT_DIR, { recursive: true });
    
    // 全記事ファイルを取得（サブディレクトリを含む）
    function getAllMarkdownFiles(dir, baseDir = '') {
      const files = [];
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          // サブディレクトリの場合は再帰的に処理
          files.push(...getAllMarkdownFiles(fullPath, path.join(baseDir, item)));
        } else if (item.endsWith('.md')) {
          // Markdownファイルの場合
          files.push({
            name: item,
            relativePath: path.join(baseDir, item),
            fullPath: fullPath,
            mtime: stat.mtime
          });
        }
      }
      
      return files;
    }

    // 全記事ファイルを取得して更新日でソート
    const files = getAllMarkdownFiles(CONTENT_DIR)
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, DEV_LIMIT);
    
    console.log(`📝 最新${files.length}記事を選択`);
    
    // サブディレクトリ構造を維持してコピー
    for (const file of files) {
      const destPath = path.join(TEMP_CONTENT_DIR, file.relativePath);
      const destDir = path.dirname(destPath);
      
      // 必要に応じてディレクトリを作成
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      
      fs.copyFileSync(file.fullPath, destPath);
    }
    
    console.log(`✅ ${files.length}記事をコピー完了`);
    console.log(`📂 開発用コンテンツ: ${TEMP_CONTENT_DIR}`);
    
  } catch (error) {
    console.error('❌ エラー:', error.message);
    process.exit(1);
  }
}

async function restoreOriginalContent() {
  try {
    console.log('🔄 元のコンテンツに戻しています...');
    
    if (fs.existsSync(TEMP_CONTENT_DIR)) {
      fs.rmSync(TEMP_CONTENT_DIR, { recursive: true });
      console.log('✅ temp-articleディレクトリを削除');
    }
    
  } catch (error) {
    console.error('❌ 復元エラー:', error.message);
  }
}

// コマンドライン引数の処理
const command = process.argv[2];

if (command === 'create') {
  createDevContent();
} else if (command === 'restore') {
  restoreOriginalContent();
} else {
  console.log('使用方法:');
  console.log('  npm run dev:content create  - 開発用制限コンテンツを作成');
  console.log('  npm run dev:content restore - 元のコンテンツに戻す');
}