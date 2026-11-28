import { useEffect, useRef, useState } from 'react'
import { exportAll, importAll, requestPersist, type ExportFile } from '../db'
import { ymd } from '../lib/dates'
import { Sheet } from './Sheet'

export function SettingsSheet({ count, onClose }: { count: number; onClose: () => void }) {
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(false))
  }, [])

  async function doExport() {
    const data = await exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `memorydump-${ymd(new Date())}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg(`${data.memos.length}件を書き出しました`)
  }

  async function doImport(file: File) {
    try {
      const json = JSON.parse(await file.text()) as ExportFile
      const r = await importAll(json)
      setMsg(`${r.added}件を読み込みました${r.skipped ? `（重複${r.skipped}件は読み飛ばし）` : ''}`)
    } catch (e) {
      setMsg(`読み込めませんでした：${e instanceof Error ? e.message : String(e)}`)
    }
  }

  return (
    <Sheet title="設定" onClose={onClose}>
      <section className="setting">
        <h3>データ</h3>
        <p>メモはこの端末のブラウザ内だけに保存されています（{count}件）。機種変更やブラウザのデータ削除に備えて、ときどき書き出してください。</p>
        <p className="hint">
          保存の保護：
          {persisted === null ? '確認中…' : persisted ? 'オン（ブラウザに自動で消されにくい状態）' : 'オフ'}
          {persisted === false && (
            <button type="button" className="linkish" onClick={async () => setPersisted(await requestPersist())}>
              オンにする
            </button>
          )}
        </p>
        <div className="inline">
          <button type="button" className="btn primary" onClick={() => void doExport()}>
            書き出す（JSON）
          </button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            読み込む
          </button>
          <input
            ref={fileRef}
            id="import-file"
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void doImport(f)
              e.target.value = ''
            }}
          />
        </div>
        {msg && <p className="notice" role="status">{msg}</p>}
      </section>
      <section className="setting">
        <h3>自動推定について</h3>
        <p>種別とタグは、端末内の簡単なルールと、あなたが直したタグの傾向から推定しています。メモの内容が外部に送られることはありません。</p>
      </section>
      <section className="setting">
        <h3>このアプリ</h3>
        <p className="hint">memorydump 試作版（M1）・ビルド {__BUILD_DATE__}</p>
      </section>
    </Sheet>
  )
}
