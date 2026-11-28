import { stamp } from '../lib/dates'
import type { Memo } from '../lib/types'
import { StatusBadge, TypeBadge } from './Badges'

export function MemoItem({ memo, fresh, onOpen }: { memo: Memo; fresh?: boolean; onOpen: (m: Memo) => void }) {
  return (
    <button type="button" className={`memo-item${fresh ? ' fresh' : ''}`} onClick={() => onOpen(memo)}>
      <span className="meta">
        <TypeBadge type={memo.type} />
        <span className="time">{stamp(memo.createdAt)}</span>
        {memo.tags.map((t) => (
          <span key={t} className="tagtext">#{t}</span>
        ))}
        <StatusBadge memo={memo} />
      </span>
      <span className="body">{memo.body}</span>
      {memo.plan && <span className="plan">行動予定・対策：{memo.plan}</span>}
      {memo.result && <span className="res">結論：{memo.result}</span>}
    </button>
  )
}
