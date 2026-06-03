import React from 'react'
import { isSpeechSupported, speakPolish } from '../utils/speech.js'

// Кнопка воспроизведения польского аудио.
export function SpeakButton({ text, label = 'Прослушать', size = 'md', className = '' }) {
  const supported = isSpeechSupported()
  const dims =
    size === 'lg' ? 'h-20 w-20' : size === 'sm' ? 'h-10 w-10' : 'h-14 w-14'
  return (
    <button
      type="button"
      onClick={() => speakPolish(text)}
      disabled={!supported}
      title={supported ? label : 'Аудио недоступно в этом браузере'}
      aria-label={label}
      className={`no-tap-highlight inline-flex items-center justify-center rounded-full bg-accent-500 text-white shadow-sm transition-transform active:scale-95 hover:bg-accent-600 disabled:cursor-not-allowed disabled:bg-gray-300 ${dims} ${className}`}
    >
      <SpeakerIcon className={size === 'lg' ? 'h-9 w-9' : 'h-6 w-6'} />
    </button>
  )
}

export function SpeakerIcon({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 9v6h4l5 4V5L8 9H4z"
        fill="currentColor"
      />
      <path
        d="M16 8.5a4 4 0 0 1 0 7M18.5 6a7 7 0 0 1 0 12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

// Горизонтальная полоса прогресса.
export function ProgressBar({ value, max }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
      <div
        className="h-full rounded-full bg-accent-500 transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

// Индикатор жизней (сердец).
export function Hearts({ count, total = 5 }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Жизни: ${count} из ${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <HeartIcon key={i} filled={i < count} />
      ))}
    </div>
  )
}

function HeartIcon({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      aria-hidden="true"
      fill={filled ? '#e0556b' : 'none'}
      stroke={filled ? '#e0556b' : '#c9ced8'}
      strokeWidth="2"
    >
      <path d="M12 20s-7-4.35-9.33-8.5C1.1 8.6 2.5 5.5 5.6 5.5c1.9 0 3.1 1.1 3.9 2.2.8-1.1 2-2.2 3.9-2.2 3.1 0 4.5 3.1 2.93 6C19 15.65 12 20 12 20z" />
    </svg>
  )
}

// Карточка-контейнер с мягкими углами.
export function Card({ children, className = '' }) {
  return (
    <div className={`rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100 ${className}`}>
      {children}
    </div>
  )
}
