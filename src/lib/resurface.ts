import { daysBetween, ymd } from './dates'
import type { Memo } from './types'

/** 何日前のメモを「再浮上」させるか（±幅） */
const WINDOWS: { days: number; spread: number; label: string }[] = [
  { days: 30, spread: 4, label: '1か月前' },
  { days: 90, spread: 7, label: '3か月前' },
  { days: 365, spread: 14, label: '1年前' },
]

/** 今日タイムラインに差し込む過去メモを1件選ぶ。同じ日なら同じものを返す */
export function pickResurface(memos: Memo[], now = new Date()): { memo: Memo; label: string } | null {
  const seed = Number(ymd(now).replace(/-/g, ''))
  for (const w of [...WINDOWS].reverse()) {
    const cands = memos.filter((m) => {
      const d = daysBetween(new Date(m.createdAt), now)
      return d >= w.days - w.spread && d <= w.days + w.spread
    })
    if (cands.length) return { memo: cands[seed % cands.length], label: w.label }
  }
  return null
}
