import { addDays, md, ymd } from '../lib/dates'
import type { Memo } from '../lib/types'
import { MemoItem } from './MemoItem'

/** M1 では「ふり返り予定」の一覧だけ。カードでの判定は M2 で実装する */
export function ReviewScreen({ memos, onOpen }: { memos: Memo[]; onOpen: (m: Memo) => void }) {
  const weekEnd = ymd(addDays(new Date(), 6 - ((new Date().getDay() + 6) % 7)))
  const pending = memos
    .filter((m) => (m.status === 'open' || m.status === 'continue') && m.reviewDue)
    .sort((a, b) => (a.reviewDue! < b.reviewDue! ? -1 : 1))
  const due = pending.filter((m) => m.reviewDue! <= weekEnd)
  const later = pending.filter((m) => m.reviewDue! > weekEnd)
  const closed = memos.filter((m) => m.status === 'done' || m.status === 'letgo')

  return (
    <>
      <header className="appbar">
        <h1>ふり返り</h1>
        <small>今週末（{md(weekEnd)}）まで</small>
      </header>
      <div className="notice-card">
        カードで「達成・解決／継続／手放す」を判定する画面は、次の段階（M2）で追加します。いまは予定の一覧だけ表示しています。
      </div>
      <h2 className="section">今週ふり返るもの（{due.length}件）</h2>
      {due.length === 0 && <p className="empty-small">今週ふり返るメモはありません</p>}
      {due.map((m) => (
        <MemoItem key={m.id} memo={m} onOpen={onOpen} />
      ))}
      <h2 className="section">来週以降（{later.length}件）</h2>
      {later.map((m) => (
        <MemoItem key={m.id} memo={m} onOpen={onOpen} />
      ))}
      <h2 className="section">決着済み（{closed.length}件）</h2>
      {closed.map((m) => (
        <MemoItem key={m.id} memo={m} onOpen={onOpen} />
      ))}
    </>
  )
}
