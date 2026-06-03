// =============================================================================
// vocab.js
// -----------------------------------------------------------------------------
// Словарь для тренажёра слов. Слова сгруппированы по темам.
// Каждое слово: { pl, ru, hint?, emoji?, color? }
//   pl     — польское слово (ключ прогресса)
//   ru     — перевод
//   hint   — необязательная подсказка
//   emoji  — необязательная картинка-эмодзи (для конкретных слов)
//   color  — необязательный цвет (для темы «Цвета»): рисуется кружком
//
// Польские слова выверены вручную.
// =============================================================================

export const vocabCategories = [
  {
    id: 'powitania',
    title: 'Powitania',
    subtitle: 'Приветствия и вежливость',
    words: [
      { pl: 'dzień dobry', ru: 'добрый день', hint: 'дневное приветствие' },
      { pl: 'dobry wieczór', ru: 'добрый вечер' },
      { pl: 'dobranoc', ru: 'спокойной ночи' },
      { pl: 'cześć', ru: 'привет / пока', hint: 'неформально' },
      { pl: 'do widzenia', ru: 'до свидания' },
      { pl: 'dziękuję', ru: 'спасибо' },
      { pl: 'proszę', ru: 'пожалуйста' },
      { pl: 'przepraszam', ru: 'извините' },
      { pl: 'tak', ru: 'да' },
      { pl: 'nie', ru: 'нет' },
    ],
  },
  {
    id: 'rodzina',
    title: 'Rodzina',
    subtitle: 'Семья',
    words: [
      { pl: 'matka', ru: 'мать', emoji: '👩' },
      { pl: 'ojciec', ru: 'отец', emoji: '👨' },
      { pl: 'siostra', ru: 'сестра', emoji: '👧' },
      { pl: 'brat', ru: 'брат', emoji: '👦' },
      { pl: 'babcia', ru: 'бабушка', emoji: '👵' },
      { pl: 'dziadek', ru: 'дедушка', emoji: '👴' },
      { pl: 'córka', ru: 'дочь', hint: '«ó» = у: [цурка]', emoji: '🧒' },
      { pl: 'syn', ru: 'сын', emoji: '👦' },
      { pl: 'żona', ru: 'жена', emoji: '👰' },
      { pl: 'mąż', ru: 'муж', hint: '[монж]', emoji: '🤵' },
      { pl: 'dziecko', ru: 'ребёнок', emoji: '👶' },
      { pl: 'rodzice', ru: 'родители', emoji: '👨‍👩‍👧' },
    ],
  },
  {
    id: 'jedzenie',
    title: 'Jedzenie',
    subtitle: 'Еда и напитки',
    words: [
      { pl: 'chleb', ru: 'хлеб', hint: '«ch» = х', emoji: '🍞' },
      { pl: 'woda', ru: 'вода', emoji: '💧' },
      { pl: 'kawa', ru: 'кофе', emoji: '☕' },
      { pl: 'herbata', ru: 'чай', emoji: '🍵' },
      { pl: 'mleko', ru: 'молоко', emoji: '🥛' },
      { pl: 'ser', ru: 'сыр', emoji: '🧀' },
      { pl: 'masło', ru: 'масло', emoji: '🧈' },
      { pl: 'jabłko', ru: 'яблоко', emoji: '🍎' },
      { pl: 'lody', ru: 'мороженое', emoji: '🍦' },
      { pl: 'piwo', ru: 'пиво', emoji: '🍺' },
      { pl: 'śniadanie', ru: 'завтрак', emoji: '🍳' },
      { pl: 'obiad', ru: 'обед', emoji: '🍽️' },
    ],
  },
  {
    id: 'liczby',
    title: 'Liczby',
    subtitle: 'Числа',
    words: [
      { pl: 'jeden', ru: 'один', emoji: '1️⃣' },
      { pl: 'dwa', ru: 'два', emoji: '2️⃣' },
      { pl: 'trzy', ru: 'три', emoji: '3️⃣' },
      { pl: 'cztery', ru: 'четыре', emoji: '4️⃣' },
      { pl: 'pięć', ru: 'пять', emoji: '5️⃣' },
      { pl: 'sześć', ru: 'шесть', emoji: '6️⃣' },
      { pl: 'siedem', ru: 'семь', emoji: '7️⃣' },
      { pl: 'osiem', ru: 'восемь', emoji: '8️⃣' },
      { pl: 'dziewięć', ru: 'девять', emoji: '9️⃣' },
      { pl: 'dziesięć', ru: 'десять', emoji: '🔟' },
      { pl: 'dwadzieścia', ru: 'двадцать' },
      { pl: 'sto', ru: 'сто', emoji: '💯' },
    ],
  },
  {
    id: 'kolory',
    title: 'Kolory',
    subtitle: 'Цвета',
    words: [
      { pl: 'czerwony', ru: 'красный', color: '#e23b3b' },
      { pl: 'niebieski', ru: 'синий, голубой', color: '#2f6fed' },
      { pl: 'zielony', ru: 'зелёный', color: '#36a85b' },
      { pl: 'żółty', ru: 'жёлтый', color: '#f5c518' },
      { pl: 'czarny', ru: 'чёрный', color: '#222222' },
      { pl: 'biały', ru: 'белый', color: '#ffffff' },
      { pl: 'pomarańczowy', ru: 'оранжевый', color: '#f08a24' },
      { pl: 'różowy', ru: 'розовый', color: '#ec6aa0' },
      { pl: 'brązowy', ru: 'коричневый', color: '#8a5a2b' },
      { pl: 'szary', ru: 'серый', color: '#9aa0aa' },
    ],
  },
  {
    id: 'dni',
    title: 'Dni tygodnia',
    subtitle: 'Дни недели',
    words: [
      { pl: 'poniedziałek', ru: 'понедельник' },
      { pl: 'wtorek', ru: 'вторник' },
      { pl: 'środa', ru: 'среда' },
      { pl: 'czwartek', ru: 'четверг' },
      { pl: 'piątek', ru: 'пятница' },
      { pl: 'sobota', ru: 'суббота' },
      { pl: 'niedziela', ru: 'воскресенье' },
      { pl: 'dzień', ru: 'день', emoji: '🌞' },
      { pl: 'tydzień', ru: 'неделя', emoji: '📅' },
      { pl: 'dzisiaj', ru: 'сегодня' },
    ],
  },
  {
    id: 'czasowniki',
    title: 'Czasowniki',
    subtitle: 'Частые глаголы',
    words: [
      { pl: 'być', ru: 'быть' },
      { pl: 'mieć', ru: 'иметь' },
      { pl: 'robić', ru: 'делать' },
      { pl: 'mówić', ru: 'говорить', emoji: '🗣️' },
      { pl: 'wiedzieć', ru: 'знать' },
      { pl: 'chcieć', ru: 'хотеть' },
      { pl: 'móc', ru: 'мочь' },
      { pl: 'iść', ru: 'идти', emoji: '🚶' },
      { pl: 'jeść', ru: 'есть, кушать', emoji: '🍴' },
      { pl: 'pić', ru: 'пить', emoji: '🥤' },
      { pl: 'czytać', ru: 'читать', emoji: '📖' },
      { pl: 'pisać', ru: 'писать', emoji: '✍️' },
    ],
  },
  {
    id: 'podstawy',
    title: 'Słowa podstawowe',
    subtitle: 'Базовые слова',
    words: [
      { pl: 'dom', ru: 'дом', emoji: '🏠' },
      { pl: 'kot', ru: 'кот', emoji: '🐱' },
      { pl: 'pies', ru: 'собака', emoji: '🐶' },
      { pl: 'książka', ru: 'книга', emoji: '📚' },
      { pl: 'samochód', ru: 'машина, автомобиль', emoji: '🚗' },
      { pl: 'miasto', ru: 'город', emoji: '🏙️' },
      { pl: 'praca', ru: 'работа', emoji: '💼' },
      { pl: 'szkoła', ru: 'школа', emoji: '🏫' },
      { pl: 'sklep', ru: 'магазин', hint: 'ложный друг: не «склеп»!', emoji: '🏪' },
      { pl: 'słońce', ru: 'солнце', emoji: '☀️' },
      { pl: 'kwiat', ru: 'цветок', emoji: '🌸' },
      { pl: 'drzewo', ru: 'дерево', emoji: '🌳' },
    ],
  },
]

// Плоский список всех слов с привязкой к теме.
export const allWords = vocabCategories.flatMap((cat) =>
  cat.words.map((w) => ({ ...w, category: cat.id, categoryTitle: cat.title })),
)

export const totalWordsCount = allWords.length

export default vocabCategories
