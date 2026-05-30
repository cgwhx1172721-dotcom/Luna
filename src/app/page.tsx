import Link from 'next/link'

const MODULES = [
  {
    id: 'phonics',
    title: '元音发音课',
    subtitle: '掌握 A E I O U 基础发音',
    emoji: '🎤',
    iconBg: 'bg-rose-100',
    iconText: 'text-rose-600',
    href: '/phonics',
  },
  {
    id: 'analyze',
    title: '单词拆解',
    subtitle: '分析元音组合，读懂拼读规律',
    emoji: '🔬',
    iconBg: 'bg-sky-100',
    iconText: 'text-sky-600',
    href: '/analyze',
  },
  {
    id: 'story',
    title: '场景小故事',
    subtitle: '真实对话场景，边听边学',
    emoji: '📖',
    iconBg: 'bg-amber-100',
    iconText: 'text-amber-600',
    href: '/story',
  },
  {
    id: 'challenge',
    title: '每日词汇挑战',
    subtitle: '5 题打卡，坚持积累词汇量',
    emoji: '🏆',
    iconBg: 'bg-emerald-100',
    iconText: 'text-emerald-600',
    href: '/challenge',
  },
]

export default function HomePage() {
  return (
    <main className="max-w-md mx-auto min-h-screen">
      {/* Header */}
      <div className="px-5 pt-14 pb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Luna 英语</h1>
            <p className="text-slate-500 mt-1 text-sm">系统提升英语，从每天一点开始</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 mt-1">
            L
          </div>
        </div>
      </div>

      {/* Module list */}
      <div className="px-4 pb-12 space-y-3">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1 mb-5">学习模块</p>

        {MODULES.map(mod => (
          <Link key={mod.id} href={mod.href}>
            <div className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-slate-100 active:scale-[0.98] transition-transform">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${mod.iconBg} flex-shrink-0`}>
                <span className="text-2xl">{mod.emoji}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-900 text-[15px]">{mod.title}</div>
                <div className="text-sm text-slate-500 mt-0.5 leading-snug">{mod.subtitle}</div>
              </div>
              <svg className="w-5 h-5 text-slate-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        ))}
      </div>

      <div className="text-center pb-8">
        <p className="text-slate-300 text-xs">Luna · 让英语学习变得高效</p>
      </div>
    </main>
  )
}
