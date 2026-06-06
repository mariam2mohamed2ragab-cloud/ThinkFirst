import { useState, useCallback } from 'react'
import { Send } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Footer from './components/Footer'
import LoadingSpinner from './components/LoadingSpinner'
import FinalResults from './components/FinalResults'
import BackgroundEffects from './components/BackgroundEffects'
import HeroIllustration from './components/HeroIllustration'
import SplashScreen from './components/SplashScreen'
import {
  generateSocraticQuestion,
  generateFinalResults,
  generateAnalytics,
} from './services/groq'
import { isArabicQuestion, LANG, getUiStrings } from './utils/language'

const TOTAL_ROUNDS = 3
const CREATOR_NAME = 'Mariam Mohamed Ragab Wahba'

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [appVisible, setAppVisible] = useState(false)
  const [phase, setPhase] = useState('question')
  const [language, setLanguage] = useState(LANG.EN)
  const [originalQuestion, setOriginalQuestion] = useState('')
  const [inputValue, setInputValue] = useState('')
  const [currentRound, setCurrentRound] = useState(0)
  const [currentSocraticQuestion, setCurrentSocraticQuestion] = useState('')
  const [exchanges, setExchanges] = useState([])
  const [selfDiscoveryAnswer, setSelfDiscoveryAnswer] = useState('')
  const [finalResults, setFinalResults] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [error, setError] = useState('')
  const [loadingMessage, setLoadingMessage] = useState('')

  const t = getUiStrings(language)
  const isRtl = language === LANG.AR

  const handleSplashComplete = useCallback(() => {
    setAppVisible(true)
    setTimeout(() => setShowSplash(false), 700)
  }, [])

  const resetSession = () => {
    setPhase('question')
    setLanguage(LANG.EN)
    setOriginalQuestion('')
    setInputValue('')
    setCurrentRound(0)
    setCurrentSocraticQuestion('')
    setExchanges([])
    setSelfDiscoveryAnswer('')
    setFinalResults(null)
    setAnalytics(null)
    setError('')
    setLoadingMessage('')
  }

  const startSocraticSession = async (question, lang) => {
    setError('')
    setLanguage(lang)
    setPhase('loading')
    setLoadingMessage(getUiStrings(lang).loadingFirstQuestion)
    setCurrentRound(1)

    try {
      const questionText = await generateSocraticQuestion(question, 1, [], lang)
      setCurrentSocraticQuestion(questionText)
      setPhase('socratic')
    } catch (err) {
      setError(err.message)
      setPhase(isArabicQuestion(question) ? 'language-select' : 'question')
    }
  }

  const handleSubmitQuestion = (e) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const question = inputValue.trim()
    setOriginalQuestion(question)
    setInputValue('')

    if (isArabicQuestion(question)) {
      setPhase('language-select')
    } else {
      startSocraticSession(question, LANG.EN)
    }
  }

  const handleLanguageSelect = (lang) => {
    startSocraticSession(originalQuestion, lang)
  }

  const handleSubmitAnswer = async (e) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    setError('')
    const answer = inputValue.trim()
    setInputValue('')

    const newExchange = { question: currentSocraticQuestion, answer }
    const updatedExchanges = [...exchanges, newExchange]
    setExchanges(updatedExchanges)

    if (currentRound < TOTAL_ROUNDS) {
      const nextRound = currentRound + 1
      setPhase('loading')
      setLoadingMessage(t.loadingAnalyze.replace('{n}', nextRound))
      setCurrentRound(nextRound)

      try {
        const question = await generateSocraticQuestion(
          originalQuestion,
          nextRound,
          updatedExchanges,
          language,
        )
        setCurrentSocraticQuestion(question)
        setPhase('socratic')
      } catch (err) {
        setError(err.message)
        setPhase('socratic')
      }
    } else {
      setPhase('self-discovery')
    }
  }

  const handleSubmitSelfDiscovery = async (e) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    setError('')
    const discovery = inputValue.trim()
    setSelfDiscoveryAnswer(discovery)
    setInputValue('')
    setPhase('loading')
    setLoadingMessage(t.loadingResults)

    try {
      const results = await generateFinalResults(
        originalQuestion,
        exchanges,
        discovery,
        language,
      )
      const scores = await generateAnalytics(
        originalQuestion,
        exchanges,
        discovery,
        results.comparison,
        language,
      )
      setFinalResults(results)
      setAnalytics(scores)
      setPhase('results')
    } catch (err) {
      setError(err.message)
      setPhase('self-discovery')
    }
  }

  return (
    <>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}

      <div
        className={`gradient-bg min-h-screen flex relative transition-opacity duration-700 ${appVisible ? 'opacity-100' : 'opacity-0'}`}
      >
        <BackgroundEffects />
        <Sidebar
          currentPhase={phase}
          currentRound={currentRound}
          isFinalizing={phase === 'loading' && !!selfDiscoveryAnswer}
        />

        <div className="flex-1 flex flex-col min-h-screen relative z-10">
          <header className="lg:hidden glass border-b border-white/20 px-6 py-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🧠</span>
              <div>
                <h1 className="text-xl font-bold hero-heading">ThinkFirst</h1>
                <p className="text-xs text-white/60">by {CREATOR_NAME} 🇪🇬</p>
              </div>
            </div>
          </header>

          <main
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 mx-auto w-full ${phase === 'results' ? 'max-w-4xl' : 'max-w-3xl'}`}
          >
          {error && (
            <div className="w-full mb-6 card-vibrant card-pink px-4 py-3 text-red-200 text-sm animate-fade-in">
              ⚠️ {error}
            </div>
          )}

          {/* ── HERO / QUESTION PAGE ── */}
          {phase === 'question' && (
            <div className="w-full animate-fade-in">
              <HeroIllustration />

              <div className="text-center mb-8">
                <h2 className="text-4xl sm:text-5xl font-extrabold hero-heading mb-4 leading-tight">
                  Think First,<br />Discover Yourself! ✨
                </h2>
                <p className="text-white/80 text-sm max-w-md mx-auto leading-relaxed">
                  💡 Ask any question — ThinkFirst guides you to discover the answer yourself through magical Socratic questioning!
                </p>
              </div>

              <form onSubmit={handleSubmitQuestion} className="card-vibrant card-purple p-6">
                <label className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <span className="text-lg">🎯</span> What would you like to explore?
                </label>
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="e.g., Why does the moon have phases? / لماذا يتغير شكل القمر؟"
                  rows={3}
                  className="input-glass w-full rounded-xl px-4 py-3 resize-none text-sm"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="btn-primary w-full mt-4 py-4 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  🚀 Begin Socratic Journey
                </button>
              </form>
            </div>
          )}

          {/* ── LANGUAGE SELECT ── */}
          {phase === 'language-select' && (
            <div className="w-full animate-fade-in">
              <div className="text-center mb-10">
                <div className="text-6xl mb-4 animate-float">🌍</div>
                <h2 className="text-3xl font-bold hero-heading mb-3">
                  Choose Your Language
                </h2>
                <p className="text-white/80 text-base mb-1">
                  Would you like to continue in Arabic or English?
                </p>
                <p className="text-white/60 text-sm mb-4" dir="rtl">
                  هل تريد المتابعة بالعربية أم بالإنجليزية؟
                </p>
                <p className="text-xs text-white/50 glass inline-block px-4 py-2 rounded-full">
                  {originalQuestion}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <button
                  onClick={() => handleLanguageSelect(LANG.AR)}
                  className="card-vibrant card-purple p-8 text-center hover:scale-[1.03] transition-transform"
                >
                  <span className="text-4xl block mb-2">🇪🇬</span>
                  <span className="text-2xl font-bold text-white block mb-1">العربية</span>
                  <span className="text-xs text-white/60">أسئلة وتحليل بالعربية ✨</span>
                </button>
                <button
                  onClick={() => handleLanguageSelect(LANG.EN)}
                  className="card-vibrant card-cyan p-8 text-center hover:scale-[1.03] transition-transform"
                >
                  <span className="text-4xl block mb-2">🇬🇧</span>
                  <span className="text-2xl font-bold text-white block mb-1">English</span>
                  <span className="text-xs text-white/60">Questions & analysis in English ✨</span>
                </button>
              </div>
            </div>
          )}

          {/* ── LOADING ── */}
          {phase === 'loading' && (
            <LoadingSpinner message={loadingMessage} />
          )}

          {/* ── SOCRATIC ROUNDS ── */}
          {phase === 'socratic' && (
            <div className="w-full animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-bold text-white glass px-4 py-1.5 rounded-full flex items-center gap-1">
                  ✨ {t.round} {currentRound} {t.of} {TOTAL_ROUNDS}
                </span>
                <span className="text-xs text-white/50 truncate max-w-[200px]">
                  {originalQuestion}
                </span>
              </div>

              <div className="question-glow rounded-2xl p-6 mb-6">
                <p className="text-xs text-purple-200 font-bold mb-2 uppercase tracking-wider flex items-center gap-1">
                  <span>🧠</span> {t.socraticQuestion}
                </p>
                <p className="text-lg text-white leading-relaxed font-medium">{currentSocraticQuestion}</p>
              </div>

              {exchanges.length > 0 && (
                <div className="mb-6 space-y-3">
                  {exchanges.map((ex, i) => (
                    <div key={i} className="card-vibrant card-indigo p-4 opacity-80">
                      <p className="text-xs text-white/50 mb-1">✏️ {t.yourAnswerLabel.replace('{n}', i + 1)}</p>
                      <p className="text-sm text-white/85">{ex.answer}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmitAnswer} className="card-vibrant card-cyan p-6">
                <label className="text-sm font-bold text-white mb-2 flex items-center gap-1">
                  <span>💭</span> {t.yourAnswer}
                </label>
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t.shareThinking}
                  rows={3}
                  className="input-glass w-full rounded-xl px-4 py-3 resize-none text-sm"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="btn-primary w-full mt-4 py-4 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  {currentRound < TOTAL_ROUNDS ? `🎯 ${t.submitContinue}` : `🏁 ${t.submitFinal}`}
                </button>
              </form>
            </div>
          )}

          {/* ── SELF-DISCOVERY ── */}
          {phase === 'self-discovery' && (
            <div className="w-full animate-fade-in">
              <div className="text-center mb-8">
                <div className="text-6xl mb-4 animate-brain-pulse">🧠</div>
                <h2 className="text-3xl font-bold hero-heading mb-2">
                  {t.selfDiscoveryTitle} {t.selfDiscoveryHighlight} 💡
                </h2>
                <p className="text-white/70 text-sm">{t.selfDiscoveryDesc}</p>
              </div>

              <div className="card-vibrant card-amber p-6 mb-6 text-center">
                <p className="text-xl font-bold text-white">🎯 {t.whatDoYouThink}</p>
                <p className="text-sm text-white/60 mt-2">{t.originalQuestion}: {originalQuestion}</p>
              </div>

              <form onSubmit={handleSubmitSelfDiscovery} className="card-vibrant card-pink p-6">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t.writeBestAnswer}
                  rows={4}
                  className="input-glass w-full rounded-xl px-4 py-3 resize-none text-sm"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="btn-primary w-full mt-4 py-4 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  🏆 {t.revealResults}
                </button>
              </form>
            </div>
          )}

          {/* ── RESULTS ── */}
          {phase === 'results' && finalResults && analytics && (
            <FinalResults
              originalQuestion={originalQuestion}
              selfDiscoveryAnswer={selfDiscoveryAnswer}
              completeAnswer={finalResults.completeAnswer}
              comparison={finalResults.comparison}
              analytics={analytics}
              language={language}
              onRestart={resetSession}
            />
          )}
          </main>

          <Footer />
        </div>
      </div>
    </>
  )
}
