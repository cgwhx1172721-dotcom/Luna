import Link from 'next/link'
import { STORIES, StoryColor } from '@/lib/stories'

const ACCENT: Record<StoryColor, string> = {
  amber:  'bg-amber-500',
  green:  'bg-emerald-500',
  sky:    'bg-sky-500',
  purple: 'bg-violet-500',
}

const LINE_COUNT: Record<string, string> = {}

export default function StoryListPage() {
  return (
    <main className="max-w-md mx-auto min-h-screen">
      {/* Header */}
      <div className="px-5 pt-12 pb-6 flex items-center gap-4">
        <Link href="/" className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 active:scale-95 transition-transform">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">场景小故事</h1>
          <p className="text-sm text-slate-500 mt-0.5">边听边读，记住场景对话</p>
        </div>
      </div>

      <div className="px-4 pb-10 space-y-3">
        {STORIES.map(story => (
          <Link key={story.id} href={`/story/${story.id}`}>
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 flex active:scale-[0.98] transition-transform">
              {/* Left accent */}
              <div className={`w-1 flex-shrink-0 ${ACCENT[story.color]}`} />
              {/* Content */}
              <div className="flex-1 px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-semibold text-slate-900 text-[15px] leading-snug">{story.titleCn}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-md font-medium flex-shrink-0 mt-0.5 ${
                    story.level === 'easy'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}>
                    {story.level === 'easy' ? '入门' : '进阶'}
                  </span>
                </div>
                <div className="text-sm text-slate-400 italic mt-0.5">{story.title}</div>
                <div className="text-xs text-slate-400 mt-2">{story.lines.length} 句对话</div>
              </div>
              <div className="flex items-center pr-4">
                <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}
