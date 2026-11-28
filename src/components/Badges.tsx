import { md } from '../lib/dates'
import { TYPE_LABEL, type Memo, type MemoType } from '../lib/types'

export function TypeBadge({ type }: { type: MemoType }) {
  return <span className={`t ${type}`}>{TYPE_LABEL[type]}</span>
}

export function StatusBadge({ memo }: { memo: Memo }) {
  switch (memo.status) {
    case 'open':
      return memo.reviewDue ? <span className="st">ふり返り {md(memo.reviewDue)}</span> : null
    case 'continue':
      return <span className="st cont">継続中{memo.reviewDue ? ` ・${md(memo.reviewDue)}` : ''}</span>
    case 'done':
      return <span className="st done">達成・解決</span>
    case 'letgo':
      return <span className="st letgo">手放した</span>
    default:
      return null
  }
}
