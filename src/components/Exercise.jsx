import React, { useEffect, useMemo, useRef, useState } from 'react'
import { SpeakButton, SpeakerIcon } from './ui.jsx'
import { speakPolish } from '../utils/speech.js'
import { isAnswerCorrect } from '../utils/check.js'

// Перемешать массив (копия, алгоритм Фишера—Йейтса).
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ----------------------------------------------------------------------------
// Общий нижний блок: «Проверить» / результат + «Продолжить».
// ----------------------------------------------------------------------------
function Footer({ status, correctText, explain, onCheck, onContinue, canCheck }) {
  if (status === 'idle') {
    return (
      <div className="mt-8">
        <button
          type="button"
          onClick={onCheck}
          disabled={!canCheck}
          className="no-tap-highlight w-full rounded-2xl bg-accent-500 py-4 text-lg font-semibold text-white shadow-sm transition active:scale-[0.99] hover:bg-accent-600 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
        >
          Проверить
        </button>
      </div>
    )
  }

  const correct = status === 'correct'
  return (
    <div className="mt-8">
      <div
        className={`rounded-2xl p-4 ${
          correct ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
        }`}
      >
        <div className="font-semibold">{correct ? 'Верно!' : 'Ошибка'}</div>
        {!correct && correctText && (
          <div className="mt-1 text-sm">
            Правильный ответ: <span className="font-semibold">{correctText}</span>
          </div>
        )}
        {explain && <div className="mt-1 text-sm opacity-90">{explain}</div>}
      </div>
      <button
        type="button"
        onClick={onContinue}
        className={`no-tap-highlight mt-4 w-full rounded-2xl py-4 text-lg font-semibold text-white shadow-sm transition active:scale-[0.99] ${
          correct ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-accent-500 hover:bg-accent-600'
        }`}
      >
        Продолжить
      </button>
    </div>
  )
}

// Группа вариантов ответа (одиночный выбор).
function ChoiceGroup({ options, selected, onSelect, status, answer, speak }) {
  return (
    <div className="mt-6 grid gap-3">
      {options.map((opt) => {
        const isSel = selected === opt
        const locked = status !== 'idle'
        const isAnswer = opt === answer
        let cls =
          'border-gray-200 bg-white text-gray-800 hover:border-accent-300 hover:bg-accent-50'
        if (locked) {
          if (isAnswer) cls = 'border-emerald-400 bg-emerald-50 text-emerald-800'
          else if (isSel) cls = 'border-rose-400 bg-rose-50 text-rose-800'
          else cls = 'border-gray-200 bg-white text-gray-400'
        } else if (isSel) {
          cls = 'border-accent-500 bg-accent-50 text-accent-800'
        }
        return (
          <button
            key={opt}
            type="button"
            disabled={locked}
            onClick={() => {
              onSelect(opt)
              if (speak) speakPolish(opt)
            }}
            className={`no-tap-highlight flex items-center justify-between rounded-2xl border-2 px-5 py-4 text-left text-lg font-medium transition ${cls}`}
          >
            <span>{opt}</span>
            {speak && <SpeakerIcon className="h-5 w-5 opacity-60" />}
          </button>
        )
      })}
    </div>
  )
}

// ----------------------------------------------------------------------------
// 1. Соедини пары
// ----------------------------------------------------------------------------
function MatchPairs({ exercise, onComplete }) {
  const leftItems = useMemo(() => shuffle(exercise.pairs.map((p, i) => ({ ...p, i }))), [exercise])
  const rightItems = useMemo(() => shuffle(exercise.pairs.map((p, i) => ({ ...p, i }))), [exercise])

  const [selLeft, setSelLeft] = useState(null)
  const [selRight, setSelRight] = useState(null)
  const [matched, setMatched] = useState(() => new Set())
  const [wrong, setWrong] = useState(null) // {l, r}
  const [hadMistake, setHadMistake] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (selLeft == null || selRight == null) return
    if (selLeft === selRight) {
      const next = new Set(matched)
      next.add(selLeft)
      setMatched(next)
      setSelLeft(null)
      setSelRight(null)
      if (next.size === exercise.pairs.length) setDone(true)
    } else {
      setHadMistake(true)
      setWrong({ l: selLeft, r: selRight })
      const t = setTimeout(() => {
        setWrong(null)
        setSelLeft(null)
        setSelRight(null)
      }, 650)
      return () => clearTimeout(t)
    }
  }, [selLeft, selRight]) // eslint-disable-line react-hooks/exhaustive-deps

  function leftClass(i) {
    if (matched.has(i)) return 'border-emerald-300 bg-emerald-50 text-emerald-700 opacity-60'
    if (wrong && wrong.l === i) return 'border-rose-400 bg-rose-50 text-rose-700'
    if (selLeft === i) return 'border-accent-500 bg-accent-50 text-accent-800'
    return 'border-gray-200 bg-white hover:border-accent-300'
  }
  function rightClass(i) {
    if (matched.has(i)) return 'border-emerald-300 bg-emerald-50 text-emerald-700 opacity-60'
    if (wrong && wrong.r === i) return 'border-rose-400 bg-rose-50 text-rose-700'
    if (selRight === i) return 'border-accent-500 bg-accent-50 text-accent-800'
    return 'border-gray-200 bg-white hover:border-accent-300'
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900">{exercise.prompt}</h2>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="grid gap-3">
          {leftItems.map(({ pl, i }) => (
            <button
              key={`l-${i}`}
              type="button"
              disabled={matched.has(i) || done}
              onClick={() => {
                setSelLeft(i)
                speakPolish(pl)
              }}
              className={`no-tap-highlight rounded-2xl border-2 px-3 py-4 text-base font-medium transition ${leftClass(i)}`}
            >
              {pl}
            </button>
          ))}
        </div>
        <div className="grid gap-3">
          {rightItems.map(({ ru, i }) => (
            <button
              key={`r-${i}`}
              type="button"
              disabled={matched.has(i) || done}
              onClick={() => setSelRight(i)}
              className={`no-tap-highlight rounded-2xl border-2 px-3 py-4 text-base font-medium transition ${rightClass(i)}`}
            >
              {ru}
            </button>
          ))}
        </div>
      </div>

      {done ? (
        <Footer
          status={hadMistake ? 'wrong' : 'correct'}
          correctText={hadMistake ? 'Все пары соединены' : ''}
          explain={hadMistake ? exercise.explain : ''}
          onContinue={() => onComplete(!hadMistake)}
        />
      ) : (
        <p className="mt-6 text-center text-sm text-gray-400">
          Нажмите польское слово, затем его перевод
        </p>
      )}
    </div>
  )
}

// ----------------------------------------------------------------------------
// 2. Собери предложение из слов
// ----------------------------------------------------------------------------
function BuildSentence({ exercise, onComplete }) {
  const bank = useMemo(() => shuffle(exercise.bank.map((w, i) => ({ w, i }))), [exercise])
  const [picked, setPicked] = useState([]) // массив индексов из bank
  const [status, setStatus] = useState('idle')

  const used = new Set(picked)
  const sentence = picked.map((i) => bank.find((b) => b.i === i).w).join(' ')

  function check() {
    setStatus(sentence.trim() === exercise.answer.trim() ? 'correct' : 'wrong')
    speakPolish(exercise.answer)
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900">{exercise.prompt}</h2>
      <p className="mt-1 text-gray-500">{exercise.translation}</p>

      <div className="mt-6 min-h-[64px] rounded-2xl border-2 border-dashed border-gray-200 p-3">
        <div className="flex flex-wrap gap-2">
          {picked.map((i) => (
            <button
              key={`p-${i}`}
              type="button"
              disabled={status !== 'idle'}
              onClick={() => setPicked(picked.filter((x) => x !== i))}
              className="no-tap-highlight rounded-xl border border-accent-200 bg-accent-50 px-4 py-2 text-lg font-medium text-accent-800"
            >
              {bank.find((b) => b.i === i).w}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {bank.map(({ w, i }) => (
          <button
            key={`b-${i}`}
            type="button"
            disabled={used.has(i) || status !== 'idle'}
            onClick={() => setPicked([...picked, i])}
            className={`no-tap-highlight rounded-xl border-2 px-4 py-2 text-lg font-medium transition ${
              used.has(i)
                ? 'border-gray-100 bg-gray-50 text-gray-300'
                : 'border-gray-200 bg-white text-gray-800 hover:border-accent-300'
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      <Footer
        status={status}
        correctText={exercise.answer}
        explain={exercise.explain}
        canCheck={picked.length > 0}
        onCheck={check}
        onContinue={() => onComplete(status === 'correct')}
      />
    </div>
  )
}

// ----------------------------------------------------------------------------
// 3. Перевод (выбор или ввод)
// ----------------------------------------------------------------------------
function Translate({ exercise, onComplete }) {
  const hasOptions = Array.isArray(exercise.options) && exercise.options.length > 0
  const options = useMemo(() => (hasOptions ? shuffle(exercise.options) : []), [exercise, hasOptions])
  const [selected, setSelected] = useState(null)
  const [text, setText] = useState('')
  const [status, setStatus] = useState('idle')

  const fromPolish = exercise.direction === 'pl-ru'
  const answerIsPolish = exercise.direction === 'ru-pl'
  // В режиме выбора подсвечиваем как «правильный» тот вариант, который проходит проверку.
  const answerOption = hasOptions
    ? options.find((o) => isAnswerCorrect(o, exercise.answer, exercise.accept)) || exercise.answer
    : exercise.answer

  function check() {
    const value = hasOptions ? selected : text
    setStatus(isAnswerCorrect(value, exercise.answer, exercise.accept) ? 'correct' : 'wrong')
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900">{exercise.prompt}</h2>

      <div className="mt-6 flex items-center gap-4 rounded-2xl bg-gray-50 p-5">
        {fromPolish && <SpeakButton text={exercise.text} size="sm" />}
        <span className="text-2xl font-semibold text-gray-900">{exercise.text}</span>
      </div>

      {hasOptions ? (
        <ChoiceGroup
          options={options}
          selected={selected}
          onSelect={setSelected}
          status={status}
          answer={answerOption}
          speak={answerIsPolish}
        />
      ) : (
        <input
          type="text"
          value={text}
          disabled={status !== 'idle'}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && status === 'idle' && text.trim()) check()
          }}
          placeholder={fromPolish ? 'Введите перевод на русском' : 'Wpisz po polsku'}
          autoFocus
          className="mt-6 w-full rounded-2xl border-2 border-gray-200 px-5 py-4 text-lg outline-none focus:border-accent-400"
        />
      )}

      <Footer
        status={status}
        correctText={exercise.answer}
        explain={exercise.explain}
        canCheck={hasOptions ? selected != null : text.trim().length > 0}
        onCheck={check}
        onContinue={() => onComplete(status === 'correct')}
      />
    </div>
  )
}

// ----------------------------------------------------------------------------
// 4. Аудирование
// ----------------------------------------------------------------------------
function Listening({ exercise, onComplete }) {
  const hasOptions = Array.isArray(exercise.options) && exercise.options.length > 0
  const options = useMemo(() => (hasOptions ? shuffle(exercise.options) : []), [exercise, hasOptions])
  const [selected, setSelected] = useState(null)
  const [text, setText] = useState('')
  const [status, setStatus] = useState('idle')
  const played = useRef(false)

  // Автовоспроизведение один раз при появлении задания.
  useEffect(() => {
    if (!played.current) {
      played.current = true
      const t = setTimeout(() => speakPolish(exercise.audio), 350)
      return () => clearTimeout(t)
    }
  }, [exercise])

  function check() {
    const value = hasOptions ? selected : text
    setStatus(isAnswerCorrect(value, exercise.answer, exercise.accept) ? 'correct' : 'wrong')
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900">{exercise.prompt}</h2>

      <div className="mt-8 flex justify-center">
        <SpeakButton text={exercise.audio} size="lg" label="Прослушать ещё раз" />
      </div>

      {hasOptions ? (
        <ChoiceGroup
          options={options}
          selected={selected}
          onSelect={setSelected}
          status={status}
          answer={exercise.answer}
          speak
        />
      ) : (
        <input
          type="text"
          value={text}
          disabled={status !== 'idle'}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && status === 'idle' && text.trim()) check()
          }}
          placeholder="Wpisz, co słyszysz"
          autoFocus
          className="mt-8 w-full rounded-2xl border-2 border-gray-200 px-5 py-4 text-lg outline-none focus:border-accent-400"
        />
      )}

      <Footer
        status={status}
        correctText={exercise.answer}
        explain={exercise.explain}
        canCheck={hasOptions ? selected != null : text.trim().length > 0}
        onCheck={check}
        onContinue={() => onComplete(status === 'correct')}
      />
    </div>
  )
}

// ----------------------------------------------------------------------------
// 5. Пропущенное слово
// ----------------------------------------------------------------------------
function FillGap({ exercise, onComplete }) {
  const options = useMemo(() => shuffle(exercise.options), [exercise])
  const [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('idle')

  const parts = exercise.sentence.split('___')
  const filledSentence = exercise.sentence.replace('___', exercise.answer)

  function check() {
    setStatus(selected === exercise.answer ? 'correct' : 'wrong')
    speakPolish(filledSentence)
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900">{exercise.prompt}</h2>

      <div className="mt-6 rounded-2xl bg-gray-50 p-6 text-center text-xl leading-relaxed text-gray-900">
        {parts[0]}
        <span className="mx-1 inline-block min-w-[64px] rounded-lg border-b-2 border-accent-400 px-2 font-semibold text-accent-600">
          {selected || '…'}
        </span>
        {parts[1]}
      </div>
      {exercise.translation && (
        <p className="mt-3 text-center text-gray-500">{exercise.translation}</p>
      )}

      <ChoiceGroup
        options={options}
        selected={selected}
        onSelect={setSelected}
        status={status}
        answer={exercise.answer}
        speak
      />

      <Footer
        status={status}
        correctText={exercise.answer}
        explain={exercise.explain}
        canCheck={selected != null}
        onCheck={check}
        onContinue={() => onComplete(status === 'correct')}
      />
    </div>
  )
}

// ----------------------------------------------------------------------------
// Диспетчер по типу упражнения.
// ----------------------------------------------------------------------------
export default function Exercise({ exercise, onComplete }) {
  switch (exercise.type) {
    case 'match':
      return <MatchPairs exercise={exercise} onComplete={onComplete} />
    case 'build':
      return <BuildSentence exercise={exercise} onComplete={onComplete} />
    case 'translate':
      return <Translate exercise={exercise} onComplete={onComplete} />
    case 'listen':
      return <Listening exercise={exercise} onComplete={onComplete} />
    case 'gap':
      return <FillGap exercise={exercise} onComplete={onComplete} />
    default:
      return <div className="text-rose-600">Неизвестный тип задания: {exercise.type}</div>
  }
}
