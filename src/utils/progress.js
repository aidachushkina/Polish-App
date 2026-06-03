// Работа с прогрессом пользователя в localStorage. Без бэкенда.

const STORAGE_KEY = 'polski_progress_v1'

const defaultState = {
  completed: [], // массив id завершённых уроков
  xpByLesson: {}, // { [lessonId]: xp }
  streak: 0, // дней подряд
  lastActiveDate: null, // 'YYYY-MM-DD'
  knownWords: [], // ключи выученных слов (тренажёр слов)
  bestStreak: 0, // лучшая серия за всё время
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(a, b) {
  const da = new Date(a + 'T00:00:00')
  const db = new Date(b + 'T00:00:00')
  return Math.round((db - da) / 86400000)
}

export function loadProgress() {
  if (typeof localStorage === 'undefined') return { ...defaultState }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultState }
    const parsed = JSON.parse(raw)
    return { ...defaultState, ...parsed }
  } catch {
    return { ...defaultState }
  }
}

export function saveProgress(state) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // переполнение/приватный режим — игнорируем
  }
}

// Обновить streak при заходе в приложение.
export function touchStreak(state) {
  const today = todayStr()
  if (state.lastActiveDate === today) return state
  let streak = state.streak || 0
  if (!state.lastActiveDate) {
    streak = 1
  } else {
    const diff = daysBetween(state.lastActiveDate, today)
    if (diff === 1) streak += 1
    else if (diff > 1) streak = 1
    // diff <= 0 (часовые/перемотка) — оставляем как есть
  }
  const bestStreak = Math.max(state.bestStreak || 0, streak)
  const next = { ...state, streak, bestStreak, lastActiveDate: today }
  saveProgress(next)
  return next
}

// Отметить урок завершённым и записать XP.
export function completeLesson(state, lessonId, xp) {
  const completed = state.completed.includes(lessonId)
    ? state.completed
    : [...state.completed, lessonId]
  const prevXp = state.xpByLesson[lessonId] || 0
  const xpByLesson = { ...state.xpByLesson, [lessonId]: Math.max(prevXp, xp) }
  const next = { ...state, completed, xpByLesson }
  saveProgress(next)
  return next
}

export function totalXp(state) {
  return Object.values(state.xpByLesson || {}).reduce((a, b) => a + b, 0)
}

// Урок разблокирован, если это первый урок или предыдущий завершён.
export function isUnlocked(state, lessonId) {
  if (lessonId === 1) return true
  return state.completed.includes(lessonId - 1)
}

// --- Тренажёр слов ---------------------------------------------------------

export function isWordKnown(state, key) {
  return (state.knownWords || []).includes(key)
}

// Отметить/снять отметку «выучено» для слова. Возвращает новое состояние.
export function setWordKnown(state, key, known) {
  const set = new Set(state.knownWords || [])
  if (known) set.add(key)
  else set.delete(key)
  const next = { ...state, knownWords: [...set] }
  saveProgress(next)
  return next
}

export function knownWordsCount(state) {
  return (state.knownWords || []).length
}

export function resetProgress() {
  if (typeof localStorage === 'undefined') return { ...defaultState }
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* noop */
  }
  return { ...defaultState }
}
