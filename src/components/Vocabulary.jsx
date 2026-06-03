import React, { useMemo, useState } from 'react'
import { vocabCategories, allWords } from '../data/vocab.js'
import { isWordKnown } from '../utils/progress.js'
import { SpeakButton, ProgressBar } from './ui.jsx'
import { speakPolish } from '../utils/speech.js'
import VocabStats from './VocabStats.jsx'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function knownInList(state, words) {
  return words.filter((w) => isWordKnown(state, w.pl)).length
}

// Картинка к слову: кружок цвета (тема «Цвета») или эмодзи. Иначе ничего.
function WordPicture({ word, size = 'lg' }) {
  const dim = size === 'lg' ? 'h-20 w-20' : 'h-9 w-9'
  const emojiSize = size === 'lg' ? 'text-5xl' : 'text-2xl'
  if (word.color) {
    const isWhite = word.color.toLowerCase() === '#ffffff'
    return (
      <span
        className={`inline-block rounded-full ${dim} ${isWhite ? 'ring-2 ring-gray-200' : ''}`}
        style={{ backgroundColor: word.color }}
        aria-hidden="true"
      />
    )
  }
  if (word.emoji) {
    return (
      <span className={`leading-none ${emojiSize}`} aria-hidden="true">
        {word.emoji}
      </span>
    )
  }
  return null
}

// --- Экран выбора темы -------------------------------------------------------
function Menu({ state, direction, setDirection, onStart }) {
  const allKnown = knownInList(state, allWords)
  return (
    <div className="mx-auto max-w-xl px-5 pb-28 pt-8">
      <h1 className="text-2xl font-bold text-gray-900">Тренажёр слов</h1>
      <p className="mt-1 text-gray-500">Карточки: повторяйте и отмечайте выученное.</p>

      <div className="mt-5">
        <VocabStats state={state} />
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-2xl bg-white p-1 shadow-sm ring-1 ring-gray-100">
        <DirButton active={direction === 'pl-ru'} onClick={() => setDirection('pl-ru')}>
          Польский → Русский
        </DirButton>
        <DirButton active={direction === 'ru-pl'} onClick={() => setDirection('ru-pl')}>
          Русский → Польский
        </DirButton>
      </div>

      <button
        onClick={() => onStart(shuffle(allWords))}
        className="no-tap-highlight mt-4 flex w-full items-center justify-between rounded-3xl bg-accent-500 p-5 text-left text-white shadow-sm transition hover:bg-accent-600"
      >
        <span>
          <span className="block text-lg font-semibold">Все слова</span>
          <span className="text-sm text-accent-100">Перемешать весь словарь</span>
        </span>
        <span className="text-sm font-semibold">
          {allKnown} / {allWords.length}
        </span>
      </button>

      <div className="mt-3 grid gap-3">
        {vocabCategories.map((cat) => {
          const known = knownInList(state, cat.words)
          const pct = Math.round((known / cat.words.length) * 100)
          return (
            <button
              key={cat.id}
              onClick={() => onStart(shuffle(cat.words.map((w) => ({ ...w, category: cat.id }))))}
              className="no-tap-highlight rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-gray-100 transition hover:ring-accent-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold text-gray-900">{cat.title}</div>
                  <div className="text-sm text-gray-500">{cat.subtitle}</div>
                </div>
                <div className="text-sm font-semibold text-accent-600">
                  {known} / {cat.words.length}
                </div>
              </div>
              <div className="mt-3">
                <ProgressBar value={known} max={cat.words.length} />
              </div>
              <span className="sr-only">{pct}%</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DirButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`no-tap-highlight flex-1 rounded-xl px-3 py-2 text-sm font-medium transition ${
        active ? 'bg-accent-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'
      }`}
    >
      {children}
    </button>
  )
}

// --- Сессия с карточками -----------------------------------------------------
function Session({ deck, direction, state, onSetWordKnown, onExit, onRestart }) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [learned, setLearned] = useState(0)

  if (index >= deck.length) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Колода пройдена</h1>
        <p className="mt-3 text-gray-500">
          Отмечено как «знаю» в этой сессии: <span className="font-semibold">{learned}</span> из{' '}
          {deck.length}
        </p>
        <div className="mt-10 flex w-full max-w-xs flex-col gap-3">
          <button
            onClick={onRestart}
            className="no-tap-highlight rounded-2xl bg-accent-500 py-4 text-lg font-semibold text-white shadow-sm transition hover:bg-accent-600"
          >
            Повторить колоду
          </button>
          <button
            onClick={onExit}
            className="no-tap-highlight rounded-2xl bg-white py-4 text-lg font-semibold text-gray-600 ring-1 ring-gray-200 transition hover:bg-gray-50"
          >
            К темам
          </button>
        </div>
      </div>
    )
  }

  const word = deck[index]
  const fromPolish = direction === 'pl-ru'
  const front = fromPolish ? word.pl : word.ru
  const back = fromPolish ? word.ru : word.pl
  const known = isWordKnown(state, word.pl)

  function go(markKnown) {
    if (markKnown != null) onSetWordKnown(word.pl, markKnown)
    if (markKnown === true && !known) setLearned((n) => n + 1)
    setFlipped(false)
    setIndex((i) => i + 1)
  }

  function flip() {
    if (!flipped && fromPolish) speakPolish(word.pl)
    setFlipped((f) => !f)
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onExit}
          aria-label="Закрыть тренажёр"
          className="no-tap-highlight text-2xl leading-none text-gray-300 hover:text-gray-500"
        >
          ✕
        </button>
        <div className="flex-1">
          <ProgressBar value={index} max={deck.length} />
        </div>
        <span className="w-14 text-right text-sm text-gray-400">
          {index + 1}/{deck.length}
        </span>
      </div>

      <button
        onClick={flip}
        className="no-tap-highlight mt-8 flex flex-1 flex-col items-center justify-center rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-100 transition active:scale-[0.99]"
      >
        {known && (
          <span className="mb-3 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            выучено
          </span>
        )}
        {(word.emoji || word.color) && (
          <div className="mb-5 flex h-20 items-center justify-center">
            <WordPicture word={word} size="lg" />
          </div>
        )}
        <span className="text-4xl font-bold text-gray-900">{front}</span>

        {flipped ? (
          <>
            <div className="my-5 h-px w-16 bg-gray-200" />
            <span className="text-2xl font-semibold text-accent-600">{back}</span>
            {word.hint && <span className="mt-2 text-sm text-gray-400">{word.hint}</span>}
          </>
        ) : (
          <span className="mt-6 text-sm text-gray-400">Нажмите, чтобы увидеть перевод</span>
        )}
      </button>

      <div className="mt-5 flex items-center justify-center">
        <SpeakButton text={word.pl} label="Произношение" />
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={() => go(false)}
          className="no-tap-highlight flex-1 rounded-2xl bg-white py-4 text-lg font-semibold text-gray-600 ring-1 ring-gray-200 transition hover:bg-gray-50"
        >
          Повторить
        </button>
        <button
          onClick={() => go(true)}
          className="no-tap-highlight flex-1 rounded-2xl bg-emerald-500 py-4 text-lg font-semibold text-white shadow-sm transition hover:bg-emerald-600"
        >
          Знаю
        </button>
      </div>
    </div>
  )
}

export default function Vocabulary({ state, onSetWordKnown }) {
  const [deck, setDeck] = useState(null)
  const [direction, setDirection] = useState('pl-ru')
  // Сохраняем исходную колоду, чтобы можно было повторить с тем же составом.
  const lastDeck = useMemo(() => deck, [deck])

  if (deck) {
    return (
      <Session
        deck={deck}
        direction={direction}
        state={state}
        onSetWordKnown={onSetWordKnown}
        onExit={() => setDeck(null)}
        onRestart={() => setDeck(shuffle(lastDeck))}
      />
    )
  }

  return (
    <Menu state={state} direction={direction} setDirection={setDirection} onStart={setDeck} />
  )
}
