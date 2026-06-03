// Обёртка над Web Speech API (SpeechSynthesis) для произношения по-польски.

let cachedVoice = null
let voicesLoaded = false

function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  const voices = window.speechSynthesis.getVoices()
  if (voices.length) {
    voicesLoaded = true
    // Предпочитаем явно польский голос, если он установлен в системе.
    cachedVoice =
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('pl')) || null
  }
  return voices
}

// SpeechSynthesis нередко отдаёт голоса асинхронно — подписываемся на событие.
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices()
  window.speechSynthesis.onvoiceschanged = loadVoices
}

export function isSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  )
}

// Произнести польский текст. Прерывает предыдущее произношение.
export function speakPolish(text, { rate = 0.92 } = {}) {
  if (!isSpeechSupported() || !text) return
  const synth = window.speechSynthesis
  try {
    synth.cancel()
    if (!voicesLoaded) loadVoices()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'pl-PL'
    utter.rate = rate
    utter.pitch = 1
    if (cachedVoice) utter.voice = cachedVoice
    synth.speak(utter)
  } catch {
    // Тихо игнорируем — аудио необязательно для прохождения упражнений.
  }
}
