import React, { useEffect, useState } from 'react'
import { lessons } from './data/lessons.js'
import Home from './components/Home.jsx'
import Lesson from './components/Lesson.jsx'
import Vocabulary from './components/Vocabulary.jsx'
import {
  loadProgress,
  touchStreak,
  completeLesson,
  resetProgress,
  setWordKnown,
} from './utils/progress.js'

function NavBar({ tab, setTab }) {
  const items = [
    { id: 'learn', label: 'Учёба', icon: PathIcon },
    { id: 'words', label: 'Слова', icon: CardsIcon },
  ]
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-xl">
        {items.map(({ id, label, icon: Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`no-tap-highlight flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition ${
                active ? 'text-accent-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon active={active} />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

function PathIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <circle cx="6" cy="6" r="2.4" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" />
      <circle cx="18" cy="12" r="2.4" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" />
      <circle cx="6" cy="18" r="2.4" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.4 6h4a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2H10a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function CardsIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <rect x="3" y="6" width="13" height="13" rx="2.5" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 4.5h9.5A2.5 2.5 0 0 1 20 7v9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export default function App() {
  const [state, setState] = useState(() => loadProgress())
  const [activeLesson, setActiveLesson] = useState(null)
  const [tab, setTab] = useState('learn')

  // Обновляем серию (streak) один раз при запуске приложения.
  useEffect(() => {
    setState((s) => touchStreak(s))
  }, [])

  function handleFinish(lessonId, xp, accuracy) {
    setState((s) => completeLesson(s, lessonId, xp))
    void accuracy
  }

  function handleExit() {
    setActiveLesson(null)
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

  function handleSetWordKnown(key, known) {
    setState((s) => setWordKnown(s, key, known))
  }

  // Урок занимает весь экран — без нижней навигации.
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
    <>
      {tab === 'learn' ? (
        <Home lessons={lessons} state={state} onOpen={setActiveLesson} onReset={handleReset} />
      ) : (
        <Vocabulary state={state} onSetWordKnown={handleSetWordKnown} />
      )}
      <NavBar tab={tab} setTab={setTab} />
    </>
  )
}
