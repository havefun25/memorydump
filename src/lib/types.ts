export type MemoType = 'worry' | 'goal' | 'action' | 'tip' | 'memo'

/**
 * open: ふり返り待ち / continue: 継続中（ふり返りで「継続」）
 * done: 達成・解決 / letgo: 手放した / none: ふり返り対象外（コツ・メモ）
 */
export type MemoStatus = 'open' | 'continue' | 'done' | 'letgo' | 'none'
export type Source = 'auto' | 'user'

export interface Memo {
  id?: number
  body: string
  type: MemoType
  typeSource: Source
  tags: string[]
  tagSource: Source
  plan?: string
  status: MemoStatus
  /** ふり返り予定日 YYYY-MM-DD */
  reviewDue?: string
  contCount: number
  result?: string
  createdAt: string
  updatedAt: string
  closedAt?: string
}

export const TYPE_LABEL: Record<MemoType, string> = {
  worry: '悩み',
  goal: '目標',
  action: '行動',
  tip: 'コツ',
  memo: 'メモ',
}

export const TYPE_ORDER: MemoType[] = ['worry', 'goal', 'action', 'tip', 'memo']

/** ふり返りの対象になる種別 */
export const REVIEWABLE: MemoType[] = ['worry', 'goal', 'action']
