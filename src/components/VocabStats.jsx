import React from 'react'
import { vocabCategories, allWords } from '../data/vocab.js'
import { isWordKnown, knownWordsCount } from '../utils/progress.js'

// Небольшое кольцо прогресса.
function Ring({ value, max }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0
  const size = 96
  const stroke = 10
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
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
      <span className="absolute text-lg font-bold text-gray-900">{Math.round(pct * 100)}%</span>
    </div>
  )
}

export default function VocabStats({ state }) {
  const known = knownWordsCount(state)
  const total = allWords.length

  const bars = vocabCategories.map((cat) => {
    const learned = cat.words.filter((w) => isWordKnown(state, w.pl)).length
    return {
      id: cat.id,
      short: cat.title.split(' ')[0],
      learned,
      total: cat.words.length,
      frac: cat.words.length ? learned / cat.words.length : 0,
    }
  })

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
      <div className="flex items-center gap-5">
        <Ring value={known} max={total} />
        <div>
          <div className="text-sm text-gray-400">Освоено слов</div>
          <div className="text-3xl font-bold text-gray-900">
            {known}
            <span className="text-lg font-semibold text-gray-400"> / {total}</span>
          </div>
          <div className="mt-0.5 text-sm text-gray-500">по {vocabCategories.length} темам</div>
        </div>
      </div>

      <div className="mt-6 text-xs font-medium uppercase tracking-wide text-gray-400">По темам</div>
      <div className="mt-3 flex items-end gap-2">
        {bars.map((b) => (
          <div key={b.id} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[11px] font-semibold text-gray-500">{b.learned}</span>
            <div className="flex h-24 w-full items-end overflow-hidden rounded-lg bg-gray-100">
              <div
                className="w-full rounded-lg bg-accent-500 transition-all duration-700"
                style={{ height: `${Math.max(b.frac * 100, b.learned > 0 ? 8 : 0)}%` }}
                title={`${b.short}: ${b.learned}/${b.total}`}
              />
            </div>
            <span className="w-full truncate text-center text-[10px] leading-tight text-gray-400">
              {b.short}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
