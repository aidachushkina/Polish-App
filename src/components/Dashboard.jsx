import React from 'react'
import { totalXp, knownWordsCount } from '../utils/progress.js'
import { totalWordsCount } from '../data/vocab.js'

// Круговой индикатор прогресса (SVG).
function ProgressRing({ value, max, label, sublabel }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0
  const size = 132
  const stroke = 12
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef0f4" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          className="text-accent-500 transition-all duration-700"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-gray-900">{label}</span>
        <span className="text-xs text-gray-400">{sublabel}</span>
      </div>
    </div>
  )
}

function StatCard({ value, label, accent }) {
  return (
    <div className="flex-1 rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-gray-100">
      <div className={`text-2xl font-bold ${accent ? 'text-accent-600' : 'text-gray-900'}`}>
        {value}
      </div>
      <div className="mt-0.5 text-xs leading-tight text-gray-500">{label}</div>
    </div>
  )
}

export default function Dashboard({ state, lessonsTotal }) {
  const xp = totalXp(state)
  const done = state.completed.length
  const words = knownWordsCount(state)
  const courseDone = Math.round((done / lessonsTotal) * 100)

  const hour = new Date().getHours()
  const greeting =
    hour < 6 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
      <div className="text-sm text-gray-400">{greeting}</div>
      <h2 className="mt-0.5 text-xl font-bold text-gray-900">Ваш прогресс</h2>

      <div className="mt-5 flex items-center gap-6">
        <ProgressRing value={done} max={lessonsTotal} label={`${courseDone}%`} sublabel="курса" />
        <div className="flex-1 space-y-3">
          <Row label="Уроки пройдены" value={`${done} / ${lessonsTotal}`} />
          <Row label="Слова выучены" value={`${words} / ${totalWordsCount}`} />
          <Row label="Лучшая серия" value={`${state.bestStreak || 0} дн.`} />
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <StatCard value={xp} label="всего XP" accent />
        <StatCard value={state.streak || 0} label="серия, дней" />
        <StatCard value={words} label="слов в копилке" />
      </div>
    </section>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-semibold text-gray-900">{value}</span>
    </div>
  )
}
