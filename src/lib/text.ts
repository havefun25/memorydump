const CJK = /[一-鿿㐀-䶿ァ-ヿー]/

/**
 * 文章を特徴量（文字2-gram）に分ける。
 * ひらがなだけの2-gram（「して」「ので」など）は意味が薄いので捨て、
 * 漢字かカタカナを含むものだけを残す。英数字は単語単位で使う。
 */
export function features(text: string): Set<string> {
  const out = new Set<string>()
  const t = text.normalize('NFKC').toLowerCase()
  for (const w of t.match(/[a-z0-9]{2,}/g) ?? []) out.add(w)
  const s = t.replace(/[\s、。，．・！？!?「」『』（）()[\]【】…ー〜~\-:：;；,./]/g, (c) => (c === 'ー' ? c : ' '))
  for (const chunk of s.split(/\s+/)) {
    for (let i = 0; i < chunk.length - 1; i++) {
      const b = chunk.slice(i, i + 2)
      if (CJK.test(b) && b !== 'ーー') out.add(b)
    }
  }
  return out
}
