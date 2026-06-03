// Нормализация и сравнение текстовых ответов пользователя.

export function normalize(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"«»()]/g, '') // убрать пунктуацию
    .replace(/\s+/g, ' ') // схлопнуть пробелы
}

// Сравнить ответ пользователя с правильным и списком допустимых вариантов.
export function isAnswerCorrect(input, answer, accept = []) {
  const norm = normalize(input)
  if (!norm) return false
  const candidates = [answer, ...(accept || [])].map(normalize)
  return candidates.includes(norm)
}
