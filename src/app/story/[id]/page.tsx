'use client'

import { useState, useRef, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { STORIES, StoryColor } from '@/lib/stories'

const HEADER_BG: Record<StoryColor, string> = {
  amber:  'bg-amber-500',
  green:  'bg-emerald-600',
  sky:    'bg-sky-600',
  purple: 'bg-violet-600',
}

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
      audio.playbackRate = 0.92
      audio.onended = () => { URL.revokeObjectURL(url); resolve() }
      audio.onerror = () => { URL.revokeObjectURL(url); resolve() }
      audio.play().catch(() => { URL.revokeObjectURL(url); resolve() })
    })
  } catch {
    return new Promise<void>((resolve) => {
      if (!('speechSynthesis' in window)) { resolve(); return }
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'en-US'; u.rate = 0.88
      u.onend = () => resolve(); u.onerror = () => resolve()
      window.speechSynthesis.speak(u)
    })
  }
}

export default function StoryDetailPage() {
  const params = useParams()
  const story = STORIES.find(s => s.id === (params.id as string))

  const [activeLine, setActiveLine] = useState<number | null>(null)
  const [showCn, setShowCn] = useState(false)
  const [playingAll, setPlayingAll] = useState(false)
  const stopRef = useRef(false)

  const playLine = useCallback(async (idx: number) => {
    if (playingAll || !story) return
    setActiveLine(idx)
    await ttsSpeak(story.lines[idx].text)
    setActiveLine(null)
  }, [story, playingAll])

  const playAll = async () => {
    if (playingAll || !story) return
    stopRef.current = false
    setPlayingAll(true)
    for (let i = 0; i < story.lines.length; i++) {
      if (stopRef.current) break
      setActiveLine(i)
      await ttsSpeak(story.lines[i].text)
      if (stopRef.current) break
      await new Promise(r => setTimeout(r, 260))
    }
    setActiveLine(null)
    setPlayingAll(false)
  }

  const stopAll = () => {
    stopRef.current = true
    window.speechSynthesis?.cancel()
    setPlayingAll(false)
    setActiveLine(null)
  }

  if (!story) {
    return (
      <main className="max-w-md mx-auto px-5 py-12 text-center">
        <p className="text-slate-400 mb-3">故事不存在</p>
        <Link href="/story" className="text-indigo-600 font-medium">← 返回列表</Link>
      </main>
    )
  }

  return (
    <main className="max-w-md mx-auto pb-14">
      {/* Header */}
      <div className={`relative ${HEADER_BG[story.color]} px-5 pt-12 pb-8`}>
        <Link
          href="/story"
          className="absolute top-5 left-5 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center active:scale-95 transition-transform"
        >
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div className="mt-2 text-center">
          <div className="text-4xl mb-3">{story.emojis}</div>
          <h1 className="text-white font-bold text-2xl leading-tight">{story.titleCn}</h1>
          <p className="text-white/70 text-sm mt-1 italic">{story.title}</p>
          <span className="inline-block mt-3 bg-white/20 text-white text-xs font-medium px-3 py-1 rounded-full">
            {story.level === 'easy' ? '⭐ 入门' : '⭐⭐ 进阶'} · {story.lines.length} 句对话
          </span>
        </div>
      </div>

      <div className="px-4 pt-5 space-y-4">
        {/* Controls */}
        <div className="flex gap-2">
          <button
            onClick={playingAll ? stopAll : playAll}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 ${
              playingAll
                ? 'bg-slate-100 text-slate-600 border border-slate-200'
                : 'bg-indigo-600 text-white shadow-sm'
            }`}
          >
            {playingAll
              ? <><span className="w-3.5 h-3.5 rounded-sm bg-slate-500 inline-block" /> 停止朗读</>
              : <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/></svg>朗读全文</>
            }
          </button>
          <button
            onClick={() => setShowCn(v => !v)}
            className={`px-4 py-3 rounded-xl text-sm font-medium border transition-all active:scale-95 ${
              showCn
                ? 'bg-indigo-50 border-indigo-300 text-indigo-600'
                : 'bg-white border-slate-200 text-slate-500'
            }`}
          >
            {showCn ? '隐藏译文' : '显示译文'}
          </button>
        </div>

        {/* Dialogue */}
        <div className="space-y-2.5">
          {story.lines.map((line, idx) => {
            const isActive = activeLine === idx
            const isA = line.speaker === 'A'

            if (line.speaker === 'narrator') {
              return (
                <div
                  key={idx}
                  onClick={() => !playingAll && playLine(idx)}
                  className={`text-center px-4 py-2.5 rounded-xl text-sm italic cursor-pointer transition-all ${
                    isActive
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-slate-100 text-slate-500 active:bg-slate-200'
                  }`}
                >
                  {line.text}
                  {showCn && <div className="text-xs text-slate-400 mt-0.5 not-italic">{line.cn}</div>}
                  {isActive && <div className="text-xs text-amber-500 mt-1 animate-pulse">▶ 播放中</div>}
                </div>
              )
            }

            return (
              <div
                key={idx}
                onClick={() => !playingAll && playLine(idx)}
                className={`flex items-start gap-2.5 cursor-pointer ${isA ? 'pr-12' : 'pl-12 flex-row-reverse'}`}
              >
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${
                  isA
                    ? isActive ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-600'
                    : isActive ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  {line.speakerName.charAt(0)}
                </div>
                <div className={`flex-1 ${!isA ? 'items-end flex flex-col' : ''}`}>
                  <div className={`text-xs text-slate-400 mb-1 ${isA ? '' : 'text-right'}`}>{line.speakerName}</div>
                  <div className={`px-3.5 py-2.5 text-sm leading-relaxed rounded-2xl ${
                    isA
                      ? `bg-white border border-slate-200 text-slate-800 rounded-tl-sm ${isActive ? 'border-indigo-300 shadow-sm' : ''}`
                      : `bg-white border border-slate-200 text-slate-800 rounded-tr-sm inline-block text-left ${isActive ? 'border-emerald-300 shadow-sm' : ''}`
                  }`}>
                    {line.text}
                    {showCn && (
                      <div className="text-xs text-slate-400 mt-1.5 pt-1.5 border-t border-slate-100">{line.cn}</div>
                    )}
                  </div>
                  {isActive && (
                    <div className={`text-xs mt-1 animate-pulse ${isA ? 'text-indigo-400' : 'text-emerald-400 text-right'}`}>
                      ▶ 播放中
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Vocabulary */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">重点词汇</p>
          <div className="grid grid-cols-2 gap-2">
            {story.vocab.map(v => (
              <button
                key={v.word}
                onClick={() => ttsSpeak(v.word)}
                className="bg-white rounded-xl px-4 py-3 text-left border border-slate-100 shadow-sm active:scale-95 transition-transform"
              >
                <div className="font-semibold text-slate-800 text-sm">{v.word}</div>
                <div className="text-xs text-slate-400 mt-0.5">{v.meaning}</div>
                <div className="text-xs text-indigo-400 mt-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/></svg>
                  点击发音
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
