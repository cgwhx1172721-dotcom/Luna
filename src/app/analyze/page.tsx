'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { tokenize, PhonicsToken } from '@/lib/phonics'

const EXAMPLES = ['beautiful', 'rainbow', 'dream', 'night', 'school', 'flower', 'light', 'cloud', 'train', 'beach']

function webSpeechSpeak(text: string, rate = 0.82): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) { resolve(); return }
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = rate
    u.pitch = 1.05
    const voices = window.speechSynthesis.getVoices()
    const enVoice = voices.find(v => v.lang.startsWith('en'))
    if (enVoice) u.voice = enVoice
    u.onend = () => resolve()
    u.onerror = () => resolve()
    window.speechSynthesis.speak(u)
  })
}

async function speakText(text: string, rate = 0.82): Promise<void> {
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (!res.ok) return webSpeechSpeak(text, rate)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    return new Promise<void>((resolve) => {
      const audio = new Audio(url)
      audio.playbackRate = rate
      audio.onended = () => { URL.revokeObjectURL(url); resolve() }
      audio.onerror = () => { URL.revokeObjectURL(url); webSpeechSpeak(text, rate).then(resolve) }
      audio.play().catch(() => { URL.revokeObjectURL(url); webSpeechSpeak(text, rate).then(resolve) })
    })
  } catch {
    return webSpeechSpeak(text, rate)
  }
}

export default function AnalyzePage() {
  const [input, setInput] = useState('')
  const [word, setWord] = useState('')
  const [tokens, setTokens] = useState<PhonicsToken[]>([])
  const [playing, setPlaying] = useState<string | null>(null) // tokenIdx string, 'full', or 'seq'
  const lockRef = useRef(false)

  const analyze = (w = input.trim()) => {
    if (!w) return
    setWord(w)
    setTokens(tokenize(w))
    setPlaying(null)
  }

  const playToken = async (idx: number) => {
    if (lockRef.current) return
    lockRef.current = true
    setPlaying(`t${idx}`)
    await speakText(tokens[idx].text)
    lockRef.current = false
    setPlaying(null)
  }

  const playFull = async () => {
    if (lockRef.current) return
    lockRef.current = true
    setPlaying('full')
    await speakText(word)
    lockRef.current = false
    setPlaying(null)
  }

  const playSequence = async () => {
    if (lockRef.current) return
    lockRef.current = true
    setPlaying('seq')
    try {
      for (let i = 0; i < tokens.length; i++) {
        setPlaying(`t${i}`)
        await speakText(tokens[i].text)
        await new Promise(r => setTimeout(r, 350))
      }
      setPlaying('full')
      await new Promise(r => setTimeout(r, 300))
      await speakText(word)
    } catch {}
    lockRef.current = false
    setPlaying(null)
  }

  const vowelTokens = tokens
    .map((t, i) => ({ ...t, idx: i }))
    .filter(t => t.type === 'vowel')

  const isLocked = playing !== null

  return (
    <main className="max-w-md mx-auto min-h-screen">
      {/* Header */}
      <div className="px-5 pt-12 pb-5 flex items-center gap-4">
        <Link
          href="/"
          className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 active:scale-95 transition-transform"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">单词拆解</h1>
          <p className="text-sm text-slate-500 mt-0.5">分析元音组合，掌握拼读规律</p>
        </div>
      </div>

      <div className="px-4 pb-10">
        {/* Input */}
        <div className="flex gap-2 mb-5">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && analyze()}
            placeholder="输入一个英文单词…"
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-base font-medium focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white shadow-sm"
          />
          <button
            onClick={() => analyze()}
            className="bg-indigo-600 text-white rounded-xl px-5 font-semibold active:scale-95 transition-transform shadow-sm"
          >
            分析
          </button>
        </div>

        {/* Example words */}
        {!word && (
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">试试这些单词</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map(w => (
                <button
                  key={w}
                  onClick={() => { setInput(w); analyze(w) }}
                  className="bg-white rounded-lg px-3 py-1.5 text-sm text-slate-600 border border-slate-200 shadow-sm active:scale-95 transition-transform"
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Result */}
        {tokens.length > 0 && (
          <div className="space-y-4">
            {/* Word structure */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">单词结构</p>
              <div className="flex flex-wrap items-center gap-1 mb-3">
                {tokens.map((tok, i) => (
                  <span
                    key={i}
                    onClick={() => tok.type === 'vowel' && playToken(i)}
                    className={[
                      'text-4xl font-black px-1 py-0.5 rounded-lg transition-all',
                      tok.type === 'vowel' ? `${tok.color} cursor-pointer active:scale-110` : 'text-slate-300',
                      playing === `t${i}` ? 'scale-125 shadow-md' : '',
                    ].join(' ')}
                  >
                    {tok.text}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400">彩色部分 = 元音组合，点击可单独朗读</p>
            </div>

            {/* Vowel chips */}
            {vowelTokens.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  元音组合（共 {vowelTokens.length} 个）
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {vowelTokens.map(tok => (
                    <button
                      key={tok.idx}
                      onClick={() => playToken(tok.idx)}
                      disabled={isLocked && playing !== `t${tok.idx}`}
                      className={[
                        'rounded-xl border-2 px-5 py-3.5 font-bold text-2xl text-center transition-all active:scale-95',
                        tok.color,
                        playing === `t${tok.idx}` ? 'scale-110 shadow-md ring-2 ring-indigo-300' : '',
                        'disabled:opacity-40',
                      ].join(' ')}
                    >
                      <div>{tok.text}</div>
                      <div className="text-xs font-normal mt-0.5 opacity-60">
                        {playing === `t${tok.idx}` ? '播放中' : '点击'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="space-y-2 pt-1">
              <button
                onClick={playFull}
                disabled={isLocked}
                className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-semibold active:scale-95 transition-transform disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd"/></svg>
                {playing === 'full' ? '播放中…' : `朗读 "${word}"`}
              </button>

              <button
                onClick={playSequence}
                disabled={isLocked}
                className="w-full py-3.5 bg-white border border-indigo-200 text-indigo-600 rounded-xl font-semibold active:scale-95 transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/></svg>
                {playing === 'seq' || (playing?.startsWith('t') && lockRef.current) ? '逐段播放中…' : '逐段朗读 → 合并整词'}
              </button>
            </div>

            <button
              onClick={() => { setWord(''); setTokens([]); setInput('') }}
              className="text-sm text-slate-400 w-full text-center pt-1"
            >
              换一个单词
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
