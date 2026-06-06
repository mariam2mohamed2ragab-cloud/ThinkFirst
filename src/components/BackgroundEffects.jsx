const STARS = [
  { id: 0, top: '8%', left: '12%', delay: '0s', size: 'text-sm' },
  { id: 1, top: '22%', left: '78%', delay: '0.8s', size: 'text-xs' },
  { id: 2, top: '45%', left: '5%', delay: '1.2s', size: 'text-sm' },
  { id: 3, top: '65%', left: '92%', delay: '0.3s', size: 'text-xs' },
  { id: 4, top: '85%', left: '25%', delay: '1.8s', size: 'text-sm' },
  { id: 5, top: '15%', left: '55%', delay: '2.1s', size: 'text-xs' },
  { id: 6, top: '55%', left: '70%', delay: '0.6s', size: 'text-sm' },
  { id: 7, top: '35%', left: '35%', delay: '1.5s', size: 'text-xs' },
  { id: 8, top: '72%', left: '48%', delay: '2.4s', size: 'text-sm' },
  { id: 9, top: '92%', left: '68%', delay: '0.9s', size: 'text-xs' },
  { id: 10, top: '5%', left: '88%', delay: '1.1s', size: 'text-sm' },
  { id: 11, top: '48%', left: '18%', delay: '2.7s', size: 'text-xs' },
  { id: 12, top: '28%', left: '42%', delay: '0.4s', size: 'text-sm' },
  { id: 13, top: '58%', left: '58%', delay: '1.9s', size: 'text-xs' },
  { id: 14, top: '78%', left: '8%', delay: '2.2s', size: 'text-sm' },
]

export default function BackgroundEffects() {
  const shapes = [
    { type: 'circle', color: 'bg-pink-400/30', size: 'w-24 h-24', top: '10%', left: '5%', delay: '0s' },
    { type: 'circle', color: 'bg-cyan-400/25', size: 'w-16 h-16', top: '70%', left: '8%', delay: '1s' },
    { type: 'triangle', color: 'border-yellow-400/30', size: 'w-0 h-0', top: '20%', left: '85%', delay: '0.5s' },
    { type: 'circle', color: 'bg-purple-400/25', size: 'w-32 h-32', top: '80%', left: '90%', delay: '2s' },
    { type: 'circle', color: 'bg-indigo-400/20', size: 'w-20 h-20', top: '45%', left: '92%', delay: '1.5s' },
  ]

  const stars = STARS

  const floaters = [
    { emoji: '✏️', top: '15%', left: '12%', delay: '0s', duration: '5s' },
    { emoji: '📚', top: '25%', left: '88%', delay: '1s', duration: '6s' },
    { emoji: '✏️', top: '60%', left: '6%', delay: '2s', duration: '7s' },
    { emoji: '📚', top: '75%', left: '82%', delay: '0.5s', duration: '5.5s' },
    { emoji: '💡', top: '40%', left: '3%', delay: '1.5s', duration: '6.5s' },
    { emoji: '⭐', top: '85%', left: '15%', delay: '3s', duration: '4s' },
    { emoji: '✨', top: '8%', left: '75%', delay: '2.5s', duration: '5s' },
    { emoji: '📝', top: '50%', left: '95%', delay: '1s', duration: '6s' },
  ]

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {shapes.map((s, i) => (
        s.type === 'circle' ? (
          <div
            key={i}
            className={`absolute ${s.size} ${s.color} rounded-full blur-sm animate-float-slow`}
            style={{ top: s.top, left: s.left, animationDelay: s.delay }}
          />
        ) : (
          <div
            key={i}
            className="absolute animate-float-slow"
            style={{ top: s.top, left: s.left, animationDelay: s.delay }}
          >
            <div
              className="w-0 h-0"
              style={{
                borderLeft: '20px solid transparent',
                borderRight: '20px solid transparent',
                borderBottom: '35px solid rgba(250, 204, 21, 0.25)',
              }}
            />
          </div>
        )
      ))}

      {stars.map((s) => (
        <span
          key={s.id}
          className={`absolute animate-twinkle ${s.size}`}
          style={{ top: s.top, left: s.left, animationDelay: s.delay }}
        >
          ✨
        </span>
      ))}

      {floaters.map((f, i) => (
        <span
          key={i}
          className="absolute text-2xl animate-float opacity-60"
          style={{
            top: f.top,
            left: f.left,
            animationDelay: f.delay,
            animationDuration: f.duration,
          }}
        >
          {f.emoji}
        </span>
      ))}
    </div>
  )
}
