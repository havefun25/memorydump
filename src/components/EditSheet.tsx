import { useState } from 'react'
import { deleteMemo, updateMemo } from '../db'
import { stamp } from '../lib/dates'
import { REVIEWABLE, TYPE_LABEL, TYPE_ORDER, type Memo, type MemoType } from '../lib/types'
import { Sheet } from './Sheet'

export function EditSheet({ memo, allTags, onClose }: { memo: Memo; allTags: string[]; onClose: () => void }) {
  const [body, setBody] = useState(memo.body)
  const [type, setType] = useState<MemoType>(memo.type)
  const [tags, setTags] = useState<string[]>(memo.tags)
  const [newTag, setNewTag] = useState('')
  const [plan, setPlan] = useState(memo.plan ?? '')
  const [reviewDue, setReviewDue] = useState(memo.reviewDue ?? '')
  const [result, setResult] = useState(memo.result ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const tagChoices = [...new Set([...allTags, ...tags])]
  const reviewable = REVIEWABLE.includes(type)
  const pending = memo.status === 'open' || memo.status === 'continue' || (memo.status === 'none' && reviewable)
  const closed = memo.status === 'done' || memo.status === 'letgo'

  function toggle(t: string) {
    setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])
  }
  function addTag() {
    const t = newTag.trim().replace(/^#/, '')
    if (t && !tags.includes(t)) setTags([...tags, t])
    setNewTag('')
  }

  async function save() {
    if (!body.trim() || memo.id == null) return
    const tagsChanged = tags.join('\u0000') !== memo.tags.join('\u0000')
    await updateMemo(
      memo.id,
      {
        body: body.trim(),
        type,
        typeSource: type !== memo.type ? 'user' : memo.typeSource,
        tags,
        tagSource: tagsChanged ? 'user' : memo.tagSource,
        plan: plan.trim() || undefined,
        reviewDue: pending && reviewDue ? reviewDue : memo.reviewDue,
        result: result.trim() || undefined,
      },
      memo,
    )
    onClose()
  }

  return (
    <Sheet title="メモを編集" onClose={onClose}>
      <p className="sheet-meta">{stamp(memo.createdAt)} に書いたメモ</p>
      <label className="field">
        <span>本文</span>
        <textarea id="edit-body" rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <div className="field">
        <span>種別</span>
        <div className="chips" role="group" aria-label="種別">
          {TYPE_ORDER.map((t) => (
            <button type="button" key={t} className="chip" aria-pressed={type === t} onClick={() => setType(t)}>
              {TYPE_LABEL[t]}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span>タグ</span>
        <div className="chips">
          {tagChoices.map((t) => (
            <button type="button" key={t} className="chip" aria-pressed={tags.includes(t)} onClick={() => toggle(t)}>
              #{t}
            </button>
          ))}
        </div>
        <div className="inline">
          <input
            id="edit-newtag"
            type="text"
            value={newTag}
            placeholder="新しいタグ"
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addTag()
              }
            }}
          />
          <button type="button" className="btn" onClick={addTag} disabled={!newTag.trim()}>
            追加
          </button>
        </div>
        <small className="hint">直したタグは、次からの自動推定に反映されます</small>
      </div>
      {reviewable && (
        <label className="field">
          <span>行動予定・対策</span>
          <input id="edit-plan" type="text" value={plan} placeholder="例：22:30にスマホを充電器に置く" onChange={(e) => setPlan(e.target.value)} />
        </label>
      )}
      {reviewable && pending && (
        <label className="field">
          <span>ふり返り予定日</span>
          <input id="edit-due" type="date" value={reviewDue} onChange={(e) => setReviewDue(e.target.value)} />
        </label>
      )}
      {closed && (
        <label className="field">
          <span>結論</span>
          <input id="edit-result" type="text" value={result} onChange={(e) => setResult(e.target.value)} />
        </label>
      )}
      <div className="sheet-actions">
        {confirmDelete ? (
          <>
            <span className="danger-text">削除すると元に戻せません</span>
            <button type="button" className="btn" onClick={() => setConfirmDelete(false)}>
              やめる
            </button>
            <button
              type="button"
              className="btn danger"
              onClick={async () => {
                if (memo.id != null) await deleteMemo(memo.id)
                onClose()
              }}
            >
              削除する
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn ghost-danger" onClick={() => setConfirmDelete(true)}>
              削除
            </button>
            <button type="button" className="btn primary" onClick={() => void save()} disabled={!body.trim()}>
              保存
            </button>
          </>
        )}
      </div>
    </Sheet>
  )
}
