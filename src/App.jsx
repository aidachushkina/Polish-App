import React, { useEffect, useState } from 'react'
import { lessons } from './data/lessons.js'
import Home from './components/Home.jsx'
import Lesson from './components/Lesson.jsx'
import {
  loadProgress,
  touchStreak,
  completeLesson,
  resetProgress,
} from './utils/progress.js'

export default function App() {
  const [state, setState] = useState(() => loadProgress())
  const [activeLesson, setActiveLesson] = useState(null)

  // Обновляем серию (streak) один раз при запуске приложения.
  useEffect(() => {
    setState((s) => touchStreak(s))
  }, [])

  function handleFinish(lessonId, xp, accuracy) {
    setState((s) => completeLesson(s, lessonId, xp))
    // accuracy используется итоговым экраном урока; здесь только сохраняем прогресс.
    void accuracy
  }

  function handleExit() {
    setActiveLesson(null)
    // Возврат наверх к списку уроков.
    if (typeof window !== 'undefined') window.scrollTo(0, 0)
  }

  function handleReset() {
    if (typeof window !== 'undefined') {
      const ok = window.confirm('Сбросить весь прогресс? Это действие необратимо.')
      if (!ok) return
    }
    setState(touchStreak(resetProgress()))
    setActiveLesson(null)
  }

  if (activeLesson) {
    return (
      <Lesson
        key={activeLesson.id}
        lesson={activeLesson}
        onExit={handleExit}
        onFinish={handleFinish}
      />
    )
  }

  return (
    <Home
      lessons={lessons}
      state={state}
      onOpen={setActiveLesson}
      onReset={handleReset}
    />
  )
}
