export interface PhonicsToken {
  text: string
  type: 'vowel' | 'consonant'
  color: string  // tailwind classes (empty for consonant)
}

// Ordered longest-first so greedy match picks the right pattern
const VOWEL_PATTERNS = [
  'ough', 'augh',                               // 4-char
  'igh', 'air', 'ear', 'eer', 'ire', 'our',    // 3-char
  'oar', 'eau', 'oor',
  'ai', 'ay', 'ee', 'ea', 'ie', 'ei',          // 2-char
  'oa', 'oe', 'oo', 'ou', 'ow', 'oi', 'oy',
  'au', 'aw', 'ew', 'eu', 'ui', 'ue',
  'ar', 'er', 'ir', 'or', 'ur',
]

const VOWEL_COLORS = [
  'bg-rose-200 text-rose-700 border-rose-300',
  'bg-amber-200 text-amber-700 border-amber-300',
  'bg-emerald-200 text-emerald-700 border-emerald-300',
  'bg-sky-200 text-sky-700 border-sky-300',
  'bg-violet-200 text-violet-700 border-violet-300',
  'bg-pink-200 text-pink-700 border-pink-300',
]

export function tokenize(word: string): PhonicsToken[] {
  const tokens: PhonicsToken[] = []
  const lower = word.toLowerCase()
  let i = 0
  let vowelCount = 0

  while (i < lower.length) {
    let matched = false

    for (const pat of VOWEL_PATTERNS) {
      if (lower.startsWith(pat, i)) {
        tokens.push({
          text: word.slice(i, i + pat.length),
          type: 'vowel',
          color: VOWEL_COLORS[vowelCount % VOWEL_COLORS.length],
        })
        vowelCount++
        i += pat.length
        matched = true
        break
      }
    }

    if (!matched) {
      const ch = lower[i]
      if ('aeiou'.includes(ch)) {
        tokens.push({
          text: word[i],
          type: 'vowel',
          color: VOWEL_COLORS[vowelCount % VOWEL_COLORS.length],
        })
        vowelCount++
      } else {
        const prev = tokens[tokens.length - 1]
        if (prev?.type === 'consonant') {
          prev.text += word[i]
        } else {
          tokens.push({ text: word[i], type: 'consonant', color: '' })
        }
      }
      i++
    }
  }

  return tokens
}
