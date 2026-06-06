import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { getUiStrings } from '../utils/language'
import Confetti from './Confetti'

const GRADIENTS = {
  green: ['#22c55e', '#34d399'],
  blue: ['#3b82f6', '#22d3ee'],
  purple: ['#a855f7', '#ec4899'],
  orange: ['#f97316', '#fbbf24'],
}

function ScoreRing({ score, gradientId, colors, label, delay = 0, glowClass }) {
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const [displayScore, setDisplayScore] = useState(0)

  useEffect(() => {
    const timeout = setTimeout(() => setDisplayScore(score), delay + 150)
    return () => clearTimeout(timeout)
  }, [score, delay])

  const offset = circumference - (displayScore / 100) * circumference

  return (
    <div className="flex flex-col items-center">
      <div className={`relative w-32 h-32 ${glowClass}`}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors[0]} />
              <stop offset="100%" stopColor={colors[1]} />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" />
          <circle
            cx="50" cy="50" r={radius} fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="7" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-white">{Math.round(displayScore)}</span>
        </div>
      </div>
      <p className="text-sm text-white/80 mt-3 text-center font-semibold">{label}</p>
    </div>
  )
}

function ComparisonSection({ emoji, title, items, cardClass, emptyText }) {
  return (
    <div className={`card-vibrant p-5 ${cardClass}`}>
      <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
        <span className="text-lg">{emoji}</span> {title}
      </h4>
      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="text-sm text-white/85 flex gap-2">
              <span className="shrink-0">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-white/50 italic">{emptyText}</p>
      )}
    </div>
  )
}

export default function FinalResults({
  originalQuestion,
  selfDiscoveryAnswer,
  completeAnswer,
  comparison,
  analytics,
  language,
  onRestart,
}) {
  const t = getUiStrings(language)
  const [showConfetti, setShowConfetti] = useState(true)

  const avgScore = (
    analytics.criticalThinking + analytics.reasoningDepth + analytics.inferenceSkill
  ) / 3
  const isHighScore = avgScore >= 70

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  const scores = [
    { key: 'criticalThinking', label: t.criticalThinking, id: 'grad-green', colors: GRADIENTS.green, delay: 0, glow: 'score-glow-green', card: 'card-emerald' },
    { key: 'reasoningDepth', label: t.reasoningDepth, id: 'grad-blue', colors: GRADIENTS.blue, delay: 150, glow: 'score-glow-blue', card: 'card-cyan' },
    { key: 'inferenceSkill', label: t.inferenceSkill, id: 'grad-purple', colors: GRADIENTS.purple, delay: 300, glow: 'score-glow-purple', card: 'card-purple' },
    { key: 'aiDependency', label: t.aiDependency, id: 'grad-orange', colors: GRADIENTS.orange, delay: 450, glow: 'score-glow-orange', card: 'card-amber' },
  ]

  return (
    <>
      <Confetti active={showConfetti} />
      <div className="animate-fade-in space-y-8 w-full">
        <div className="text-center">
          {isHighScore && (
            <div className="text-6xl animate-trophy mb-3">🏆</div>
          )}
          <h2 className="text-3xl font-bold hero-heading mb-2">
            {isHighScore ? '🎉 ' : ''}{t.resultsTitle}{isHighScore ? ' 🎉' : ''}
          </h2>
          <p className="text-white/70 text-sm">{originalQuestion}</p>
          {isHighScore && (
            <p className="text-cyan-300 text-sm font-semibold mt-2 animate-pulse">
              ⭐ Outstanding critical thinking! ⭐
            </p>
          )}
        </div>

        <section className="card-vibrant card-indigo p-6">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <span className="text-xl">📚</span> {t.completeAnswer}
          </h3>
          <div className="space-y-4">
            {completeAnswer.split('\n\n').map((para, i) => (
              <p key={i} className="text-white/90 leading-relaxed text-sm">{para}</p>
            ))}
          </div>
        </section>

        <section className="card-vibrant card-pink p-6">
          <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <span className="text-xl">✏️</span> {t.yourAnswerSection}
          </h3>
          <p className="text-white/85 text-sm leading-relaxed">{selfDiscoveryAnswer}</p>
        </section>

        <section>
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">🎯</span> {t.comparisonAnalysis}
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <ComparisonSection emoji="✅" title={t.gotRight} items={comparison.gotRight} cardClass="card-emerald" emptyText={t.gotRightEmpty} />
            <ComparisonSection emoji="🔶" title={t.missed} items={comparison.missed} cardClass="card-amber" emptyText={t.missedEmpty} />
            <ComparisonSection emoji="❌" title={t.misconceptions} items={comparison.misconceptions} cardClass="card-pink" emptyText={t.misconceptionsEmpty} />
            <ComparisonSection emoji="💡" title={t.thinkingStrengths} items={comparison.thinkingStrengths} cardClass="card-purple" emptyText={t.strengthsEmpty} />
          </div>
        </section>

        <section className="pt-4 border-t border-white/20">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold hero-heading mb-2 flex items-center justify-center gap-2">
              <span>📊</span> {t.sessionAnalytics}
            </h3>
            <p className="text-white/70 text-sm">{analytics.summary}</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {scores.map(({ key, label, id, colors, delay, glow, card }) => (
              <div key={key} className={`card-vibrant ${card} p-5 flex flex-col items-center`}>
                <ScoreRing
                  score={analytics[key]}
                  gradientId={id}
                  colors={colors}
                  label={label}
                  delay={delay}
                  glowClass={glow}
                />
              </div>
            ))}
          </div>

          <div className="card-vibrant card-cyan p-6 mt-6">
            <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <span>💡</span> {t.scoreGuide}
            </h4>
            <div className="grid sm:grid-cols-2 gap-3 text-xs text-white/70">
              <p>🟢 <span className="text-emerald-300 font-semibold">{t.criticalThinking}:</span> {t.scoreGuideCritical}</p>
              <p>🔵 <span className="text-cyan-300 font-semibold">{t.reasoningDepth}:</span> {t.scoreGuideDepth}</p>
              <p>🟣 <span className="text-purple-300 font-semibold">{t.inferenceSkill}:</span> {t.scoreGuideInference}</p>
              <p>🟠 <span className="text-orange-300 font-semibold">{t.aiDependency}:</span> {t.scoreGuideAi}</p>
            </div>
          </div>
        </section>

        <div className="text-center pt-2">
          <button
            onClick={onRestart}
            className="btn-primary px-10 py-4 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2"
          >
            <RotateCcw size={18} />
            🚀 {t.startNewSession}
          </button>
        </div>
      </div>
    </>
  )
}
