import type { Memo } from '../lib/types'
import { MemoItem } from './MemoItem'

/** M1 では「コツ」種別のメモをタグごとに並べるだけ。今日のコツ・表示間隔は M3 で実装する */
export function TipsScreen({ memos, onOpen }: { memos: Memo[]; onOpen: (m: Memo) => void }) {
  const tips = memos.filter((m) => m.type === 'tip')
  const groups = new Map<string, Memo[]>()
  for (const m of tips) {
    const key = m.tags[0] ?? 'タグなし'
    groups.set(key, [...(groups.get(key) ?? []), m])
  }
  return (
    <>
      <header className="appbar">
        <h1>コツ帳</h1>
        <small>育てていく原則</small>
      </header>
      <div className="notice-card">「今日のコツ」と、効いた回数に応じた表示間隔の調整は M3 で追加します。いまは種別が「コツ」のメモをタグごとに並べています。</div>
      {tips.length === 0 && <p className="empty-small">まだコツはありません。「書く」で種別を「コツ」にして投稿すると、ここに集まります。</p>}
      {[...groups.entries()].map(([g, list]) => (
        <section key={g}>
          <h2 className="section">{g}</h2>
          {list.map((m) => (
            <MemoItem key={m.id} memo={m} onOpen={onOpen} />
          ))}
        </section>
      ))}
    </>
  )
}
