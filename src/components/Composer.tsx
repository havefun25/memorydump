import { useMemo, useRef, useState } from 'react'
import { addMemo } from '../db'
import type { Classifier } from '../lib/classify'
import { findSimilar } from '../lib/similar'
import { TYPE_LABEL, TYPE_ORDER, type Memo, type MemoType } from '../lib/types'
import { md } from '../lib/dates'
import { StatusBadge, TypeBadge } from './Badges'

interface Props {
  memos: Memo[]
  classifier: Classifier
  onPosted: (id: number) => void
  onOpen: (m: Memo) => void
}

export function Composer({ memos, classifier, onPosted, onOpen }: Props) {
  const [text, setText] = useState('')
  const [type, setType] = useState<MemoType | 'auto'>('auto')
  const [removedTags, setRemovedTags] = useState<string[]>([])
  const ref = useRef<HTMLTextAreaElement>(null)

  const trimmed = text.trim()
  const autoType = useMemo(() => (trimmed ? classifier.guessType(trimmed) : 'memo'), [trimmed, classifier])
  const autoTags = useMemo(() => (trimmed ? classifier.guessTags(trimmed) : []), [trimmed, classifier])
  const tags = autoTags.filter((t) => !removedTags.includes(t))
  const similar = useMemo(() => (trimmed.length >= 3 ? findSimilar(trimmed, memos) : []), [trimmed, memos])
  const effectiveType = type === 'auto' ? autoType : type

  async function post() {
    if (!trimmed) return
    const id = await addMemo({
      body: trimmed,
      type: effectiveType,
      typeSource: type === 'auto' ? 'auto' : 'user',
      tags,
      tagSource: removedTags.length ? 'user' : 'auto',
    })
    setText('')
    setType('auto')
    setRemovedTags([])
    onPosted(id as number)
    ref.current?.focus()
  }

  return (
    <div className="composer">
      <label htmlFor="composer-input" className="sr-only">メモを書く</label>
      <textarea
        id="composer-input"
        ref={ref}
        rows={2}
        value={text}
        placeholder="頭の中にあることを書き出す…"
        onChange={(e) => {
          setText(e.target.value)
          if (!e.target.value.trim()) setRemovedTags([])
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            void post()
          }
        }}
      />
      <div className="composer-row" role="group" aria-label="種別">
        <button type="button" className="chip" aria-pressed={type === 'auto'} onClick={() => setType('auto')}>
          自動{type === 'auto' && trimmed ? `：${TYPE_LABEL[autoType]}` : ''}
        </button>
        {TYPE_ORDER.filter((t) => t !== 'memo').map((t) => (
          <button type="button" key={t} className="chip" aria-pressed={type === t} onClick={() => setType(t)}>
            {TYPE_LABEL[t]}
          </button>
        ))}
        <button type="button" className="post" disabled={!trimmed} onClick={() => void post()}>
          投稿
        </button>
      </div>
      {tags.length > 0 && (
        <div className="composer-tags">
          <span className="hint">タグ（自動）</span>
          {tags.map((t) => (
            <button type="button" key={t} className="tag removable" onClick={() => setRemovedTags([...removedTags, t])} aria-label={`タグ ${t} を外す`}>
              #{t} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}
      {similar.length > 0 && (
        <div className="similar">
          <div className="similar-head">前にも似たことを書いています</div>
          {similar.map(({ memo }) => (
            <button type="button" key={memo.id} className="sim-item" onClick={() => onOpen(memo)}>
              <span className="meta">
                <TypeBadge type={memo.type} />
                {md(memo.createdAt)}
                <StatusBadge memo={memo} />
              </span>
              <span className="sim-body">{memo.body}</span>
              {memo.result && <span className="res">前回の結論：{memo.result}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
