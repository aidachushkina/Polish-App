import React from 'react'
import { isUnlocked, totalXp } from '../utils/progress.js'

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden="true">
      <path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor" />
      <path
        d="M8 10V7a4 4 0 0 1 8 0v3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function LessonNode({ lesson, state, alignLeft, onOpen }) {
  const completed = state.completed.includes(lesson.id)
  const unlocked = isUnlocked(state, lesson.id)
  const current = unlocked && !completed

  let circle =
    'bg-white text-gray-300 ring-1 ring-gray-200' // locked
  if (completed) circle = 'bg-emerald-500 text-white shadow-md'
  else if (current) circle = 'bg-accent-500 text-white shadow-lg ring-4 ring-accent-100'

  return (
    <div className={`flex items-center gap-5 ${alignLeft ? '' : 'flex-row-reverse text-right'}`}>
      <button
        type="button"
        disabled={!unlocked}
        onClick={() => onOpen(lesson)}
        aria-label={`Урок ${lesson.id}: ${lesson.title}`}
        className={`no-tap-highlight flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-bold transition active:scale-95 disabled:cursor-not-allowed ${circle}`}
      >
        {completed ? <CheckIcon /> : !unlocked ? <LockIcon /> : lesson.id}
      </button>
      <div className="min-w-0">
        <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">
          Урок {lesson.id}
        </div>
        <div className={`truncate text-lg font-semibold ${unlocked ? 'text-gray-900' : 'text-gray-300'}`}>
          {lesson.title}
        </div>
        <div className={`truncate text-sm ${unlocked ? 'text-gray-500' : 'text-gray-300'}`}>
          {lesson.subtitle}
        </div>
      </div>
    </div>
  )
}

export default function Home({ lessons, state, onOpen, onReset }) {
  const xp = totalXp(state)
  const completedCount = state.completed.length

  return (
    <div className="mx-auto max-w-xl px-5 pb-20">
      <header className="sticky top-0 z-10 -mx-5 bg-[#f7f8fa]/90 px-5 pb-4 pt-8 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Polski</h1>
            <p className="text-sm text-gray-500">польский для русскоговорящих</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white px-4 py-2 text-center shadow-sm ring-1 ring-gray-100">
              <div className="text-lg font-bold text-accent-600">{state.streak}</div>
              <div className="text-[11px] uppercase tracking-wide text-gray-400">дней</div>
            </div>
            <div className="rounded-2xl bg-white px-4 py-2 text-center shadow-sm ring-1 ring-gray-100">
              <div className="text-lg font-bold text-accent-600">{xp}</div>
              <div className="text-[11px] uppercase tracking-wide text-gray-400">XP</div>
            </div>
          </div>
        </div>
        <div className="mt-3 text-sm text-gray-400">
          Пройдено уроков: {completedCount} из {lessons.length}
        </div>
      </header>

      <div className="mt-6 flex flex-col gap-6">
        {lessons.map((lesson, i) => (
          <LessonNode
            key={lesson.id}
            lesson={lesson}
            state={state}
            alignLeft={i % 2 === 0}
            onOpen={onOpen}
          />
        ))}
      </div>

      <div className="mt-16 text-center">
        <button
          onClick={onReset}
          className="no-tap-highlight text-sm text-gray-300 hover:text-gray-500"
        >
          Сбросить прогресс
        </button>
      </div>
    </div>
  )
}
