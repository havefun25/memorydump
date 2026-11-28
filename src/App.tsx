import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import { EditSheet } from './components/EditSheet'
import { BookIcon, MenuIcon, PenIcon, ReviewIcon } from './components/Icons'
import { ReviewScreen } from './components/ReviewScreen'
import { SettingsSheet } from './components/SettingsSheet'
import { TipsScreen } from './components/TipsScreen'
import { WriteScreen } from './components/WriteScreen'
import { db, requestPersist } from './db'
import { buildClassifier } from './lib/classify'
import { addDays, ymd } from './lib/dates'
import type { Memo } from './lib/types'

type Tab = 'write' | 'review' | 'tips'
const TABS: Tab[] = ['write', 'review', 'tips']

function tabFromHash(): Tab {
  const h = location.hash.replace('#', '') as Tab
  return TABS.includes(h) ? h : 'write'
}

export default function App() {
  const memos = useLiveQuery(() => db.memos.orderBy('createdAt').reverse().toArray(), [])
  const [tab, setTab] = useState<Tab>(tabFromHash)
  const [editing, setEditing] = useState<Memo | null>(null)
  const [settings, setSettings] = useState(false)

  useEffect(() => {
    void requestPersist()
    const onHash = () => setTab(tabFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const list = useMemo(() => memos ?? [], [memos])
  const classifier = useMemo(() => buildClassifier(list), [list])
  const allTags = useMemo(() => [...new Set(list.flatMap((m) => m.tags))], [list])
  const weekEnd = ymd(addDays(new Date(), 6 - ((new Date().getDay() + 6) % 7)))
  const dueCount = list.filter((m) => (m.status === 'open' || m.status === 'continue') && m.reviewDue && m.reviewDue <= weekEnd).length

  function go(t: Tab) {
    setTab(t)
    history.replaceState(null, '', t === 'write' ? location.pathname : `#${t}`)
  }

  return (
    <div className="app">
      <button type="button" className="icon-btn settings-btn" onClick={() => setSettings(true)} aria-label="設定">
        <MenuIcon />
      </button>
      <main className="screen">
        {memos === undefined ? null : tab === 'write' ? (
          <WriteScreen memos={list} classifier={classifier} onOpen={setEditing} />
        ) : tab === 'review' ? (
          <ReviewScreen memos={list} onOpen={setEditing} />
        ) : (
          <TipsScreen memos={list} onOpen={setEditing} />
        )}
      </main>
      <nav className="nav" aria-label="画面切り替え">
        <button type="button" aria-current={tab === 'write' ? 'page' : undefined} onClick={() => go('write')}>
          <PenIcon />
          書く
        </button>
        <button type="button" aria-current={tab === 'review' ? 'page' : undefined} onClick={() => go('review')}>
          <ReviewIcon />
          ふり返り
          {dueCount > 0 && <span className="badge">{dueCount}</span>}
        </button>
        <button type="button" aria-current={tab === 'tips' ? 'page' : undefined} onClick={() => go('tips')}>
          <BookIcon />
          コツ帳
        </button>
      </nav>
      {editing && <EditSheet key={editing.id} memo={editing} allTags={allTags} onClose={() => setEditing(null)} />}
      {settings && <SettingsSheet count={list.length} onClose={() => setSettings(false)} />}
    </div>
  )
}
