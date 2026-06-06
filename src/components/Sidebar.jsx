const STEPS = [
  { id: 'ask', label: 'Ask Question', emoji: '💬' },
  { id: 'socratic', label: 'Socratic Rounds', emoji: '✨' },
  { id: 'discover', label: 'Self-Discovery', emoji: '🧠' },
  { id: 'results', label: 'Results', emoji: '🏆' },
]

function getXpProgress(currentPhase, currentRound, isFinalizing) {
  if (currentPhase === 'question' || currentPhase === 'language-select') return 5
  if (currentPhase === 'loading' && !isFinalizing) return 10 + currentRound * 15
  if (currentPhase === 'socratic') return 15 + currentRound * 20
  if (currentPhase === 'self-discovery') return 80
  if (currentPhase === 'loading' && isFinalizing) return 90
  if (currentPhase === 'results') return 100
  return 10
}

export default function Sidebar({ currentPhase, currentRound, isFinalizing = false }) {
  const xp = getXpProgress(currentPhase, currentRound, isFinalizing)

  const getStepStatus = (stepId) => {
    if (stepId === 'ask') {
      if (currentPhase === 'question') return 'active'
      if (currentPhase === 'language-select') return 'active'
      return 'done'
    }
    if (stepId === 'socratic') {
      if (currentPhase === 'question' || currentPhase === 'language-select') return 'upcoming'
      if (['socratic', 'self-discovery', 'results'].includes(currentPhase) || currentPhase.startsWith('loading')) {
        if (currentPhase === 'socratic' || (currentPhase === 'loading' && !isFinalizing)) return 'active'
        return 'done'
      }
      return 'upcoming'
    }
    if (stepId === 'discover') {
      if (currentPhase === 'self-discovery') return 'active'
      if (currentPhase === 'results' || isFinalizing) return 'done'
      return 'upcoming'
    }
    if (stepId === 'results') {
      if (currentPhase === 'results') return 'active'
      if (isFinalizing) return 'active'
      return 'upcoming'
    }
    return 'upcoming'
  }

  return (
    <aside className="hidden lg:flex flex-col w-72 min-h-screen sidebar-gradient p-6 relative z-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-3xl">🧠</span>
          <h1 className="text-2xl font-bold hero-heading">ThinkFirst</h1>
        </div>
        <p className="text-xs text-white/60 ml-10">Learn by thinking ✨</p>
      </div>

      {/* XP Bar */}
      <div className="mb-8 glass rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-white/80">🎯 Learning XP</span>
          <span className="text-xs font-bold text-cyan-300">{xp}%</span>
        </div>
        <div className="xp-bar-track">
          <div className="xp-bar-fill" style={{ width: `${xp}%` }} />
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {STEPS.map((step) => {
          const status = getStepStatus(step.id)
          return (
            <div
              key={step.id}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 ${
                status === 'active'
                  ? 'glass-strong border border-white/30 shadow-lg shadow-purple-500/20'
                  : status === 'done'
                    ? 'bg-white/10 border border-emerald-400/30'
                    : 'opacity-50'
              }`}
            >
              <span className="text-xl">{step.emoji}</span>
              <span className={`text-sm font-semibold ${status === 'active' ? 'text-white' : status === 'done' ? 'text-emerald-300' : 'text-white/50'}`}>
                {step.label}
              </span>
              {status === 'active' && (
                <div className="ml-auto active-glow-dot" />
              )}
              {status === 'done' && (
                <span className="ml-auto text-emerald-400 text-sm">✓</span>
              )}
              {step.id === 'socratic' && status === 'active' && currentRound > 0 && (
                <span className="ml-auto text-xs font-bold text-cyan-300 bg-white/10 px-2 py-0.5 rounded-full">
                  {currentRound}/3
                </span>
              )}
            </div>
          )
        })}
      </nav>

      <div className="mt-auto pt-6 border-t border-white/20">
        <p className="text-xs text-white/50">🇪🇬 Created by</p>
        <p className="text-sm font-semibold text-pink-300 mt-0.5">Mariam Mohamed Ragab Wahba</p>
        <p className="text-xs text-white/40 mt-1">STEM Student from Ayat • Giza • Egypt</p>
      </div>
    </aside>
  )
}
