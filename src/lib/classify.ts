import { features } from './text'
import type { Memo, MemoType } from './types'

/**
 * 種別とタグの自動推定。
 *  1. ルール／初期辞書（使い始めから動く）
 *  2. 自分の過去メモからの学習（ナイーブベイズ）。データが溜まるほどこちらが優先される
 * 学習には「ユーザーが修正したもの」と「自動推定のまま残したもの（＝受け入れた）」の両方を使う。
 */

const TYPE_RULES: [MemoType, RegExp][] = [
  ['tip', /コツ|意識する|意識した|効いた|うまくいった|上手くいった|ポイントは|気づき|気付き|学び|大事なのは|すると良い|するといい/],
  ['action', /明日|今日中|今週中|来週|やる$|やっておく|予定|する予定|しておく|片付ける|連絡する|申し込む|予約/],
  ['worry', /不安|後回し|頭に残|頭から離れ|悩|できない|出来ない|気になる|モヤ|もや|重い|つらい|辛い|しんどい|しまう|困って|迷って|わからない|分からない|焦|イライラ|心配|うまくいかない|上手くいかない/],
  ['goal', /したい|なりたい|目標|目指す|続ける|習慣|毎日|毎朝|毎晩|週\d回|月\d回|減らす|増やす|ようにする/],
]

export const SEED_TAGS: Record<string, string[]> = {
  仕事: ['仕事', '会議', '上司', '同僚', 'メール', '返信', 'タスク', '資料', '見積', '締切', '締め切り', 'プロジェクト', '職場', '残業', '業務', '打ち合わせ', 'チャット', '報告', '提案', '顧客', '出社', '在宅'],
  テニス: ['テニス', 'サーブ', 'ラリー', 'バックハンド', 'フォア', 'ボレー', '打点', 'ラケット', 'ガット', '試合', 'ストローク', 'スマッシュ', 'トス', 'レシーブ', 'ダブルス', 'シングルス', 'スピン', 'スライス'],
  生活: ['寝る', '睡眠', '寝不足', '早起き', 'スマホ', '週末', '休日', '家事', '食事', '料理', '掃除', '洗濯', '買い物', '部屋の片付け'],
  健康: ['体調', '疲れ', '頭痛', '肩こり', '運動', 'ストレッチ', '体重', 'ジム', 'ランニング', '筋トレ', '病院', '健康'],
  人間関係: ['友人', '友達', '家族', '両親', '親', '子ども', '子供', 'パートナー', '人間関係', '付き合い'],
  お金: ['お金', '貯金', '出費', '節約', '給料', '支払い', '投資', '家計'],
  学び: ['勉強', '読書', '資格', '英語', '学習', '講座', '試験'],
}

export function ruleType(text: string): MemoType {
  for (const [type, re] of TYPE_RULES) if (re.test(text)) return type
  return 'memo'
}

export function seedTags(text: string): string[] {
  const t = text.normalize('NFKC')
  return Object.entries(SEED_TAGS)
    .filter(([, words]) => words.some((w) => t.includes(w)))
    .map(([tag]) => tag)
}

// ---------- ナイーブベイズ ----------

interface ClassStats {
  docs: number
  grams: Map<string, number>
  total: number
}

export class NaiveBayes {
  private classes = new Map<string, ClassStats>()
  private vocab = new Set<string>()
  docs = 0

  add(text: string, labels: string[]) {
    const f = features(text)
    this.docs++
    for (const g of f) this.vocab.add(g)
    for (const label of labels) {
      let c = this.classes.get(label)
      if (!c) this.classes.set(label, (c = { docs: 0, grams: new Map(), total: 0 }))
      c.docs++
      for (const g of f) {
        c.grams.set(g, (c.grams.get(g) ?? 0) + 1)
        c.total++
      }
    }
  }

  labels(): string[] {
    return [...this.classes.keys()]
  }

  count(label: string): number {
    return this.classes.get(label)?.docs ?? 0
  }

  /** 単一ラベル分類：各ラベルの事後確率 */
  posterior(text: string): Map<string, number> {
    const f = features(text)
    const V = this.vocab.size + 1
    const logs = new Map<string, number>()
    for (const [label, c] of this.classes) {
      let lp = Math.log(c.docs / this.docs)
      for (const g of f) lp += Math.log(((c.grams.get(g) ?? 0) + 1) / (c.total + V))
      logs.set(label, lp)
    }
    const max = Math.max(...logs.values())
    let sum = 0
    for (const [k, v] of logs) {
      const e = Math.exp(v - max)
      logs.set(k, e)
      sum += e
    }
    for (const [k, v] of logs) logs.set(k, v / sum)
    return logs
  }

  /**
   * 複数ラベル用：ラベル X が付く確率（X とそれ以外の one-vs-rest）
   * 「X 以外」の統計は全体の統計から X の分を引いて求める。
   */
  probOf(text: string, label: string, all: ClassStats): number {
    const c = this.classes.get(label)
    if (!c || this.docs === 0) return 0
    const f = features(text)
    const V = this.vocab.size + 1
    const negDocs = this.docs - c.docs
    if (negDocs <= 0) return 1
    let lp = Math.log(c.docs / this.docs)
    let ln = Math.log(negDocs / this.docs)
    const negTotal = all.total - c.total
    for (const g of f) {
      const pos = c.grams.get(g) ?? 0
      const neg = (all.grams.get(g) ?? 0) - pos
      lp += Math.log((pos + 1) / (c.total + V))
      ln += Math.log((neg + 1) / (negTotal + V))
    }
    return 1 / (1 + Math.exp(ln - lp))
  }
}

export interface Classifier {
  guessType(text: string): MemoType
  guessTags(text: string): string[]
}

const MIN_TYPE_DOCS = 20
const MIN_TAG_DOCS = 3

export function buildClassifier(history: Memo[]): Classifier {
  const typeNB = new NaiveBayes()
  const tagNB = new NaiveBayes()
  const all: ClassStats = { docs: 0, grams: new Map(), total: 0 }
  for (const m of history) {
    const text = m.body + ' ' + (m.plan ?? '')
    typeNB.add(text, [m.type])
    tagNB.add(text, m.tags)
    const f = features(text)
    all.docs++
    for (const g of f) {
      all.grams.set(g, (all.grams.get(g) ?? 0) + 1)
      all.total++
    }
  }
  // 「タグなし」のメモも全体統計には入っている（タグ X が付かない例として効く）

  return {
    guessType(text) {
      const rule = ruleType(text)
      if (typeNB.docs < MIN_TYPE_DOCS) return rule
      const post = typeNB.posterior(text)
      let best: MemoType = rule
      let bestP = 0
      for (const [k, p] of post) if (p > bestP) [best, bestP] = [k as MemoType, p]
      // 学習結果に十分な自信があるときだけルールを上書きする
      return bestP >= 0.6 ? best : rule
    },
    guessTags(text) {
      const out = new Set(seedTags(text))
      for (const label of tagNB.labels()) {
        if (tagNB.count(label) < MIN_TAG_DOCS) continue
        if (tagNB.probOf(text, label, all) >= 0.7) out.add(label)
      }
      return [...out].slice(0, 3)
    },
  }
}
