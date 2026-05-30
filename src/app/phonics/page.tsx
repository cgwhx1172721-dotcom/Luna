'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { VowelCard, VowelData } from '@/components/VowelCard'

const VOWELS: VowelData[] = [
  {
    id: 'a', letter: 'Aa', ipa: '/æ/', color: 'rose',
    tip: '嘴巴大张，舌头扁平贴近下齿，比"啊"的嘴形更扁，气流从喉咙发出，发音短促有力。',
    context: '🍎 记忆口诀：看到苹果惊喜说"啊！apple！"',
    words: ['apple', 'ant', 'cat', 'hat', 'map', 'bag', 'fan', 'can'],
  },
  {
    id: 'e', letter: 'Ee', ipa: '/e/', color: 'amber',
    tip: '嘴角向两侧微微伸展，像在微笑，舌头前部稍微抬起，嘴形比"啊"更扁，发音像"诶"。',
    context: '🥚 记忆口诀：指着鸡蛋说"诶，这是 egg！"',
    words: ['egg', 'bed', 'red', 'pen', 'hen', 'ten', 'pet', 'let'],
  },
  {
    id: 'i', letter: 'Ii', ipa: '/ɪ/', color: 'emerald',
    tip: '嘴角向两侧拉开，舌头抬向上前方，发音短促，比"一"更放松自然，不用使劲。',
    context: '🐷 记忆口诀：摸到冰块喊"咦！好冷！igloo！"',
    words: ['igloo', 'pig', 'fish', 'big', 'sit', 'win', 'hit', 'lip'],
  },
  {
    id: 'o', letter: 'Oo', ipa: '/ɒ/', color: 'sky',
    tip: '嘴唇微微圆起成"O"形，嘴巴自然张开，舌头放松，发出短促的"哦"，比"嗷"更短促。',
    context: '🍊 记忆口诀：看到橙子说"哦！orange！好大！"',
    words: ['orange', 'dog', 'hot', 'fox', 'box', 'top', 'pot', 'mop'],
  },
  {
    id: 'u', letter: 'Uu', ipa: '/ʌ/', color: 'violet',
    tip: '嘴巴微微张开，比"啊"的嘴形小，舌头放松放平，发音短促，像叹气时说"呃"。',
    context: '☂️ 记忆口诀：下雨了说"呃，要拿 umbrella！"',
    words: ['umbrella', 'bug', 'cup', 'run', 'sun', 'fun', 'mud', 'bus'],
  },
]

const STORAGE_KEY = 'luna_phonics_learned'

export default function PhonicsPage() {
  const [learnedMap, setLearnedMap] = useState<Record<string, boolean>>({})
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      setLearnedMap(raw ? JSON.parse(raw) : {})
    } catch { setLearnedMap({}) }
    setMounted(true)
  }, [])

  const handleLearnedChange = (id: string, learned: boolean) => {
    const next = { ...learnedMap, [id]: learned }
    setLearnedMap(next)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch {}
  }

  const learnedCount = Object.values(learnedMap).filter(Boolean).length

  return (
    <main className="max-w-md mx-auto min-h-screen">
      {/* Header */}
      <div className="px-5 pt-12 pb-5 flex items-center gap-4">
        <Link href="/" className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 active:scale-95 transition-transform">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900">元音发音课</h1>
          <p className="text-sm text-slate-500 mt-0.5">掌握 5 个基础元音字母的发音</p>
        </div>
        {mounted && (
          <div className="text-right flex-shrink-0">
            <div className="text-xl font-bold text-indigo-600">{learnedCount}<span className="text-slate-300 font-normal">/5</span></div>
            <div className="text-xs text-slate-400">已掌握</div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {mounted && (
        <div className="px-5 mb-5">
          <div className="bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-indigo-600 h-1.5 rounded-full transition-all duration-700"
              style={{ width: `${(learnedCount / VOWELS.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Intro card */}
      <div className="px-4 mb-4">
        <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm">
          <p className="text-slate-600 text-sm leading-relaxed">
            英语有 <strong className="text-slate-900">5 个基础元音：A E I O U</strong>。展开每个卡片，听示范发音、跟读练习并录音对比。
          </p>
        </div>
      </div>

      {/* Vowel cards */}
      <div className="px-4 pb-10">
        {VOWELS.map(vowel => (
          <VowelCard
            key={vowel.id}
            vowel={vowel}
            initialLearned={learnedMap[vowel.id] ?? false}
            onLearnedChange={handleLearnedChange}
          />
        ))}

        {/* Completion */}
        {mounted && learnedCount === VOWELS.length && (
          <div className="text-center p-6 bg-white rounded-2xl border border-emerald-200 shadow-sm mt-2">
            <div className="text-4xl mb-3">🎉</div>
            <div className="font-bold text-slate-900 text-lg mb-1">5 个元音全部掌握！</div>
            <p className="text-slate-500 text-sm mb-4">英语发音基础已打牢，继续练习单词拆解吧。</p>
            <Link href="/" className="inline-block bg-indigo-600 text-white rounded-xl px-6 py-2.5 font-medium text-sm active:scale-95 transition-transform">
              返回首页
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
