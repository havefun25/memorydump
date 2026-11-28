import { describe, expect, it } from 'vitest'
import { buildClassifier, ruleType, seedTags } from './classify'
import { findSimilar } from './similar'
import type { Memo } from './types'

const mk = (body: string, extra: Partial<Memo> = {}): Memo => ({
  body, type: 'memo', typeSource: 'user', tags: [], tagSource: 'user', status: 'none', contCount: 0,
  createdAt: '2026-11-01T10:00', updatedAt: '2026-11-01T10:00', ...extra,
})

describe('ruleType', () => {
  it('種別をルールで推定する', () => {
    expect(ruleType('バックは打点を前に意識すると安定した')).toBe('tip')
    expect(ruleType('明日の朝イチに見積もりを片付ける')).toBe('action')
    expect(ruleType('返信が後回しになって気が重い')).toBe('worry')
    expect(ruleType('平日は23時までに寝るようにする')).toBe('goal')
    expect(ruleType('毎朝ストレッチを続ける')).toBe('goal')
    expect(ruleType('今日は雨だった')).toBe('memo')
  })
})

describe('seedTags', () => {
  it('初期辞書でタグを付ける', () => {
    expect(seedTags('サーブのトスを前に')).toEqual(['テニス'])
    expect(seedTags('会議の資料が終わらない')).toEqual(['仕事'])
  })
})

describe('buildClassifier', () => {
  it('自分のタグ付けから新しいタグを学習する', () => {
    const history = [
      mk('ピアノの練習で左手が遅れる', { tags: ['音楽'] }),
      mk('ピアノは指を立てて弾く', { tags: ['音楽'] }),
      mk('発表会の曲を決める ピアノ', { tags: ['音楽'] }),
      mk('会議の資料を作る', { tags: ['仕事'] }),
      mk('部屋の片付けをする', { tags: ['生活'] }),
    ]
    const c = buildClassifier(history)
    expect(c.guessTags('ピアノの左手の練習方法')).toContain('音楽')
    expect(c.guessTags('ピアノの左手の練習方法')).not.toContain('仕事')
  })
})

describe('findSimilar', () => {
  it('似た過去メモを見つける', () => {
    const memos = [
      mk('メールやチャットの返信が溜まって気が重い', { id: 1, result: '11時と16時にまとめて返す' }),
      mk('サーブのトスを前に', { id: 2 }),
    ]
    const hits = findSimilar('メールの返信が後回しになる', memos)
    expect(hits.map((h) => h.memo.id)).toEqual([1])
  })
})
