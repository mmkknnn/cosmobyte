import type { Character, CharacterId } from '../types/character';

export const CHARACTERS: Record<CharacterId, Character> = {
  operator: {
    id: 'operator',
    name: 'Диана Пихтарева',
    title: 'Оператор связи',
    role: 'Младший радиоастроном станции Ground Relay Alpha',
    bio: 'Ночной дежурный на удалённом ретрансляторе Аполлон-11. Спокоен, внимателен к микрошумам эфира и питает слабость к крепкому кофе. Первым в истории уловил аномальную передачу из глубокого космоса.',
    quote: '«Помехи уходят... Постойте, это не космический мусор! В сигнале слышен чей-то голос!»',
    stats: {
      intelligence: 88,
      bravery: 62,
      endurance: 74,
      specialty: 'Радиосвязь и криптоанализ'
    },
    themeColor: '#0e7490',
    accentColor: '#22d3ee',
    portraitFolder: 'operator',
    defaultEmotion: 'neutral',
    emotions: ['neutral', 'shock', 'panic']
  },

  boss: {
    id: 'boss',
    name: 'Татьяна Макрушина',
    title: 'Глава корпорации',
    role: 'Основательница и генеральный директор Аполлон-11 Corp.',
    bio: 'Легендарный аэрокосмический инженер и промышленный визионер. Прошла путь от сборщицы двигателей до главы межзвёздного консорциума. Готова поставить всё ради разгадки тайны космического чуда.',
    quote: '«Мы стоим на пороге величайшего открытия. Опасность реальна, но награда изменит судьбу человечества!»',
    stats: {
      intelligence: 95,
      bravery: 92,
      endurance: 84,
      specialty: 'Стратегическое командование'
    },
    themeColor: '#431407',
    accentColor: '#f97316',
    portraitFolder: 'boss',
    defaultEmotion: 'serious',
    emotions: ['serious', 'inspiring', 'proud']
  },

  crew_01: {
    id: 'crew_01',
    name: 'Алексей Ростов',
    title: 'Командир экспедиции',
    role: 'Капитан корабля Аполлон-11 / Пилот-ас',
    bio: 'Ветеран дальних исследовательских челноков. Обладает молниеносной реакцией и ледяным хладнокровием в экстренных ситуациях. Провела более 4000 часов в условиях непредсказуемой гравитации.',
    quote: '«Если у этой ракеты есть рули и двигатели, я доставлю вас к цели целыми и невредимыми.»',
    stats: {
      intelligence: 86,
      bravery: 99,
      endurance: 95,
      specialty: 'Экстремальное пилотирование'
    },
    themeColor: '#1e3a8a',
    accentColor: '#38bdf8',
    portraitFolder: 'crew_01',
    defaultEmotion: 'determined',
    emotions: ['determined', 'focused']
  },

  crew_02: {
    id: 'crew_02',
    name: 'Мамикон Айвазян',
    title: 'Главный инженер',
    role: 'Ведущий кибернетик и архитектор плазменных приводов',
    bio: 'Гениальный эксцентрик, знающий каждый болт в реакторе Аполлон-11. Утверждает, что слышит "пульс" двигателей. Скептически относится к мистике, но не может устоять перед квантовой загадкой сигнала.',
    quote: '«Силовые контуры проверены трижды. Если мы разгонимся до субсвета, это будет научно великолепно!»',
    stats: {
      intelligence: 99,
      bravery: 72,
      endurance: 80,
      specialty: 'Квантовые двигатели и ремонт'
    },
    themeColor: '#14532d',
    accentColor: '#4ade80',
    portraitFolder: 'crew_02',
    defaultEmotion: 'thoughtful',
    emotions: ['thoughtful', 'smug']
  },

  crew_03: {
    id: 'crew_03',
    name: 'Полина Ефремова',
    title: 'Астронавигатор',
    role: 'Специалист по звёздным путям и гиперкартографии',
    bio: 'Юный вундеркинд звёздной картографии. Способна в уме рассчитывать гравитационные манёвры возле чёрных дыр. Никогда не расстаётся со своим винтажным планшетом и верит в звёздную интуицию.',
    quote: '«Маршрут через пояс астероидов откалиброван. Пристегнитесь, впереди космические американские горки!»',
    stats: {
      intelligence: 93,
      bravery: 80,
      endurance: 86,
      specialty: 'Астронавигация и траектории'
    },
    themeColor: '#581c87',
    accentColor: '#c084fc',
    portraitFolder: 'crew_03',
    defaultEmotion: 'cheerful',
    emotions: ['cheerful', 'focused']
  },

  crew_04: {
    id: 'crew_04',
    name: 'Мария Пец',
    title: 'Офицер безопасности',
    role: 'Специалист по внешней защите и силовым полям',
    bio: 'Бывший командир орбитальной службы спасения. Мастер тяжёлой силовой брони и экстренных протоколов живучести. За суровым внешним видом скрывается верный товарищ, готовый закрыть команду собой.',
    quote: '«Ни один метеорит и ни одна аномалия не пробьют этот борт, пока мои щиты держат заряд.»',
    stats: {
      intelligence: 75,
      bravery: 100,
      endurance: 99,
      specialty: 'Тяжёлая защита и живучесть'
    },
    themeColor: '#7c2d12',
    accentColor: '#fb923c',
    portraitFolder: 'crew_04',
    defaultEmotion: 'stern',
    emotions: ['stern', 'protective']
  },

  crew_05: {
    id: 'crew_05',
    name: 'Карина Кароян',
    title: 'Научный офицер',
    role: 'Ксенохимик и экзобиолог миссии',
    bio: 'Признанный эксперт по внеземным молекулярным соединениям. Именно её спектральные расчёты показали: перехваченный сигнал не случаен и хранит осколки Главной Звезды.',
    quote: '«Сигнал звучит как рецепт праздника. Посмотрим, что в нём окажется на самом деле!»',
    stats: {
      intelligence: 97,
      bravery: 84,
      endurance: 79,
      specialty: 'Ксенохимия и спектроскопия'
    },
    themeColor: '#831843',
    accentColor: '#f472b6',
    portraitFolder: 'crew_05',
    defaultEmotion: 'curious',
    emotions: ['curious', 'excited']
  },

  narrator: {
    id: 'narrator',
    name: 'Бортовой Журнал',
    title: 'Хроника событий',
    role: 'Система протоколирования Аполлон-11',
    bio: 'Официальная запись миссии.',
    quote: '',
    stats: { intelligence: 100, bravery: 100, endurance: 100, specialty: 'Хроники' },
    themeColor: '#334155',
    accentColor: '#94a3b8',
    portraitFolder: '',
    defaultEmotion: '',
    emotions: []
  },

  system: {
    id: 'system',
    name: 'СИСТЕМА СВЯЗИ',
    title: 'ИИ корабля',
    role: 'Автоматический комплекс телеметрии',
    bio: 'Бортовой компьютер Аполлон-11.',
    quote: '',
    stats: { intelligence: 100, bravery: 100, endurance: 100, specialty: 'Телеметрия' },
    themeColor: '#1e293b',
    accentColor: '#38bdf8',
    portraitFolder: '',
    defaultEmotion: '',
    emotions: []
  }
};

export const CREW_MEMBERS_LIST: Character[] = [
  CHARACTERS.crew_01,
  CHARACTERS.crew_02,
  CHARACTERS.crew_03,
  CHARACTERS.crew_04,
  CHARACTERS.crew_05
];
