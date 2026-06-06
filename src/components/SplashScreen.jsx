import { useEffect, useState } from 'react'

const SPLASH_DURATION_MS = 3000
const FADE_DURATION_MS = 700

export default function SplashScreen({ onComplete }) {
  const [fading, setFading] = useState(false)

  useEffect(() => {
    const completeTimer = setTimeout(onComplete, SPLASH_DURATION_MS)
    const fadeTimer = setTimeout(() => setFading(true), SPLASH_DURATION_MS - FADE_DURATION_MS)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(completeTimer)
    }
  }, [onComplete])

  const sparkles = [
    { emoji: '✨', top: '18%', left: '20%', delay: '0s' },
    { emoji: '⭐', top: '25%', left: '75%', delay: '0.5s' },
    { emoji: '💫', top: '70%', left: '15%', delay: '1s' },
    { emoji: '✨', top: '65%', left: '80%', delay: '1.5s' },
    { emoji: '⭐', top: '40%', left: '8%', delay: '0.8s' },
    { emoji: '✨', top: '45%', left: '88%', delay: '1.2s' },
    { emoji: '💫', top: '80%', left: '50%', delay: '0.3s' },
    { emoji: '⭐', top: '12%', left: '55%', delay: '1.8s' },
  ]

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center splash-screen ${fading ? 'splash-fade-out' : ''}`}
    >
      {/* Ambient glow orbs */}
      <div className="absolute w-72 h-72 rounded-full bg-purple-500/30 blur-3xl top-1/4 -translate-y-1/2 animate-pulse" />
      <div className="absolute w-96 h-96 rounded-full bg-cyan-400/20 blur-3xl bottom-1/4 translate-y-1/2 animate-pulse" style={{ animationDelay: '1s' }} />

      {sparkles.map((s, i) => (
        <span
          key={i}
          className="absolute text-2xl animate-twinkle pointer-events-none"
          style={{ top: s.top, left: s.left, animationDelay: s.delay }}
        >
          {s.emoji}
        </span>
      ))}

      <div className="relative flex flex-col items-center px-6 text-center splash-content">
        {/* Brain logo */}
        <div className="mb-8 animate-brain-pulse">
          <svg viewBox="0 0 200 200" className="w-36 h-36 sm:w-44 sm:h-44" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="splashBrainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e879f9" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
              <filter id="splashGlow">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M100 30 C60 30 40 55 40 85 C40 95 35 100 30 105 C25 115 30 130 45 135 C40 145 45 160 60 165 C65 175 80 180 100 180 C120 180 135 175 140 165 C155 160 160 145 155 135 C170 130 175 115 170 105 C165 100 160 95 160 85 C160 55 140 30 100 30 Z"
              fill="url(#splashBrainGrad)"
              filter="url(#splashGlow)"
            />
            <path d="M70 70 Q85 60 100 70 Q115 80 130 70" stroke="rgba(255,255,255,0.5)" strokeWidth="2" fill="none" />
            <path d="M65 95 Q85 85 100 95 Q115 105 135 95" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" />
            <path d="M70 120 Q90 110 100 120 Q110 130 130 120" stroke="rgba(255,255,255,0.35)" strokeWidth="2" fill="none" />
            <circle cx="75" cy="55" r="3" fill="white" opacity="0.9">
              <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx="125" cy="60" r="2.5" fill="white" opacity="0.7">
              <animate attributeName="opacity" values="0.3;0.9;0.3" dur="2.5s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>

        <h1 className="text-5xl sm:text-6xl font-extrabold hero-heading mb-4 tracking-tight">
          ThinkFirst
        </h1>

        <p className="text-lg sm:text-xl text-white/90 font-medium mb-6 max-w-sm leading-relaxed">
          Train Your Brain Before AI Answers
        </p>

        <div className="w-16 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent mb-5" />

        <p className="text-sm sm:text-base text-white/60 font-light tracking-wide italic">
          Created by
        </p>
        <p className="text-base sm:text-lg text-pink-200 font-medium mt-1 tracking-wide">
          Mariam Mohamed Ragab Wahba
        </p>
      </div>
    </div>
  )
}
