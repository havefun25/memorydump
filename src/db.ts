import Dexie, { type EntityTable } from 'dexie'
import { addDays, ymd } from './lib/dates'
import { REVIEWABLE, type Memo, type MemoType } from './lib/types'

export const db = new Dexie('memorydump') as Dexie & {
  memos: EntityTable<Memo, 'id'>
}

db.version(1).stores({
  memos: '++id, createdAt, status, reviewDue, type, *tags',
})

/** 新規メモの初期ふり返り日（1週間後） */
export const REVIEW_AFTER_DAYS = 7

export function statusFor(type: MemoType): Pick<Memo, 'status' | 'reviewDue'> {
  if (REVIEWABLE.includes(type)) return { status: 'open', reviewDue: ymd(addDays(new Date(), REVIEW_AFTER_DAYS)) }
  return { status: 'none', reviewDue: undefined }
}

export async function addMemo(input: Omit<Memo, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'reviewDue' | 'contCount'>) {
  const now = new Date().toISOString()
  return db.memos.add({ ...input, ...statusFor(input.type), contCount: 0, createdAt: now, updatedAt: now })
}

export async function updateMemo(id: number, patch: Partial<Memo>, prev: Memo) {
  const next: Partial<Memo> = { ...patch, updatedAt: new Date().toISOString() }
  // 種別が変わったとき、ふり返り対象かどうかを付け直す（決着済みはそのまま）
  if (patch.type && patch.type !== prev.type && (prev.status === 'open' || prev.status === 'none')) {
    const s = statusFor(patch.type)
    next.status = s.status
    next.reviewDue = s.status === 'open' ? prev.reviewDue ?? s.reviewDue : undefined
  }
  await db.memos.update(id, next)
}

export async function deleteMemo(id: number) {
  await db.memos.delete(id)
}

// ---------- 書き出し・読み込み ----------

export interface ExportFile {
  app: 'memorydump'
  version: 1
  exportedAt: string
  memos: Memo[]
}

export async function exportAll(): Promise<ExportFile> {
  return { app: 'memorydump', version: 1, exportedAt: new Date().toISOString(), memos: await db.memos.toArray() }
}

/** 同じ作成日時と本文のメモは重複とみなして読み飛ばす */
export async function importAll(file: ExportFile): Promise<{ added: number; skipped: number }> {
  if (file?.app !== 'memorydump' || !Array.isArray(file.memos)) throw new Error('memorydump の書き出しファイルではありません')
  const existing = new Set((await db.memos.toArray()).map((m) => m.createdAt + '\u0000' + m.body))
  const fresh = file.memos.filter((m) => !existing.has(m.createdAt + '\u0000' + m.body)).map((m) => ({ ...m, id: undefined }))
  await db.memos.bulkAdd(fresh as Memo[])
  return { added: fresh.length, skipped: file.memos.length - fresh.length }
}

/** ブラウザにデータを消されにくくするよう依頼する */
export async function requestPersist(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}
