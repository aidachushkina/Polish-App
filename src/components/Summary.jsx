import React from 'react'

function Stat({ label, value }) {
  return (
    <div className="flex-1 rounded-2xl bg-gray-50 p-5 text-center">
      <div className="text-3xl font-bold text-accent-600">{value}</div>
      <div className="mt-1 text-sm text-gray-500">{label}</div>
    </div>
  )
}

export default function Summary({ lesson, xp, accuracy, correct, total, onExit, onRetry }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 text-center">
      <div className="text-sm font-semibold uppercase tracking-wide text-accent-500">
        Урок {lesson.id} пройден
      </div>
      <h1 className="mt-2 text-3xl font-bold text-gray-900">{lesson.title}</h1>
      <p className="mt-1 text-gray-500">Отличная работа</p>

      <div className="mt-10 flex w-full gap-3">
        <Stat label="XP получено" value={xp} />
        <Stat label="Точность" value={`${accuracy}%`} />
        <Stat label="Верных" value={`${correct}/${total}`} />
      </div>

      <div className="mt-10 flex w-full max-w-xs flex-col gap-3">
        <button
          onClick={onExit}
          className="no-tap-highlight rounded-2xl bg-accent-500 py-4 text-lg font-semibold text-white shadow-sm transition hover:bg-accent-600"
        >
          Продолжить
        </button>
        <button
          onClick={onRetry}
          className="no-tap-highlight rounded-2xl bg-white py-4 text-lg font-semibold text-gray-600 ring-1 ring-gray-200 transition hover:bg-gray-50"
        >
          Пройти ещё раз
        </button>
      </div>
    </div>
  )
}
