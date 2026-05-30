export interface WordItem {
  word: string
  meaning: string
}

export const WORD_POOL: WordItem[] = [
  { word: 'apple', meaning: '苹果' },
  { word: 'beautiful', meaning: '美丽的' },
  { word: 'cloud', meaning: '云' },
  { word: 'dream', meaning: '梦想' },
  { word: 'flower', meaning: '花' },
  { word: 'garden', meaning: '花园' },
  { word: 'happy', meaning: '快乐的' },
  { word: 'island', meaning: '岛屿' },
  { word: 'journey', meaning: '旅程' },
  { word: 'kitchen', meaning: '厨房' },
  { word: 'mountain', meaning: '山' },
  { word: 'night', meaning: '夜晚' },
  { word: 'ocean', meaning: '海洋' },
  { word: 'picture', meaning: '图画' },
  { word: 'quiet', meaning: '安静的' },
  { word: 'rainbow', meaning: '彩虹' },
  { word: 'school', meaning: '学校' },
  { word: 'tiger', meaning: '老虎' },
  { word: 'umbrella', meaning: '雨伞' },
  { word: 'village', meaning: '村庄' },
  { word: 'window', meaning: '窗户' },
  { word: 'yellow', meaning: '黄色的' },
  { word: 'zebra', meaning: '斑马' },
  { word: 'adventure', meaning: '冒险' },
  { word: 'butterfly', meaning: '蝴蝶' },
]

function lcg(seed: number) {
  let s = (seed >>> 0) || 1
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

function dailySeed(): number {
  const d = new Date()
  return (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()) >>> 0
}

export type QuestionType = 'en-to-cn' | 'cn-to-en'

export interface Question {
  type: QuestionType
  word: string
  meaning: string
  choices: string[]
  answer: string
}

export function getTodayQuestions(): Question[] {
  const rng = lcg(dailySeed())
  const pool = [...WORD_POOL]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const todayWords = pool.slice(0, 5)

  return todayWords.map((item, i) => {
    const type: QuestionType = i < 3 ? 'en-to-cn' : 'cn-to-en'
    const wrongPool = WORD_POOL.filter(w => w.word !== item.word)
    const wrong3 = [...wrongPool].sort(() => Math.random() - 0.5).slice(0, 3)

    if (type === 'en-to-cn') {
      const choices = [item.meaning, ...wrong3.map(w => w.meaning)].sort(() => Math.random() - 0.5)
      return { type, word: item.word, meaning: item.meaning, choices, answer: item.meaning }
    } else {
      const choices = [item.word, ...wrong3.map(w => w.word)].sort(() => Math.random() - 0.5)
      return { type, word: item.word, meaning: item.meaning, choices, answer: item.word }
    }
  })
}

export interface CheckInRecord {
  date: string
  score: number
  total: number
}

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function getCheckIns(): CheckInRecord[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem('luna_checkins') || '[]')
  } catch {
    return []
  }
}

export function saveCheckIn(score: number, total: number): void {
  const records = getCheckIns()
  const today = todayStr()
  const idx = records.findIndex(r => r.date === today)
  if (idx >= 0) {
    records[idx] = { date: today, score, total }
  } else {
    records.push({ date: today, score, total })
  }
  localStorage.setItem('luna_checkins', JSON.stringify(records.slice(-365)))
}

export function getStreak(): number {
  const records = getCheckIns()
  if (!records.length) return 0
  let streak = 0
  const today = new Date()
  for (let i = 0; i < 365; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    if (records.some(r => r.date === d.toISOString().slice(0, 10))) {
      streak++
    } else {
      break
    }
  }
  return streak
}

export function isTodayDone(): boolean {
  return getCheckIns().some(r => r.date === todayStr())
}

export function getTodayRecord(): CheckInRecord | null {
  return getCheckIns().find(r => r.date === todayStr()) ?? null
}
