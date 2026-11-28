import { features } from './text'
import type { Memo } from './types'

export interface SimilarHit {
  memo: Memo
  shared: number
}

/**
 * 入力中の文章と似た過去メモを探す（文字2-gramの一致数）。
 * 決着済みで結論があるものを少し優先する。
 * 将来は端末内の埋め込みモデルに差し替える想定（docs/roadmap.md）。
 */
export function findSimilar(text: string, memos: Memo[], opts: { limit?: number; min?: number; excludeId?: number } = {}): SimilarHit[] {
  const { limit = 2, min = 2, excludeId } = opts
  const q = features(text)
  if (q.size === 0) return []
  const hits: (SimilarHit & { score: number })[] = []
  for (const m of memos) {
    if (m.id === excludeId) continue
    const f = features(m.body + ' ' + (m.result ?? '') + ' ' + (m.plan ?? ''))
    let shared = 0
    for (const g of q) if (f.has(g)) shared++
    if (shared < min) continue
    const bonus = m.result ? 0.5 : 0
    hits.push({ memo: m, shared, score: shared / Math.sqrt(f.size + 1) + bonus })
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit).map(({ memo, shared }) => ({ memo, shared }))
}
