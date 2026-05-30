'use client'

import { useState, useRef, useCallback } from 'react'

const COLOR_MAP = {
  rose:    { strip: 'bg-rose-500',    icon: 'bg-rose-100 text-rose-600',    ring: 'ring-rose-300',    chip: 'bg-rose-50 text-rose-700 border-rose-200'    },
  amber:   { strip: 'bg-amber-500',   icon: 'bg-amber-100 text-amber-600',   ring: 'ring-amber-300',   chip: 'bg-amber-50 text-amber-700 border-amber-200'   },
  emerald: { strip: 'bg-emerald-500', icon: 'bg-emerald-100 text-emerald-600', ring: 'ring-emerald-300', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  sky:     { strip: 'bg-sky-500',     icon: 'bg-sky-100 text-sky-600',       ring: 'ring-sky-300',     chip: 'bg-sky-50 text-sky-700 border-sky-200'     },
  violet:  { strip: 'bg-violet-500',  icon: 'bg-violet-100 text-violet-600', ring: 'ring-violet-300',  chip: 'bg-violet-50 text-violet-700 border-violet-200'  },
} as const

export type VowelColor = keyof typeof COLOR_MAP

export interface VowelData {
  id: string
  letter: string
  ipa: string
  color: VowelColor
  tip: string
  context: string
  words: string[]
}

interface Props {
  vowel: VowelData
  initialLearned: boolean
  onLearnedChange: (id: string, learned: boolean) => void
}

async function ttsSpeak(text: string): Promise<void> {
  try {
    const res = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
    if (!res.ok) throw new Error()
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    return new Promise<void>((resolve) => {
      const audio = new Audio(url)
      audio.onended = () => { URL.revokeObjectURL(url); resolve() }
      audio.onerror = () => { URL.revokeObjectURL(url); resolve() }
      audio.play().catch(() => { URL.revokeObjectURL(url); resolve() })
    })
  } catch {
    return new Promise<void>((resolve) => {
      if (!('speechSynthesis' in window)) { resolve(); return }
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'en-US'; u.rate = 0.85
      u.onend = () => resolve(); u.onerror = () => resolve()
      window.speechSynthesis.speak(u)
    })
  }
}

export function VowelCard({ vowel, initialLearned, onLearnedChange }: Props) {
  const c = COLOR_MAP[vowel.color]

  const [isExpanded, setIsExpanded] = useState(false)
  const [isLearned, setIsLearned] = useState(initialLearned)
  const [isRecording, setIsRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [recordError, setRecordError] = useState<string | null>(null)
  const [speakingWord, setSpeakingWord] = useState<string | null>(null)

  const isSpeakingRef = useRef(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const prevAudioUrlRef = useRef<string | null>(null)

  const speak = useCallback(async (text: string) => {
    if (isSpeakingRef.current) return
    isSpeakingRef.current = true
    setSpeakingWord(text)
    await ttsSpeak(text)
    isSpeakingRef.current = false
    setSpeakingWord(null)
  }, [])

  const startRecording = async () => {
    setRecordError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      mediaRecorderRef.current = recorder
      chunksRef.current = []
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType })
        if (prevAudioUrlRef.current) URL.revokeObjectURL(prevAudioUrlRef.current)
        const url = URL.createObjectURL(blob)
        prevAudioUrlRef.current = url
        setAudioUrl(url)
        stream.getTracks().forEach(t => t.stop())
      }
      recorder.start(100)
      setIsRecording(true)
    } catch (err: unknown) {
      const e = err as Error
      setRecordError(e.name === 'NotAllowedError' ? '请允许麦克风权限' : e.name === 'NotFoundError' ? '未找到麦克风' : '录音启动失败')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const toggleLearned = () => {
    const next = !isLearned
    setIsLearned(next)
    onLearnedChange(vowel.id, next)
  }

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm mb-3 flex">
      {/* Left accent strip */}
      <div className={`w-1 flex-shrink-0 ${c.strip}`} />

      <div className="flex-1 min-w-0">
        {/* Accordion header */}
        <button
          className="w-full px-4 py-4 flex items-center gap-4 text-left"
          onClick={() => setIsExpanded(v => !v)}
          aria-expanded={isExpanded}
        >
          <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 ${c.icon}`}>
            <span className="text-xl font-bold leading-none">{vowel.letter[0]}</span>
            <span className="text-xs font-mono mt-0.5 opacity-75">{vowel.ipa}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-900 text-[15px]">{vowel.letter} 的发音</div>
            <div className="text-sm text-slate-400 mt-0.5 truncate">{vowel.words.slice(0, 3).join('  ·  ')}</div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {isLearned && <span className="text-xs bg-emerald-100 text-emerald-600 font-medium px-2 py-0.5 rounded-full">已学会</span>}
            <svg
              className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </button>

        {/* Expanded content */}
        {isExpanded && (
          <div className="px-4 pb-4 space-y-4 border-t border-slate-50">
            {/* Tip */}
            <div className="pt-3">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">发音要领</p>
              <p className="text-slate-600 text-sm leading-relaxed">{vowel.tip}</p>
            </div>

            {/* Context */}
            <div className="bg-slate-50 rounded-xl px-4 py-3">
              <p className="text-slate-500 text-sm">{vowel.context}</p>
            </div>

            {/* Demo */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">示范发音</p>
              <button
                onClick={() => speak(vowel.words[0])}
                disabled={speakingWord === vowel.words[0]}
                className="inline-flex items-center gap-2 border border-slate-200 bg-white rounded-lg px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm active:scale-95 transition-transform disabled:opacity-50"
              >
                <svg className={`w-4 h-4 text-indigo-500 ${speakingWord === vowel.words[0] ? 'animate-pulse' : ''}`} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd"/>
                </svg>
                {speakingWord === vowel.words[0] ? '播放中…' : `朗读 "${vowel.words[0]}"`}
              </button>
            </div>

            {/* Words */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">例词（点击朗读）</p>
              <div className="flex flex-wrap gap-2">
                {vowel.words.map(word => (
                  <button
                    key={word}
                    onClick={() => speak(word)}
                    className={`border rounded-lg px-3 py-1.5 text-sm font-medium active:scale-95 transition-transform ${c.chip} ${speakingWord === word ? `ring-2 ${c.ring}` : ''}`}
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>

            {/* Recording */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">跟读练习</p>
              <div className="flex flex-wrap gap-2 items-center">
                {!isRecording ? (
                  <button onClick={startRecording} className="inline-flex items-center gap-2 border border-slate-200 bg-white rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm active:scale-95 transition-transform">
                    <svg className="w-4 h-4 text-rose-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd"/></svg>
                    开始录音
                  </button>
                ) : (
                  <button onClick={stopRecording} className="inline-flex items-center gap-2 bg-rose-500 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-sm active:scale-95 transition-transform animate-pulse">
                    <span className="w-3 h-3 rounded-sm bg-white inline-block" />
                    停止录音
                  </button>
                )}
                {audioUrl && !isRecording && (
                  <button onClick={() => new Audio(audioUrl).play()} className="inline-flex items-center gap-2 border border-slate-200 bg-white rounded-lg px-4 py-2.5 text-sm font-medium text-emerald-600 shadow-sm active:scale-95 transition-transform">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/></svg>
                    回放
                  </button>
                )}
              </div>
              {recordError && <p className="text-rose-500 text-xs mt-2">{recordError}</p>}
              {audioUrl && !isRecording && (
                <p className="text-slate-400 text-xs mt-2">对比示范发音，检查自己的发音是否准确</p>
              )}
            </div>

            {/* Learned toggle */}
            <button
              onClick={toggleLearned}
              className={`w-full py-3 rounded-xl font-medium text-sm transition-all active:scale-[0.98] ${
                isLearned
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-50 text-slate-500 border border-dashed border-slate-300'
              }`}
            >
              {isLearned ? '✓ 已掌握（点击取消）' : '标记为已掌握'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
