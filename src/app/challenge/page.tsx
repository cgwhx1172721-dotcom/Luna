'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  getTodayQuestions, saveCheckIn, getStreak, isTodayDone, getTodayRecord,
  type Question,
} from '@/lib/challenges'

async function ttsSpeak(text: string): Promise<void> {
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (!res.ok) throw new Error()
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    return new Promise<void>((resolve) => {
      const audio = new Audio(url)
      audio.onended = () => { URL.revokeObjectURL(url); resolve() }
      audio.onerror = () => { URL.revokeObjectURL(url); resolve() }
      audio.play().catch(() => { URL.revokeObjectURL(url); resolve() })
    })
  } catch { /* silent fail */ }
}

type GameState = 'intro' | 'question' | 'result'

export default function ChallengePage() {
  const [gameState, setGameState] = useState<GameState>('intro')
  const [questions, setQuestions] = useState<Question[]>([])
  const [qIdx, setQIdx] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [alreadyDone, setAlreadyDone] = useState(false)
  const [todayBest, setTodayBest] = useState<number | null>(null)
  const [isSpeaking, setIsSpeaking] = useState(false)

  useEffect(() => {
    setStreak(getStreak())
    setAlreadyDone(isTodayDone())
    const rec = getTodayRecord()
    if (rec) setTodayBest(rec.score)
  }, [])

  const currentQ = questions[qIdx]
  const isLastQ = questions.length > 0 && qIdx === questions.length - 1

  const start = () => {
    setQuestions(getTodayQuestions())
    setQIdx(0); setScore(0); setSelected(null)
    setGameState('question')
  }

  const playWord = async () => {
    if (!currentQ || isSpeaking) return
    setIsSpeaking(true)
    await ttsSpeak(currentQ.word)
    setIsSpeaking(false)
  }

  useEffect(() => {
    if (gameState !== 'question') return
    const q = questions[qIdx]
    if (!q || q.type !== 'en-to-cn') return
    let cancelled = false
    const t = setTimeout(() => {
      setIsSpeaking(true)
      ttsSpeak(q.word).then(() => { if (!cancelled) setIsSpeaking(false) })
    }, 200)
    return () => { cancelled = true; clearTimeout(t) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx, gameState])

  const handleChoice = (choice: string) => {
    if (selected !== null) return
    setSelected(choice)
    if (choice === currentQ.answer) setScore(s => s + 1)
  }

  const next = () => {
    if (isLastQ) {
      if (!alreadyDone) {
        saveCheckIn(score, questions.length)
        setAlreadyDone(true)
        setTodayBest(score)
      }
      setStreak(getStreak())
      setGameState('result')
    } else {
      setQIdx(i => i + 1)
      setSelected(null)
    }
  }

  const BackBtn = ({ href, onClick }: { href?: string; onClick?: () => void }) => {
    const cls = "w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 active:scale-95 transition-transform"
    const icon = <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
    if (href) return <Link href={href} className={cls}>{icon}</Link>
    return <button onClick={onClick} className={cls}>{icon}</button>
  }

  // ── Intro ──────────────────────────────────────────────
  if (gameState === 'intro') {
    return (
      <main className="max-w-md mx-auto min-h-screen flex flex-col px-4">
        <div className="flex items-center gap-4 pt-12 pb-6">
          <BackBtn href="/" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">每日词汇挑战</h1>
            <p className="text-sm text-slate-500 mt-0.5">打卡积累词汇量</p>
          </div>
        </div>

        {/* Streak card */}
        <div className="bg-slate-900 rounded-2xl p-6 text-white mb-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-slate-400 text-sm">连续学习</p>
              <div className="text-6xl font-bold leading-none mt-1">{streak}</div>
              <p className="text-slate-400 text-sm mt-1">天</p>
            </div>
            <div className="text-right">
              <div className="text-4xl mb-1">🔥</div>
              {alreadyDone && todayBest !== null && (
                <div className="text-xs bg-white/10 rounded-lg px-3 py-1.5 text-slate-300">
                  今日 {todayBest}/5 ✓
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description cards */}
        <div className="grid grid-cols-3 gap-2 mb-auto">
          {[
            { label: '看词选义', desc: '英 → 中' },
            { label: '看义选词', desc: '中 → 英' },
            { label: '点击听音', desc: '🔊 TTS' },
          ].map(item => (
            <div key={item.label} className="bg-white rounded-xl p-3 text-center border border-slate-100 shadow-sm">
              <div className="font-medium text-slate-700 text-sm">{item.label}</div>
              <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>

        <button
          onClick={start}
          className="mt-6 mb-8 w-full py-4 bg-indigo-600 text-white rounded-xl font-semibold text-base active:scale-95 transition-transform shadow-sm"
        >
          {alreadyDone ? '再练一次' : '开始今日挑战'}
        </button>
      </main>
    )
  }

  // ── Result ────────────────────────────────────────────
  if (gameState === 'result') {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <main className="max-w-md mx-auto min-h-screen flex flex-col px-4">
        <div className="flex items-center gap-4 pt-12 pb-6">
          <BackBtn href="/" />
          <h1 className="text-2xl font-bold text-slate-900">挑战结果</h1>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center">
          <div className="text-7xl">{score >= 4 ? '🎉' : score >= 2 ? '👍' : '📚'}</div>

          <div>
            <div className="text-6xl font-bold text-slate-900">
              {score}<span className="text-3xl text-slate-300 font-normal">/{questions.length}</span>
            </div>
            <p className="text-slate-500 mt-2">
              {score >= 4 ? '优秀！继续保持' : score >= 2 ? '不错，继续加油' : '多练几次，一定能进步'}
            </p>
          </div>

          {/* Score bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all ${score >= 4 ? 'bg-emerald-500' : score >= 2 ? 'bg-amber-500' : 'bg-rose-400'}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl px-10 py-4">
            <div className="text-4xl font-bold text-slate-900">{streak}</div>
            <div className="text-sm text-slate-500 mt-0.5">🔥 连续打卡天数</div>
          </div>
        </div>

        <div className="space-y-2.5 mb-8 mt-6">
          <button onClick={start} className="w-full py-3.5 border border-indigo-300 text-indigo-600 rounded-xl font-medium active:scale-95 transition-transform">
            再练一次
          </button>
          <Link href="/" className="block w-full py-3.5 bg-indigo-600 text-white rounded-xl font-medium text-center active:scale-95 transition-transform">
            回首页
          </Link>
        </div>
      </main>
    )
  }

  // ── Question ──────────────────────────────────────────
  if (!currentQ) return null

  return (
    <main className="max-w-md mx-auto min-h-screen flex flex-col px-4">
      {/* Progress */}
      <div className="flex items-center gap-3 pt-12 pb-5">
        <BackBtn onClick={() => setGameState('intro')} />
        <div className="flex-1 bg-slate-200 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-indigo-600 h-1.5 rounded-full transition-all"
            style={{ width: `${((qIdx) / questions.length) * 100}%` }}
          />
        </div>
        <span className="text-sm text-slate-400 w-10 text-right">{qIdx + 1}/{questions.length}</span>
      </div>

      {/* Question card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-5">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
          {currentQ.type === 'en-to-cn' ? '这个词是什么意思？' : '哪个英文单词是这个意思？'}
        </p>

        {currentQ.type === 'en-to-cn' ? (
          <div className="flex items-center gap-3">
            <span className="text-4xl font-bold text-slate-900">{currentQ.word}</span>
            <button
              onClick={playWord}
              disabled={isSpeaking}
              className="ml-auto w-10 h-10 rounded-full border border-slate-200 bg-slate-50 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-40"
            >
              <svg className={`w-4 h-4 text-indigo-600 ${isSpeaking ? 'animate-pulse' : ''}`} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="text-3xl font-bold text-slate-900">{currentQ.meaning}</div>
        )}
      </div>

      {/* Choices */}
      <div className="grid grid-cols-2 gap-2.5">
        {currentQ.choices.map(choice => {
          const isChosen  = selected === choice
          const isCorrect = choice === currentQ.answer
          const revealed  = selected !== null

          let cls = 'bg-white border border-slate-200 text-slate-700'
          if (revealed) {
            if (isCorrect)     cls = 'bg-emerald-50 border-emerald-400 text-emerald-800 font-semibold'
            else if (isChosen) cls = 'bg-rose-50 border-rose-300 text-rose-600'
            else               cls = 'bg-white border-slate-100 text-slate-300'
          }

          return (
            <button
              key={choice}
              onClick={() => handleChoice(choice)}
              disabled={revealed}
              className={`${cls} rounded-xl px-3 py-4 text-sm text-center transition-all active:scale-95 disabled:cursor-default border min-h-[60px] flex items-center justify-center gap-1.5`}
            >
              {revealed && isCorrect && <span className="text-emerald-500">✓</span>}
              {revealed && isChosen && !isCorrect && <span className="text-rose-400">✕</span>}
              {choice}
            </button>
          )
        })}
      </div>

      {/* Feedback */}
      {selected !== null && (
        <div className="mt-auto space-y-2.5 pt-5 pb-6">
          <div className={`rounded-xl px-4 py-3 text-sm ${
            selected === currentQ.answer
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-slate-50 text-slate-600 border border-slate-200'
          }`}>
            {selected === currentQ.answer
              ? '✓ 正确'
              : `正确答案：${currentQ.answer}`}
          </div>
          <button
            onClick={next}
            className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-medium active:scale-95 transition-transform"
          >
            {isLastQ ? '查看结果' : '下一题'}
          </button>
        </div>
      )}
    </main>
  )
}
