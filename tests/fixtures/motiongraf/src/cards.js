// テスト用の最小カタログ定義（本物の motiongraf/src/cards.js と同じ形）
const X = require('./cards.extracted.json');
const k = (id, over = {}) => ({ ...X[id], ...over });
module.exports = [
  {
    id: 'cat-hero', letter: 'A', en: 'Hero', title: 'ヒーロー・見出し', accent: 'pink',
    lead: 'ファーストビューの登場。',
    cards: [
      {
        id: 'reveal', accent: 'sky', title: 'マスクで現れる見出し', en: 'Text Reveal',
        tags: ['overflow: hidden', 'translate'],
        stage: `<div class="stage stage-reveal" aria-hidden="true">
  <h2 class="fx-reveal"><span><i>ふわっと</i></span></h2>
</div>`,
        desc: '各行を <code>overflow: hidden</code> の窓で包む。',
      },
      k('dup'),
    ],
  },
  {
    id: 'cat-cards', letter: 'B', en: 'Card & Image', title: 'カード・画像', accent: 'mint',
    lead: 'ギャラリーのホバー。',
    cards: [k('lift', { title: '浮くカード' })],
  },
];
