// テスト用の最小 build.js。EXCLUDE / EXCLUDE_IDS の読み取りだけを確認する。
const EXCLUDE = [];
const EXCLUDE_IDS = [
  // 重複
  'dup',                         // → reveal
];
module.exports = { EXCLUDE, EXCLUDE_IDS };
