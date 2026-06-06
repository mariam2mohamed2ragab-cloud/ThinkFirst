export const LANG = {
  EN: 'en',
  AR: 'ar',
}

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/

export function isArabicQuestion(text) {
  return ARABIC_SCRIPT.test(text)
}

export function getLanguageDirective(language) {
  if (language === LANG.AR) {
    return '\n\nLANGUAGE REQUIREMENT: You MUST write ALL response content in Arabic (Modern Standard Arabic). Do not use English in your output except for JSON field keys where explicitly required.'
  }
  return '\n\nLANGUAGE REQUIREMENT: You MUST write ALL response content in English.'
}

export function getUiStrings(language) {
  const strings = {
    en: {
      round: 'Round',
      of: 'of',
      socraticQuestion: 'Socratic Question',
      yourAnswer: 'Your answer',
      yourAnswerLabel: 'Round {n} — Your answer',
      shareThinking: 'Share your thinking...',
      submitContinue: 'Submit & Continue',
      submitFinal: 'Submit Final Answer',
      selfDiscoveryTitle: 'Time for',
      selfDiscoveryHighlight: 'Self-Discovery',
      selfDiscoveryDesc: "You've completed 3 rounds of Socratic questioning. Now it's your turn.",
      whatDoYouThink: 'What do you think the answer is?',
      originalQuestion: 'Original question',
      writeBestAnswer: "Write your best answer based on everything you've explored...",
      revealResults: 'Reveal Results',
      loadingFirstQuestion: 'Generating your first Socratic question...',
      loadingAnalyze: 'Analyzing your answer & preparing question {n}...',
      loadingResults: 'Generating complete answer and session analysis...',
      resultsTitle: 'Your Results',
      completeAnswer: 'The Complete Answer',
      yourAnswerSection: 'Your Answer',
      comparisonAnalysis: 'Comparison Analysis',
      gotRight: 'What You Got Right',
      missed: 'What You Missed',
      misconceptions: 'Misconceptions Detected',
      thinkingStrengths: 'Strengths in Your Thinking',
      gotRightEmpty: 'No specific correct points identified.',
      missedEmpty: 'You covered the key points well!',
      misconceptionsEmpty: 'No misconceptions detected — great job!',
      strengthsEmpty: 'Keep exploring — your thinking will shine through!',
      sessionAnalytics: 'Session Analytics',
      scoreGuide: 'Score Guide',
      criticalThinking: 'Critical Thinking',
      reasoningDepth: 'Reasoning Depth',
      inferenceSkill: 'Inference Skill',
      aiDependency: 'AI Dependency Index',
      scoreGuideCritical: 'Questioning assumptions & analyzing logically',
      scoreGuideDepth: 'Nuance and depth across all 3 rounds',
      scoreGuideInference: "Drawing connections beyond what's stated",
      scoreGuideAi: 'Lower is better — shows independent thinking',
      startNewSession: 'Start New Session',
    },
    ar: {
      round: 'الجولة',
      of: 'من',
      socraticQuestion: 'السؤال السقراطي',
      yourAnswer: 'إجابتك',
      yourAnswerLabel: 'الجولة {n} — إجابتك',
      shareThinking: 'شارك تفكيرك...',
      submitContinue: 'إرسال والمتابعة',
      submitFinal: 'إرسال الإجابة النهائية',
      selfDiscoveryTitle: 'حان وقت',
      selfDiscoveryHighlight: 'الاكتشاف الذاتي',
      selfDiscoveryDesc: 'لقد أكملت 3 جولات من الأسئلة السقراطية. الآن دورك.',
      whatDoYouThink: 'ما رأيك في الإجابة؟',
      originalQuestion: 'السؤال الأصلي',
      writeBestAnswer: 'اكتب أفضل إجابة بناءً على كل ما استكشفته...',
      revealResults: 'عرض النتائج',
      loadingFirstQuestion: 'جاري إنشاء أول سؤال سقراطي...',
      loadingAnalyze: 'جاري تحليل إجابتك وإعداد السؤال {n}...',
      loadingResults: 'جاري إنشاء الإجابة الكاملة وتحليل الجلسة...',
      resultsTitle: 'نتائجك',
      completeAnswer: 'الإجابة الكاملة',
      yourAnswerSection: 'إجابتك',
      comparisonAnalysis: 'تحليل المقارنة',
      gotRight: 'ما أصبت فيه',
      missed: 'ما فاتك',
      misconceptions: 'المفاهيم الخاطئة',
      thinkingStrengths: 'نقاط القوة في تفكيرك',
      gotRightEmpty: 'لم يتم تحديد نقاط صحيحة محددة.',
      missedEmpty: 'لقد غطيت النقاط الرئيسية بشكل جيد!',
      misconceptionsEmpty: 'لم يتم اكتشاف مفاهيم خاطئة — عمل رائع!',
      strengthsEmpty: 'استمر في الاستكشاف — تفكيرك سيظهر!',
      sessionAnalytics: 'تحليلات الجلسة',
      scoreGuide: 'دليل الدرجات',
      criticalThinking: 'التفكير النقدي',
      reasoningDepth: 'عمق التفكير',
      inferenceSkill: 'مهارة الاستنتاج',
      aiDependency: 'مؤشر الاعتماد على الذكاء الاصطناعي',
      scoreGuideCritical: 'التشكيك في الافتراضات والتحليل المنطقي',
      scoreGuideDepth: 'الدقة والعمق عبر الجولات الثلاث',
      scoreGuideInference: 'القدرة على ربط الأفكار واستنتاج ما لم يُذكر صراحةً',
      scoreGuideAi: 'الأقل أفضل — يدل على تفكير مستقل',
      startNewSession: 'بدء جلسة جديدة',
    },
  }

  return strings[language] || strings.en
}
