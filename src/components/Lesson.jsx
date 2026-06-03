import React, { useState } from 'react'
import Exercise from './Exercise.jsx'
import Summary from './Summary.jsx'
import { ProgressBar, Hearts } from './ui.jsx'

const XP_PER_CORRECT = 10
const START_HEARTS = 5

export default function Lesson({ lesson, onExit, onFinish }) {
  const [index, setIndex] = useState(0)
  const [xp, setXp] = useState(0)
  const [hearts, setHearts] = useState(START_HEARTS)
  const [correct, setCorrect] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [screen, setScreen] = useState('intro') // intro | play | failed | done
  // key форсирует пересборку (перемешивание) упражнения при повторе урока
  const [runKey, setRunKey] = useState(0)

  const total = lesson.exercises.length

  function restart() {
    setIndex(0)
    setXp(0)
    setHearts(START_HEARTS)
    setCorrect(0)
    setAttempts(0)
    setScreen('play')
    setRunKey((k) => k + 1)
  }

  function handleResult(isCorrect) {
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)

    let nextHearts = hearts
    let nextCorrect = correct
    if (isCorrect) {
      setXp((x) => x + XP_PER_CORRECT)
      nextCorrect = correct + 1
      setCorrect(nextCorrect)
    } else {
      nextHearts = hearts - 1
      setHearts(nextHearts)
    }

    if (nextHearts <= 0) {
      setScreen('failed')
      return
    }
    if (index + 1 >= total) {
      const accuracy = nextAttempts > 0 ? Math.round((nextCorrect / nextAttempts) * 100) : 0
      onFinish(lesson.id, isCorrect ? xp + XP_PER_CORRECT : xp, accuracy)
      setScreen('done')
      return
    }
    setIndex((i) => i + 1)
  }

  // -- Вступительный экран ----------------------------------------------------
  if (screen === 'intro') {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-10">
        <button
          onClick={onExit}
          className="no-tap-highlight self-start text-sm font-medium text-gray-400 hover:text-gray-600"
        >
          ← К урокам
        </button>
        <div className="flex flex-1 flex-col justify-center">
          <div className="text-sm font-semibold uppercase tracking-wide text-accent-500">
            Урок {lesson.id}
          </div>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">{lesson.title}</h1>
          <p className="mt-1 text-lg text-gray-500">{lesson.subtitle}</p>
          <p className="mt-6 leading-relaxed text-gray-600">{lesson.intro}</p>
          <button
            onClick={() => setScreen('play')}
            className="no-tap-highlight mt-10 w-full rounded-2xl bg-accent-500 py-4 text-lg font-semibold text-white shadow-sm transition active:scale-[0.99] hover:bg-accent-600"
          >
            Начать ({total} заданий)
          </button>
        </div>
      </div>
    )
  }

  // -- Урок провален ----------------------------------------------------------
  if (screen === 'failed') {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Закончились жизни</h1>
        <p className="mt-3 max-w-sm text-gray-500">
          Ничего страшного — ошибки помогают учиться. Попробуйте пройти урок ещё раз.
        </p>
        <div className="mt-10 flex w-full max-w-xs flex-col gap-3">
          <button
            onClick={restart}
            className="no-tap-highlight rounded-2xl bg-accent-500 py-4 text-lg font-semibold text-white shadow-sm transition hover:bg-accent-600"
          >
            Пройти заново
          </button>
          <button
            onClick={onExit}
            className="no-tap-highlight rounded-2xl bg-white py-4 text-lg font-semibold text-gray-600 ring-1 ring-gray-200 transition hover:bg-gray-50"
          >
            К урокам
          </button>
        </div>
      </div>
    )
  }

  // -- Итоговый экран ---------------------------------------------------------
  if (screen === 'done') {
    const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0
    return (
      <Summary
        lesson={lesson}
        xp={xp}
        accuracy={accuracy}
        correct={correct}
        total={attempts}
        onExit={onExit}
        onRetry={restart}
      />
    )
  }

  // -- Игровой экран ----------------------------------------------------------
  const exercise = lesson.exercises[index]
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onExit}
          aria-label="Закрыть урок"
          className="no-tap-highlight text-2xl leading-none text-gray-300 hover:text-gray-500"
        >
          ✕
        </button>
        <div className="flex-1">
          <ProgressBar value={index} max={total} />
        </div>
        <Hearts count={hearts} total={START_HEARTS} />
      </div>

      <div className="mt-2 flex items-center justify-between text-sm text-gray-400">
        <span>
          Задание {index + 1} из {total}
        </span>
        <span className="font-semibold text-accent-500">{xp} XP</span>
      </div>

      <div className="mt-8 flex-1">
        <Exercise key={`${lesson.id}-${index}-${runKey}`} exercise={exercise} onComplete={handleResult} />
      </div>
    </div>
  )
}
