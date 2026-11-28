import { useMemo, useState } from 'react'
import type { Classifier } from '../lib/classify'
import { md, ymd } from '../lib/dates'
import { pickResurface } from '../lib/resurface'
import type { Memo } from '../lib/types'
import { TypeBadge } from './Badges'
import { Composer } from './Composer'
import { MemoItem } from './MemoItem'

type Filter = 'all' | 'open' | 'closed'

const DISMISS_KEY = 'resurface-dismissed'

function readDismissed(): string {
  try {
    return localStorage.getItem(DISMISS_KEY) ?? ''
  } catch {
    return ''
  }
}

export function WriteScreen({ memos, classifier, onOpen }: { memos: Memo[]; classifier: Classifier; onOpen: (m: Memo) => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [tag, setTag] = useState<string | null>(null)
  const [freshId, setFreshId] = useState<number | null>(null)
  const [dismissed, setDismissed] = useState(readDismissed)

  const tags = useMemo(() => {
    const count = new Map<string, number>()
    for (const m of memos) for (const t of m.tags) count.set(t, (count.get(t) ?? 0) + 1)
    return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)
  }, [memos])

  const list = memos.filter((m) => {
    if (tag && !m.tags.includes(tag)) return false
    if (filter === 'open') return m.status === 'open' || m.status === 'continue'
    if (filter === 'closed') return m.status === 'done' || m.status === 'letgo'
    return true
  })

  const today = ymd(new Date())
  const resurface = filter === 'all' && !tag && dismissed !== today ? pickResurface(memos) : null

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, today)
    } catch {
      /* 保存できなくても表示を閉じるだけ */
    }
    setDismissed(today)
  }

  return (
    <>
      <header className="appbar">
        <h1>書く</h1>
        <small>思いついたら、すぐ</small>
      </header>
      <Composer memos={memos} classifier={classifier} onOpen={onOpen} onPosted={setFreshId} />
      <div className="filters" role="group" aria-label="絞り込み">
        {(
          [
            ['all', 'すべて'],
            ['open', '未決着'],
            ['closed', '決着済み'],
          ] as const
        ).map(([k, label]) => (
          <button type="button" key={k} className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {label}
          </button>
        ))}
        {tags.length > 0 && <span className="divider" aria-hidden="true" />}
        {tags.map((t) => (
          <button type="button" key={t} className="chip" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
            #{t}
          </button>
        ))}
      </div>
      <div className="feed">
        {memos.length === 0 && (
          <div className="empty">
            <h2>まずは1つ書き出してみましょう</h2>
            <p>今日の目標、気になっていること、やろうと思っていること、うまくいったコツ。種別とタグは自動で付きます。</p>
            <p>悩み・目標・行動は1週間後に「その後どうなった？」と聞かれます。</p>
          </div>
        )}
        {memos.length > 0 && list.length === 0 && <p className="empty-small">該当するメモはありません</p>}
        {list.map((m, i) => (
          <div key={m.id} className="feed-row">
            <MemoItem memo={m} fresh={m.id === freshId} onOpen={onOpen} />
            {resurface && i === Math.min(2, list.length - 1) && (
              <div className="resurface">
                <div className="label">{resurface.label}のメモ（{md(resurface.memo.createdAt)}）</div>
                <button type="button" className="resurface-body" onClick={() => onOpen(resurface.memo)}>
                  <TypeBadge type={resurface.memo.type} /> {resurface.memo.body}
                </button>
                {resurface.memo.result && <div className="res">結論：{resurface.memo.result}</div>}
                <div className="btnrow">
                  <button type="button" className="btn" onClick={dismiss}>
                    思い出した
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
