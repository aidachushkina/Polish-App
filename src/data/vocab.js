// =============================================================================
// vocab.js
// -----------------------------------------------------------------------------
// Словарь для тренажёра слов. Слова сгруппированы по темам.
// Каждое слово: { pl, ru, hint? } — польское, русский перевод, необязательная
// подсказка по произношению/значению на русском.
//
// Польские слова выверены вручную. Ключ слова в прогрессе = поле `pl`.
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
      { pl: 'matka', ru: 'мать' },
      { pl: 'ojciec', ru: 'отец' },
      { pl: 'siostra', ru: 'сестра' },
      { pl: 'brat', ru: 'брат' },
      { pl: 'babcia', ru: 'бабушка' },
      { pl: 'dziadek', ru: 'дедушка' },
      { pl: 'córka', ru: 'дочь', hint: '«ó» = у: [цурка]' },
      { pl: 'syn', ru: 'сын' },
      { pl: 'żona', ru: 'жена' },
      { pl: 'mąż', ru: 'муж', hint: '[монж]' },
      { pl: 'dziecko', ru: 'ребёнок' },
      { pl: 'rodzice', ru: 'родители' },
    ],
  },
  {
    id: 'jedzenie',
    title: 'Jedzenie',
    subtitle: 'Еда и напитки',
    words: [
      { pl: 'chleb', ru: 'хлеб', hint: '«ch» = х' },
      { pl: 'woda', ru: 'вода' },
      { pl: 'kawa', ru: 'кофе' },
      { pl: 'herbata', ru: 'чай' },
      { pl: 'mleko', ru: 'молоко' },
      { pl: 'ser', ru: 'сыр' },
      { pl: 'masło', ru: 'масло' },
      { pl: 'jabłko', ru: 'яблоко' },
      { pl: 'cukier', ru: 'сахар' },
      { pl: 'piwo', ru: 'пиво' },
      { pl: 'śniadanie', ru: 'завтрак' },
      { pl: 'obiad', ru: 'обед' },
    ],
  },
  {
    id: 'liczby',
    title: 'Liczby',
    subtitle: 'Числа',
    words: [
      { pl: 'jeden', ru: 'один' },
      { pl: 'dwa', ru: 'два' },
      { pl: 'trzy', ru: 'три' },
      { pl: 'cztery', ru: 'четыре' },
      { pl: 'pięć', ru: 'пять' },
      { pl: 'sześć', ru: 'шесть' },
      { pl: 'siedem', ru: 'семь' },
      { pl: 'osiem', ru: 'восемь' },
      { pl: 'dziewięć', ru: 'девять' },
      { pl: 'dziesięć', ru: 'десять' },
      { pl: 'dwadzieścia', ru: 'двадцать' },
      { pl: 'sto', ru: 'сто' },
    ],
  },
  {
    id: 'kolory',
    title: 'Kolory',
    subtitle: 'Цвета',
    words: [
      { pl: 'czerwony', ru: 'красный' },
      { pl: 'niebieski', ru: 'синий, голубой' },
      { pl: 'zielony', ru: 'зелёный' },
      { pl: 'żółty', ru: 'жёлтый' },
      { pl: 'czarny', ru: 'чёрный' },
      { pl: 'biały', ru: 'белый' },
      { pl: 'pomarańczowy', ru: 'оранжевый' },
      { pl: 'różowy', ru: 'розовый' },
      { pl: 'brązowy', ru: 'коричневый' },
      { pl: 'szary', ru: 'серый' },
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
      { pl: 'dzień', ru: 'день' },
      { pl: 'tydzień', ru: 'неделя' },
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
      { pl: 'mówić', ru: 'говорить' },
      { pl: 'wiedzieć', ru: 'знать' },
      { pl: 'chcieć', ru: 'хотеть' },
      { pl: 'móc', ru: 'мочь' },
      { pl: 'iść', ru: 'идти' },
      { pl: 'jeść', ru: 'есть, кушать' },
      { pl: 'pić', ru: 'пить' },
      { pl: 'czytać', ru: 'читать' },
      { pl: 'pisać', ru: 'писать' },
    ],
  },
  {
    id: 'podstawy',
    title: 'Słowa podstawowe',
    subtitle: 'Базовые слова',
    words: [
      { pl: 'dom', ru: 'дом' },
      { pl: 'kot', ru: 'кот' },
      { pl: 'pies', ru: 'собака' },
      { pl: 'książka', ru: 'книга' },
      { pl: 'samochód', ru: 'машина, автомобиль' },
      { pl: 'miasto', ru: 'город' },
      { pl: 'praca', ru: 'работа' },
      { pl: 'szkoła', ru: 'школа' },
      { pl: 'sklep', ru: 'магазин', hint: 'ложный друг: не «склеп»!' },
      { pl: 'ulica', ru: 'улица' },
      { pl: 'czas', ru: 'время', hint: 'ложный друг: не «час»!' },
      { pl: 'język', ru: 'язык' },
    ],
  },
]

// Плоский список всех слов с привязкой к теме.
export const allWords = vocabCategories.flatMap((cat) =>
  cat.words.map((w) => ({ ...w, category: cat.id, categoryTitle: cat.title })),
)

export const totalWordsCount = allWords.length

export default vocabCategories
