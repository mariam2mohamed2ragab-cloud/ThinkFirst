export default function Footer() {
  return (
    <footer className="text-center py-4 text-xs text-white/50 border-t border-white/10 relative z-10">
      <span className="text-white/70">🧠 ThinkFirst</span> &copy; {new Date().getFullYear()} &mdash;
      Created by <span className="text-pink-300 font-semibold">Mariam Mohamed Ragab Wahba</span> 🇪🇬
      <span className="mx-2">•</span>
      <span className="text-cyan-300">STEM Competition Ready 🏆</span>
    </footer>
  )
}
