import { getLanguageDirective, LANG } from '../utils/language.js'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'
const UNDERSTANDING = {
  DEEP: 'DEEP',
  PARTIAL: 'PARTIAL',
  WEAK: 'WEAK',
}

async function callGroq(messages, temperature = 0.7, maxTokens = 1024) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY

  if (!apiKey) {
    throw new Error('Groq API key is missing. Add VITE_GROQ_API_KEY to your .env file.')
  }

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.error?.message || `Groq API error: ${response.status}`)
  }

  const data = await response.json()
  return data.choices[0].message.content.trim()
}

function parseJsonResponse(raw) {
  const cleaned = raw.replace(/```json\n?|\n?```/g, '').trim()
  try {
    return JSON.parse(cleaned)
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) {
      return JSON.parse(match[0])
    }
    throw new Error('Invalid JSON response from API')
  }
}

function withLanguage(prompt, language) {
  return prompt + getLanguageDirective(language)
}

function comparisonFallback(language) {
  if (language === LANG.AR) {
    return {
      gotRight: ['حاولت صياغة إجابة من استكشافك السقراطي'],
      missed: ['المقارنة التفصيلية غير متاحة — راجع الإجابة الكاملة أعلاه'],
      misconceptions: [],
      thinkingStrengths: ['أكملت عملية التفكير الموجه بالكامل'],
    }
  }
  return {
    gotRight: ['You attempted to synthesize an answer from your Socratic exploration'],
    missed: ['Detailed comparison unavailable — review the complete answer above'],
    misconceptions: [],
    thinkingStrengths: ['You completed the full guided thinking process'],
  }
}

function formatExchangeHistory(exchanges) {
  return exchanges
    .map((ex, i) => `Round ${i + 1}:\nSocratic Question: ${ex.question}\nStudent Answer: ${ex.answer}`)
    .join('\n\n')
}

/**
 * Analyzes the student's most recent answer to determine understanding level.
 * Called before generating each adaptive question (rounds 2+).
 */
export async function analyzeStudentAnswer(originalQuestion, previousExchanges, language = LANG.EN) {
  const latest = previousExchanges[previousExchanges.length - 1]
  const priorHistory = previousExchanges.slice(0, -1)
  const priorContext = priorHistory.length > 0
    ? `\nEarlier session context:\n${formatExchangeHistory(priorHistory)}`
    : ''

  const systemPrompt = `You are an expert educational assessor for ThinkFirst. Analyze ONLY the student's most recent answer in a Socratic dialogue.

Return ONLY valid JSON with these exact fields:
{
  "understandingLevel": "DEEP" | "PARTIAL" | "WEAK",
  "reasoning": "<1-2 sentences explaining why you chose this level>",
  "strengths": ["<specific correct ideas or insights from their answer>"],
  "gaps": ["<specific misconceptions, missing pieces, or shallow areas>"],
  "keyPhrases": ["<exact short phrases or words the student used that you should reference>"]
}

Classification rules:
- DEEP: Demonstrates nuanced understanding, correct reasoning, makes connections, considers complexity
- PARTIAL: Shows some correct ideas but has gaps, incomplete logic, or misses key aspects
- WEAK: Vague, incorrect, off-topic, "I don't know", or shows fundamental misunderstanding

Be precise. Quote the student's actual words in keyPhrases when possible.${getLanguageDirective(language)}`

  const userPrompt = `Original student question: "${originalQuestion}"
${priorContext}

Most recent exchange to analyze:
Socratic Question: ${latest.question}
Student Answer: "${latest.answer}"

Analyze this answer now.`

  const raw = await callGroq([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], 0.2)

  try {
    const analysis = parseJsonResponse(raw)
    if (!Object.values(UNDERSTANDING).includes(analysis.understandingLevel)) {
      analysis.understandingLevel = UNDERSTANDING.PARTIAL
    }
    return analysis
  } catch {
    return {
      understandingLevel: UNDERSTANDING.PARTIAL,
      reasoning: 'Unable to fully parse the answer; treating as partial understanding.',
      strengths: [],
      gaps: ['Reasoning needs more development'],
      keyPhrases: [latest.answer.slice(0, 60)],
    }
  }
}

function getAdaptiveStrategy(understandingLevel) {
  switch (understandingLevel) {
    case UNDERSTANDING.DEEP:
      return {
        instruction: `The student shows DEEP understanding. Generate a HARDER, more challenging Socratic question that:
- Pushes them toward edge cases, implications, or counterexamples
- Tests the limits of their current reasoning
- Asks them to defend, extend, or apply their insight in a new context
- Does NOT repeat what they already explained well`,
        tone: 'intellectually demanding but respectful',
      }
    case UNDERSTANDING.PARTIAL:
      return {
        instruction: `The student shows PARTIAL understanding. Generate a Socratic question that:
- Explicitly builds on the correct parts of their reasoning
- Gently targets their specific gap without revealing the full answer
- Bridges from what they know to what they're missing
- Validates their progress while probing the weak spot`,
        tone: 'encouraging and scaffolded',
      }
    case UNDERSTANDING.WEAK:
    default:
      return {
        instruction: `The student shows WEAK understanding. Generate a SIMPLIFIED, hint-based Socratic question that:
- Breaks the problem into a smaller, more approachable piece
- Offers a subtle hint or analogy embedded in the question (not a direct answer)
- Meets them where they are without being condescending
- Redirects away from misconceptions gently`,
        tone: 'supportive and accessible',
      }
  }
}

async function generateFirstSocraticQuestion(originalQuestion, language = LANG.EN) {
  const systemPrompt = withLanguage(`You are a Socratic tutor for ThinkFirst. The student has just asked an initial question.

Generate ONE opening Socratic question that:
- Is tailored specifically to their exact question (never generic or pre-set)
- Opens a path toward discovery without revealing the answer
- Is concise (1-2 sentences max)
- Uses clear, encouraging language

Respond with ONLY the Socratic question — no labels, preamble, or explanation.`, language)

  return callGroq([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `The student asked: "${originalQuestion}"\n\nGenerate a dynamic opening Socratic question for this specific topic.` },
  ])
}

async function generateAdaptiveSocraticQuestion(originalQuestion, round, previousExchanges, analysis, language = LANG.EN) {
  const latest = previousExchanges[previousExchanges.length - 1]
  const history = formatExchangeHistory(previousExchanges)
  const strategy = getAdaptiveStrategy(analysis.understandingLevel)

  const systemPrompt = withLanguage(`You are a Socratic tutor for ThinkFirst. You generate fully dynamic questions — NEVER pre-set or template questions.

CRITICAL RULES:
1. Your question MUST explicitly reference the student's previous answer — quote or paraphrase their exact words/ideas
2. Every question is generated fresh based on THIS student's specific response
3. Never reveal the direct answer
4. Keep the question to 1-2 sentences max
5. Respond with ONLY the Socratic question — no labels or explanation

Adaptive strategy for this student (${analysis.understandingLevel} understanding, ${strategy.tone}):
${strategy.instruction}`, language)

  const userPrompt = `Original student question: "${originalQuestion}"

Full session so far:
${history}

Analysis of their most recent answer:
- Level: ${analysis.understandingLevel}
- Reasoning: ${analysis.reasoning}
- Strengths: ${analysis.strengths.join('; ') || 'None identified'}
- Gaps: ${analysis.gaps.join('; ') || 'General uncertainty'}
- Key phrases to reference: ${analysis.keyPhrases.map((p) => `"${p}"`).join(', ')}

Their last answer was: "${latest.answer}"

Generate Socratic question #${round} that adapts to their ${analysis.understandingLevel} understanding and explicitly references what they said.`

  return callGroq([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], 0.75)
}

export async function generateSocraticQuestion(originalQuestion, round, previousExchanges = [], language = LANG.EN) {
  if (round === 1) {
    return generateFirstSocraticQuestion(originalQuestion, language)
  }

  const analysis = await analyzeStudentAnswer(originalQuestion, previousExchanges, language)
  return generateAdaptiveSocraticQuestion(originalQuestion, round, previousExchanges, analysis, language)
}

async function generateCompleteAnswer(originalQuestion, exchanges, selfDiscoveryAnswer, language = LANG.EN) {
  const history = formatExchangeHistory(exchanges)

  const systemPrompt = withLanguage(`You are an expert educator for ThinkFirst. Write a comprehensive, direct answer to the student's original question.

Requirements:
- Answer the question fully and clearly, like a high-quality ChatGPT response
- Use 3-5 well-structured paragraphs with logical flow
- Be factual, educational, and accessible
- Do NOT mention the Socratic session or compare to the student's answer
- Do NOT use markdown headers or bullet lists — write in clear prose paragraphs
- Separate paragraphs with a blank line

Respond with ONLY the answer text — no labels, titles, or preamble.`, language)

  const userPrompt = `Original question: "${originalQuestion}"

For context (do not reference this directly in your answer), the student explored this topic through Socratic dialogue:
${history}

Their self-discovery attempt: "${selfDiscoveryAnswer}"

Now write the complete, comprehensive answer to the original question.`

  return callGroq([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], 0.4, 2048)
}

async function generateComparisonAnalysis(originalQuestion, selfDiscoveryAnswer, completeAnswer, exchanges, language = LANG.EN) {
  const history = formatExchangeHistory(exchanges)

  const systemPrompt = withLanguage(`You are an expert educator for ThinkFirst. Compare the student's self-discovery answer against the complete correct answer.

Return ONLY valid JSON with these exact fields:
{
  "gotRight": ["specific things the student got correct"],
  "missed": ["important points or concepts they failed to mention"],
  "misconceptions": ["incorrect ideas in their thinking — use empty array if none"],
  "thinkingStrengths": ["positive aspects of HOW they think, not just factual correctness"]
}

Rules:
- Be specific — reference their actual words and ideas
- gotRight: factual correctness they demonstrated
- missed: gaps in content/knowledge (not errors)
- misconceptions: actual errors (not just omissions)
- thinkingStrengths: quality of reasoning, connections, curiosity
- Each array should have 2-4 concise items
- JSON keys must stay in English; all string values inside arrays must follow the language requirement above

Return ONLY the JSON object, no markdown or extra text.`, language)

  const userPrompt = `Original question: "${originalQuestion}"

Socratic session:
${history}

Student's self-discovery answer: "${selfDiscoveryAnswer}"

Complete correct answer:
${completeAnswer}

Generate the comparison analysis JSON.`

  const raw = await callGroq([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], 0.3, 1024)

  const result = parseJsonResponse(raw)
  return {
    gotRight: Array.isArray(result.gotRight) ? result.gotRight : [],
    missed: Array.isArray(result.missed) ? result.missed : [],
    misconceptions: Array.isArray(result.misconceptions) ? result.misconceptions : [],
    thinkingStrengths: Array.isArray(result.thinkingStrengths) ? result.thinkingStrengths : [],
  }
}

export async function generateFinalResults(originalQuestion, exchanges, selfDiscoveryAnswer, language = LANG.EN) {
  const completeAnswer = await generateCompleteAnswer(
    originalQuestion,
    exchanges,
    selfDiscoveryAnswer,
    language,
  )

  if (!completeAnswer) {
    throw new Error('Failed to generate complete answer from Groq API.')
  }

  try {
    const comparison = await generateComparisonAnalysis(
      originalQuestion,
      selfDiscoveryAnswer,
      completeAnswer,
      exchanges,
      language,
    )
    return { completeAnswer, comparison }
  } catch {
    return {
      completeAnswer,
      comparison: comparisonFallback(language),
    }
  }
}

export async function generateAnalytics(originalQuestion, exchanges, selfDiscoveryAnswer, comparison = null, language = LANG.EN) {
  const history = formatExchangeHistory(exchanges)

  const comparisonContext = comparison
    ? `\nComparison analysis of self-discovery vs complete answer:
- Got right: ${comparison.gotRight.join('; ') || 'None identified'}
- Missed: ${comparison.missed.join('; ') || 'None identified'}
- Misconceptions: ${comparison.misconceptions.join('; ') || 'None detected'}
- Thinking strengths: ${comparison.thinkingStrengths.join('; ') || 'None identified'}`
    : ''

  const systemPrompt = withLanguage(`You are an educational analytics engine for ThinkFirst. Score a student's performance using ALL 3 Socratic round answers AND the comparison between their self-discovery answer and the correct answer.

Return ONLY valid JSON with these exact fields:
{
  "criticalThinking": <number 0-100>,
  "reasoningDepth": <number 0-100>,
  "inferenceSkill": <number 0-100>,
  "aiDependency": <number 0-100, higher = MORE dependent on AI/shallow answers, LOWER is better>,
  "summary": "<one encouraging sentence about their overall performance>"
}

Scoring guidelines (weigh all 3 Socratic rounds + self-discovery comparison):
- criticalThinking: Did they question assumptions, analyze logically, and show independent thought across rounds?
- reasoningDepth: Nuance and depth of answers across all 3 Socratic rounds and self-discovery
- inferenceSkill: Ability to draw connections and infer beyond what's stated (Socratic rounds + final answer)
- aiDependency: Surface-level or copy-paste-like answers = high score; deep independent reasoning = low score

JSON keys must stay in English. The "summary" string value must follow the language requirement above.

Return ONLY the JSON object, no markdown or extra text.`, language)

  const userPrompt = `Original question: "${originalQuestion}"

All 3 Socratic rounds:
${history}

Self-discovery answer: "${selfDiscoveryAnswer}"
${comparisonContext}

Calculate scores based on the full session.`

  const raw = await callGroq([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], 0.3)

  try {
    return parseJsonResponse(raw)
  } catch {
    return {
      criticalThinking: 65,
      reasoningDepth: 60,
      aiDependency: 45,
      inferenceSkill: 55,
      summary: language === LANG.AR
        ? 'بذلت جهداً جيداً في استكشاف الموضوع من خلال الأسئلة الموجهة.'
        : 'You showed good effort in exploring the topic through guided questioning.',
    }
  }
}
