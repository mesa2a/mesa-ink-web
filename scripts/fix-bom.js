const fs = require('fs');
const path = require('path');

// BOMを持つファイルを修正する関数
function removeBOM(filePath) {
  const content = fs.readFileSync(filePath);
  
  // BOMをチェック (EF BB BF)
  if (content[0] === 0xEF && content[1] === 0xBB && content[2] === 0xBF) {
    // BOMを削除して書き戻す
    const newContent = content.slice(3);
    fs.writeFileSync(filePath, newContent);
    return true;
  }
  
  return false;
}

// ディレクトリを再帰的に処理
function processDirectory(dirPath) {
  let totalFiles = 0;
  let fixedFiles = 0;
  
  function walkDir(currentPath) {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);
      
      if (entry.isDirectory()) {
        // node_modulesや.gitなどは除外
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules') {
          walkDir(fullPath);
        }
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        totalFiles++;
        
        if (removeBOM(fullPath)) {
          fixedFiles++;
          console.log(`✅ BOM削除: ${fullPath}`);
        }
      }
    }
  }
  
  walkDir(dirPath);
  
  return { totalFiles, fixedFiles };
}

// メイン処理
console.log('Markdownファイル内のBOM文字をチェックしています...\n');

const contentDir = path.join(__dirname, '..', 'content');
const { totalFiles, fixedFiles } = processDirectory(contentDir);

console.log('\n処理完了:');
console.log(`- チェックしたファイル数: ${totalFiles}`);
console.log(`- BOMを削除したファイル数: ${fixedFiles}`);

if (fixedFiles > 0) {
  console.log('\n🎉 BOM文字が正常に削除されました！');
} else {
  console.log('\n✨ BOM文字を含むファイルは見つかりませんでした。');
}