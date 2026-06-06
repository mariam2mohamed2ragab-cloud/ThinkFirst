function ScoreRing({ score, color, label }) {
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="6"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="score-ring"
            style={{ strokeDashoffset: offset }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-white">{score}</span>
        </div>
      </div>
      <p className="text-sm text-slate-300 mt-3 text-center font-medium">{label}</p>
    </div>
  )
}

export default function AnalyticsDashboard({ analytics, onRestart }) {
  const scores = [
    { key: 'criticalThinking', label: 'Critical Thinking', color: '#8b5cf6' },
    { key: 'reasoningDepth', label: 'Reasoning Depth', color: '#6366f1' },
    { key: 'aiDependency', label: 'AI Dependency Index', color: '#f59e0b' },
    { key: 'inferenceSkill', label: 'Inference Skill', color: '#10b981' },
  ]

  return (
    <div className="animate-fade-in space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold gradient-text mb-2">Session Analytics</h2>
        <p className="text-slate-400 text-sm">{analytics.summary}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {scores.map(({ key, label, color }) => (
          <div key={key} className="glass rounded-2xl p-6 flex flex-col items-center">
            <ScoreRing score={analytics[key]} color={color} label={label} />
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-purple-300 mb-3">Score Guide</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-xs text-slate-400">
          <p><span className="text-purple-400 font-medium">Critical Thinking:</span> Questioning assumptions & analyzing logically</p>
          <p><span className="text-indigo-400 font-medium">Reasoning Depth:</span> Nuance and depth across your answers</p>
          <p><span className="text-amber-400 font-medium">AI Dependency:</span> Lower is better — shows independent thinking</p>
          <p><span className="text-emerald-400 font-medium">Inference Skill:</span> Drawing connections beyond what's stated</p>
        </div>
      </div>

      <div className="text-center">
        <button
          onClick={onRestart}
          className="btn-primary px-8 py-3 rounded-xl text-white font-medium text-sm"
        >
          Start New Session
        </button>
      </div>
    </div>
  )
}
