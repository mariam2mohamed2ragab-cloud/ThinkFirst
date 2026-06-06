export default function HeroIllustration() {
  return (
    <div className="relative w-64 h-64 mx-auto mb-8">
      {/* Orbiting elements */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute animate-spin-slow" style={{ animation: 'spin-slow 20s linear infinite' }}>
          <span className="absolute text-2xl" style={{ transform: 'translateX(90px)' }}>📚</span>
        </div>
        <div className="absolute" style={{ animation: 'spin-slow 15s linear infinite reverse' }}>
          <span className="absolute text-xl" style={{ transform: 'translateX(75px)' }}>✏️</span>
        </div>
        <div className="absolute" style={{ animation: 'spin-slow 18s linear infinite' }}>
          <span className="absolute text-2xl" style={{ transform: 'translateX(85px) rotate(120deg)' }}>💡</span>
        </div>
        <div className="absolute" style={{ animation: 'spin-slow 22s linear infinite reverse' }}>
          <span className="absolute text-xl" style={{ transform: 'translateX(80px) rotate(240deg)' }}>⭐</span>
        </div>
      </div>

      {/* Glowing brain SVG */}
      <div className="absolute inset-0 flex items-center justify-center animate-brain-pulse">
        <svg viewBox="0 0 200 200" className="w-48 h-48" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="50%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Brain shape */}
          <path
            d="M100 30 C60 30 40 55 40 85 C40 95 35 100 30 105 C25 115 30 130 45 135 C40 145 45 160 60 165 C65 175 80 180 100 180 C120 180 135 175 140 165 C155 160 160 145 155 135 C170 130 175 115 170 105 C165 100 160 95 160 85 C160 55 140 30 100 30 Z"
            fill="url(#brainGrad)"
            filter="url(#glow)"
            opacity="0.9"
          />

          {/* Brain folds */}
          <path d="M70 70 Q85 60 100 70 Q115 80 130 70" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" />
          <path d="M65 95 Q85 85 100 95 Q115 105 135 95" stroke="rgba(255,255,255,0.35)" strokeWidth="2" fill="none" />
          <path d="M70 120 Q90 110 100 120 Q110 130 130 120" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none" />
          <path d="M85 140 Q100 135 115 140" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" fill="none" />

          {/* Sparkle highlights */}
          <circle cx="75" cy="55" r="3" fill="white" opacity="0.8">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx="125" cy="60" r="2" fill="white" opacity="0.6">
            <animate attributeName="opacity" values="0.3;0.9;0.3" dur="2.5s" repeatCount="indefinite" />
          </circle>
        </svg>
      </div>

      {/* Floating sparkles around brain */}
      {['✨', '⭐', '💫', '✨'].map((sparkle, i) => (
        <span
          key={i}
          className="absolute text-lg animate-twinkle"
          style={{
            top: `${20 + i * 18}%`,
            left: `${10 + i * 22}%`,
            animationDelay: `${i * 0.6}s`,
          }}
        >
          {sparkle}
        </span>
      ))}
    </div>
  )
}
