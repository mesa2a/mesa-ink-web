import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  formatNotebookNo,
  parseNotebookDate,
} from '../../app/utils/roNotebookMeta'

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8')

describe('キャラが書いたルーズリーフの世界観（手書き記入欄・もくじメモ・書き手カード）', () => {
  it('ルーズリーフの No. と Date の手書きフォーマットを正しく生成する', () => {
    expect(formatNotebookNo(3)).toBe('03')
    expect(formatNotebookNo(14)).toBe('14')
    expect(formatNotebookNo('105')).toBe('105')
    expect(formatNotebookNo(undefined)).toBe('')
    expect(formatNotebookNo(null)).toBe('')

    expect(parseNotebookDate('2026-07-27')).toEqual({ year: '26', month: '07', day: '27' })
    expect(parseNotebookDate('2026-03-05T10:00:00Z')).toEqual({ year: '26', month: '03', day: '05' })
    expect(parseNotebookDate('')).toBeNull()
    expect(parseNotebookDate(undefined)).toBeNull()
  })

  it('RO記事ページのルーズリーフ右上に No./Date 手書き記入を備え、重複する投稿日スタンプや余計な装飾を載せない', () => {
    const slugPage = read('app/pages/ro/blog/[slug].vue')
    const roPaper = read('app/assets/css/_ro-paper.scss')

    expect(slugPage).toContain('notebook-header-writing')
    expect(slugPage).toContain('formatNotebookNo')
    expect(slugPage).toContain('parseNotebookDate')
    expect(slugPage).not.toContain('notebook-owner-mark')
    expect(slugPage).not.toContain('notebook-closing-note')
    expect(slugPage).not.toContain('<span class="polaroid-date-label">投稿</span>')
    expect(slugPage).toContain('<span class="polaroid-date-label">更新</span>')

    expect(roPaper).toContain('.notebook-header-writing')
    expect(roPaper).not.toContain('.notebook-owner-mark')
    expect(roPaper).not.toContain('.notebook-closing-note')
    expect(roPaper).not.toMatch(/\.notebook-header-writing\s*\{\s*display:\s*none;/)
  })

  it('RoAuthorCard が「このノートの書き手」のリアルな厚紙メモカード＋ちぎりマステになっている', () => {
    const authorCard = read('app/components/ro/RoAuthorCard.vue')

    expect(authorCard).toContain('このノートの書き手')
    expect(authorCard).toContain('var(--paper-grain)')
    expect(authorCard).toContain('#c7c3b8')
    expect(authorCard).toContain('clip-path: polygon(')
    expect(authorCard).not.toContain('border-left: 1px dashed')
  })

  it('RoSideToc と sidetoc.scss がピンク箱のブログUIからノート横のしおりメモ調へ整っている', () => {
    const sideToc = read('app/components/ro/RoSideToc.vue')
    const sideTocStyles = read('app/assets/css/sidetoc.scss')

    expect(sideToc).toContain('読む目安：約{{ estimatedReadingTime }}分')
    expect(sideToc).not.toContain('この記事は約{{ estimatedReadingTime }}分で読めます。')
    expect(sideTocStyles).not.toContain('#fff3f6')
    expect(sideTocStyles).not.toContain('#ffe8ef')
    expect(sideTocStyles).toContain('var(--paper-grain)')
  })
})
