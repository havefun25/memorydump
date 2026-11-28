import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { addMemo, db, exportAll, importAll } from './db'

describe('書き出し・読み込み', () => {
  it('書き出したファイルを読み込める（重複は読み飛ばす）', async () => {
    await addMemo({ body: 'テスト', type: 'worry', typeSource: 'auto', tags: ['仕事'], tagSource: 'auto' })
    const file = await exportAll()
    expect(await importAll(file)).toEqual({ added: 0, skipped: 1 })
    await db.memos.clear()
    expect(await importAll(file)).toEqual({ added: 1, skipped: 0 })
    const [m] = await db.memos.toArray()
    expect(m.body).toBe('テスト')
    expect(m.status).toBe('open')
  })
})
