#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

/**
 * 全てのYAML/Markdown問題を一括修正するマスタースクリプト
 */

const scripts = [
  { name: 'BOM削除', command: 'fix-bom' },
  { name: 'YAML引用符チェック', command: 'check-yaml' },
  { name: 'YAML特殊文字修正', command: 'fix-yaml' },
  { name: 'YAMLスペース修正', command: 'fix-yaml-spacing' }
];

function runScript(scriptName, command) {
  return new Promise((resolve, reject) => {
    console.log(`\n🔧 ${scriptName}を実行中...`);
    
    const child = spawn('npm', ['run', command], {
      stdio: 'inherit',
      shell: true
    });
    
    child.on('close', (code) => {
      if (code === 0) {
        console.log(`✅ ${scriptName}完了`);
        resolve();
      } else {
        console.error(`❌ ${scriptName}がエラーで終了: ${code}`);
        reject(new Error(`Script ${command} failed with code ${code}`));
      }
    });
    
    child.on('error', (error) => {
      console.error(`❌ ${scriptName}実行エラー:`, error);
      reject(error);
    });
  });
}

async function runAllScripts() {
  console.log('🚀 Markdown/YAML 一括修正スクリプトを開始');
  console.log('=' .repeat(50));
  
  try {
    for (const script of scripts) {
      await runScript(script.name, script.command);
    }
    
    console.log('\n' + '='.repeat(50));
    console.log('🎉 全ての修正スクリプトが正常に完了しました！');
    console.log('\n次のステップ:');
    console.log('- npm run build でビルドテスト');
    console.log('- git add . && git commit でコミット');
    
  } catch (error) {
    console.error('\n❌ スクリプト実行中にエラーが発生しました:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  runAllScripts();
}