import { link, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { listRoArticles, readRoArticle, saveRoArticlePaper } from '../../server/lib/roPaperFiles'

const root = resolve(tmpdir())
const slug = '2026-03-19-diary'
const header = '---\ntitle: 日記\ncreated_at: 2026-03-19\narticle_number: 4\n'
const body = '\n冒険の日々\n\n---\npaper_condition: worn\n'
const source = header + '---\n' + body
let dir: string
let file: string

beforeEach(async () => {
  dir = await mkdtemp(join(root, 'mesa-ro-paper-test-'))
  file = join(dir, slug + '.md')
  await writeFile(file, source)
})

afterEach(async () => {
  if (dirname(resolve(dir)) !== root || !dir.startsWith(join(root, 'mesa-ro-paper-test-'))) {
    throw new Error('Unexpected test directory')
  }
  await rm(dir, { recursive: true, force: true })
})

describe('既存のRO記事のルーズリーフ設定', () => {
  it('直下の記事だけを日付順に並べ、公開状態・紙の設定とプレビュー用の本文を読み取る', async () => {
    const extra = header.replace('03-19', '03-22') +
      'description: 説明\neyecatch: /a.png\nblog_tags: [RO, 日記]\nisArchived: true\npaper_condition: fresh\n'
    await Promise.all([
      writeFile(join(dir, 'later.md'), extra + '---\n' + body),
      writeFile(join(dir, 'broken.md'), '本文のみ'),
      writeFile(join(dir, 'backup.md.bak'), source),
      mkdir(join(dir, 'subfolder.md')),
    ])
    const articles = await listRoArticles(dir)
    expect(articles).toEqual([
      { slug: 'later', title: '日記', createdAt: '2026-03-22', isArchived: true, paperCondition: 'fresh' },
      { slug, title: '日記', createdAt: '2026-03-19', isArchived: false, paperCondition: 'worn' },
    ])
    expect(await readRoArticle(dir, 'later')).toEqual({
      ...articles[0], description: '説明', eyecatch: '/a.png', tags: ['RO', '日記'], body,
      revision: expect.stringMatching(/^[a-f0-9]{64}$/),
    })
  })

  it('未指定なら設定を1行だけ追加し、BOM・CRLF・未知の項目・本文を保つ', async () => {
    const extra = '# memo\nmetadata:\n  paper_condition: fresh\nisArchived: true\n'
    const original = ('\uFEFF' + header + extra + '---\n' + body.trimEnd()).replaceAll('\n', '\r\n')
    await writeFile(file, original)
    const current = await readRoArticle(dir, slug)
    const saved = await saveRoArticlePaper(dir, slug, 'tears', current.revision)
    expect(await readFile(file, 'utf8')).toBe(original.replace('isArchived: true\r\n', 'isArchived: true\r\npaper_condition: tears\r\n'))
    expect(saved).toEqual({ ...current, paperCondition: 'tears', revision: expect.not.stringMatching(current.revision) })
    expect(await readRoArticle(dir, slug)).toEqual(saved)
    expect(await readdir(dir)).toEqual([slug + '.md'])
  })

  it.each(['worn', '"worn"', "'worn'"])('設定 %s の値だけを書き換え、引用符・コメント・本文を保つ', async value => {
    const original = header + 'description: |\n  paper_condition: fresh\npaper_condition:  ' + value + ' # 備考\n---\n' + body
    await writeFile(file, original)
    const current = await readRoArticle(dir, slug)
    await saveRoArticlePaper(dir, slug, 'fresh', current.revision)
    expect(await readFile(file, 'utf8')).toBe(original.replace('worn', 'fresh'))
  })

  it('古い版からの保存では記事に加えられた他の変更を失わない', async () => {
    const current = await readRoArticle(dir, slug)
    await writeFile(file, source + '追記')
    await expect(saveRoArticlePaper(dir, slug, 'tears', current.revision)).rejects.toMatchObject({ statusCode: 409 })
    expect(await readFile(file, 'utf8')).toBe(source + '追記')
  })

  it('同じ版への同時保存は片方だけを反映する', async () => {
    const { revision } = await readRoArticle(dir, slug)
    const results = await Promise.allSettled([
      saveRoArticlePaper(dir, slug, 'fresh', revision),
      saveRoArticlePaper(dir, slug, 'tears', revision),
    ])
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1)
    expect(results.find(r => r.status === 'rejected')).toMatchObject({ reason: { statusCode: 409 } })
  })

  it.each([
    '冒頭以外\n' + source, header + '本文', header + 'title: [\n---\n',
    header + 'paper_condition: fresh\npaper_condition: tears\n---\n',
    header + 'paper_condition: [fresh]\n---\n',
    header + 'paper_condition: &paper fresh\nother: *paper\n---\n',
  ])('形式を安全に扱えない場合は保存しない（%#）', async invalid => {
    await writeFile(file, invalid)
    await expect(readRoArticle(dir, slug)).rejects.toMatchObject({ statusCode: 400 })
    await expect(saveRoArticlePaper(dir, slug, 'fresh', '0'.repeat(64))).rejects.toMatchObject({ statusCode: 400 })
    expect(await readFile(file, 'utf8')).toBe(invalid)
  })

  it('指定外のファイルや値を拒否する', async () => {
    const { revision } = await readRoArticle(dir, slug)
    for (const invalid of ['../outside', '..\\outside', 'a/b', 'a:b', slug + '.md', '']) {
      await expect(saveRoArticlePaper(dir, invalid, 'fresh', revision)).rejects.toMatchObject({ statusCode: 400 })
    }
    await expect(readRoArticle(dir, 'missing')).rejects.toMatchObject({ statusCode: 404 })
    await expect(saveRoArticlePaper(dir, slug, 'unknown' as never, revision)).rejects.toMatchObject({ statusCode: 400 })
    expect(await readFile(file, 'utf8')).toBe(source)
  })

  it('ハードリンクを通じた書き込みを拒否する', async () => {
    const { revision } = await readRoArticle(dir, slug)
    await link(file, join(dir, 'linked.md'))
    expect(await listRoArticles(dir)).toEqual([])
    await expect(saveRoArticlePaper(dir, 'linked', 'fresh', revision)).rejects.toMatchObject({ statusCode: 404 })
    expect(await readFile(file, 'utf8')).toBe(source)
  })
})
