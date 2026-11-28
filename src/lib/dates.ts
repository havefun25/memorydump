export function ymd(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

/** 11/28 */
export function md(iso: string): string {
  const d = new Date(iso.length === 10 ? iso + 'T00:00' : iso)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

export function hm(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** タイムライン用の日時表記。今年なら年を省く */
export function stamp(iso: string, now = new Date()): string {
  const d = new Date(iso)
  const y = d.getFullYear() === now.getFullYear() ? '' : `${d.getFullYear()}/`
  return `${y}${md(iso)} ${hm(iso)}`
}

export function daysBetween(a: Date, b: Date): number {
  const ms = new Date(ymd(b) + 'T00:00').getTime() - new Date(ymd(a) + 'T00:00').getTime()
  return Math.round(ms / 86400000)
}
