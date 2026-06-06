export default function LoadingSpinner({ message = 'Thinking...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="relative mb-8">
        <div className="text-7xl animate-brain-pulse">🧠</div>
        <span className="absolute -top-2 -right-4 text-2xl animate-twinkle">✨</span>
        <span className="absolute -bottom-1 -left-4 text-xl animate-twinkle" style={{ animationDelay: '0.5s' }}>💡</span>
        <span className="absolute top-1/2 -right-8 text-lg animate-twinkle" style={{ animationDelay: '1s' }}>⭐</span>
      </div>
      <p className="text-white text-base font-bold mb-1">{message}</p>
      <p className="text-white/60 text-sm">🧠 AI is crafting your learning experience...</p>
      <div className="flex gap-1 mt-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-400 to-cyan-400 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  )
}
