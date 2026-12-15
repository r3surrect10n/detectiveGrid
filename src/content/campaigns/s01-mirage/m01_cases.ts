import type { CaseDef } from '../../../systems/grid/types';

export const M01_CASES: CaseDef[] = [
  // ==================== ДЕЛО #01 (5×5) ====================
  {
    id: 's01_c01_lobby',
    title: 'Дело #01 · Тёмная минута в «Мираже»',
    subtitle: 'Глава 1 · 5×5 · Первая визитка «Дирижёра»',
    intro:
      '22:15. На благотворительном вечере в «Мираже» кто-то дёрнул рубильник. Через сорок секунд люстры вспыхнули — Барон Виктор лежал мёртвым в Баре, а на полу Гостиной остался разбитый кубок шампанского. Осмотри улику, сопоставь показания и восстанови картину преступления.',
    floorplan: {
      size: 5,
      rooms: {
        lounge: { id: 'lounge', name: 'ГОСТИНАЯ', theme: 'emerald' },
        bar: { id: 'bar', name: 'БАР', theme: 'burgundy' },
        dining: { id: 'dining', name: 'ЗАЛ', theme: 'ochre' },
        hall: { id: 'hall', name: 'ХОЛЛ', theme: 'cream' },
      },
      roomGrid: [
        ['lounge', 'lounge', 'lounge', 'bar', 'bar'],
        ['lounge', 'lounge', 'lounge', 'bar', 'bar'],
        ['dining', 'dining', 'dining', 'bar', 'bar'],
        ['dining', 'dining', 'dining', 'hall', 'hall'],
        ['dining', 'dining', 'dining', 'hall', 'hall'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'armchair', rot: 315 },
        { r: 0, c: 2, kind: 'bookshelf', rot: 0 },
        { r: 1, c: 1, kind: 'round_table' },
        { r: 0, c: 3, kind: 'bar_counter', rot: 0 },
        { r: 0, c: 4, kind: 'piano', rot: 0 },
        { r: 2, c: 0, kind: 'dining_table' },
        { r: 3, c: 1, kind: 'sofa', rot: 180 },
        { r: 4, c: 0, kind: 'dining_table' },
        { r: 4, c: 4, kind: 'desk' },
      ],
      doors: [
        { r: 1, c: 2, side: 'right' },
        { r: 2, c: 2, side: 'right' },
        { r: 3, c: 2, side: 'right' },
        { r: 2, c: 3, side: 'bottom' },
      ],
      windows: [
        { r: 0, c: 1, side: 'top' },
        { r: 1, c: 4, side: 'right' },
        { r: 3, c: 0, side: 'left' },
      ],
      evidence: [{ r: 1, c: 0, kind: 'champagne', ownerId: 'clara' }],
    },
    evidenceNotes: [
      {
        r: 1,
        c: 0,
        kind: 'champagne',
        title: 'Разбитый кубок шампанского',
        inspectionNote:
          'На ножке кубка Клары — свежее **пятно шалфея и сливочного соуса** с кухни отеля, а рядом застрял смятый черновик **разгромной газетной статьи о кухне «Миража»** с подписью Барона.',
      },
    ],
    suspects: [
      {
        id: 'clara',
        name: 'Клара',
        initial: 'К',
        portrait: './assets/portraits/clara.webp',
        accent: '#1F4E46',
        ringColor: '#67D5B5',
        evidenceKind: 'champagne',
        clue: '«Когда погас свет, кто-то в панике смахнул **мой бокал**! Сама я никуда не бегала — как сидела **в кресле** в **Гостиной**, так и осталась.»',
        constraints: [
          { type: 'in_room', roomId: 'lounge' },
          { type: 'on_furniture', kind: 'armchair' },
        ],
      },
      {
        id: 'henri',
        name: 'Шеф Анри',
        initial: 'А',
        portrait: './assets/portraits/chef_henri.webp',
        accent: '#7D4834',
        ringColor: '#FF9E6D',
        confession:
          '«Барон грозился опозорить мою кухню в утренних газетах... Никто не оскорбляет шефа Анри безнаказанно!»',
        clue: '«На кухне нечем дышать — я вышел **к окну** подышать ночным воздухом. В **Гостиную** и **Обеденный зал** я в тот вечер даже не заглядывал.»',
        constraints: [
          { type: 'adjacent_to_window' },
          { type: 'not_in_room', roomId: 'lounge' },
          { type: 'not_in_room', roomId: 'dining' },
        ],
      },
      {
        id: 'beatrice',
        name: 'Беатрис',
        initial: 'Б',
        portrait: './assets/portraits/lady_beatrice.webp',
        accent: '#5A2431',
        ringColor: '#E88DA4',
        clue: '«В моём возрасте в потёмках не гуляют, инспектор. Я спокойно отдыхала **на диване** в **Обеденном зале**.»',
        constraints: [
          { type: 'in_room', roomId: 'dining' },
          { type: 'on_furniture', kind: 'sofa' },
        ],
      },
      {
        id: 'ashby',
        name: 'Эшби',
        initial: 'Э',
        portrait: './assets/portraits/lord_ashby.webp',
        accent: '#9E7840',
        ringColor: '#F3C969',
        clue: '«Я слышал, как в темноте чертыхалась **Леди Беатрис** — мы были **в одном зале**, но её диван оставался **севернее меня** (выше по плану).»',
        constraints: [
          { type: 'same_room_as', targetId: 'beatrice' },
          { type: 'south_of', targetId: 'beatrice' },
        ],
      },
      {
        id: 'baron',
        name: 'Барон',
        initial: 'Ж',
        isVictim: true,
        portrait: './assets/portraits/baron_viktor.webp',
        accent: '#214663',
        ringColor: '#90C2FF',
        clue: 'ОСМОТР ТЕЛА: Барон погиб в **Винном баре**. В момент убийства в комнате с ним был **ровно один человек**.',
        constraints: [
          { type: 'in_room', roomId: 'bar' },
          { type: 'alone_with_killer' },
        ],
      },
    ],
    motiveQuestion: {
      prompt: 'Какая улика на месте преступления разоблачает мотив убийцы?',
      options: [
        {
          id: 'm1_article',
          label: 'Черновик разгромной статьи о кухне «Миража» и следы соуса на бокале',
          correct: true,
          wrongFeedback: '',
        },
        {
          id: 'm1_debt',
          label: 'Карточный долг Лорда Эшби за прошлый сезон',
          correct: false,
          wrongFeedback:
            'Гроувз: «Эшби в тот миг вообще находился в Обеденном зале — перепроверь осмотр кубка шампанского!»',
        },
        {
          id: 'm1_poison',
          label: 'Яд в бокале самой Клары',
          correct: false,
          wrongFeedback:
            'Гроувз: «Клара жива и здорова — на кубке нашли следы совсем другого человека. Загляни в Досье → Улики!»',
        },
      ],
    },
    decision: {
      kicker: 'ЗАЦЕПКА «ДИРИЖЁРА» · ДЕЛО #01',
      prompt:
        'Пока Гроувз надевает наручники на Анри, ты замечаешь под салфеткой чёрную визитку с дирижёрской палочкой и точным планом этажа. Что сделаешь?',
      options: [
        {
          id: 'c01_hand_groves',
          title: 'Передать визитку инспектору Гроувзу',
          subtitle: 'Официальный протокол — полиция усилит охрану отеля',
          effectText:
            'Гроувз хмурится: «Дирижёр? Выставляю посты у всех лестниц, Блэквелл. Спасибо за честность!»',
          tag: 'order',
        },
        {
          id: 'c01_keep_secret',
          title: 'Спрятать визитку в свой карман',
          subtitle: 'Не спугнуть кукловода и поймать его на живца',
          effectText:
            'Ты убираешь карточку в пальто. Через час под дверь номера ложится записка: «Люблю игроков с выдержкой, мистер Блэквелл.»',
          tag: 'cunning',
        },
      ],
    },
  },

  // ==================== ДЕЛО #02 (6×6) ====================
  {
    id: 's01_c02_dinner',
    title: 'Дело #02 · Полуночный тост',
    subtitle: 'Глава 1 · 6×6 · Две улики и обрывок чертежа',
    intro:
      'Полночь. После ареста Анри паника не утихла: кто-то позвал гостей на «примирительный тост», где снова всплыла тайна украденного поместья. Раздался звон хрусталя — на полу остались бокал и золотой монокль. Осмотри обе улики и докопайся до истины.',
    floorplan: {
      size: 6,
      rooms: {
        lounge: { id: 'lounge', name: 'ГОСТИНАЯ', theme: 'emerald' },
        bar: { id: 'bar', name: 'БАР', theme: 'burgundy' },
        dining: { id: 'dining', name: 'ЗАЛ', theme: 'ochre' },
        hall: { id: 'hall', name: 'ХОЛЛ', theme: 'cream' },
      },
      roomGrid: [
        ['lounge', 'lounge', 'lounge', 'bar', 'bar', 'bar'],
        ['lounge', 'lounge', 'lounge', 'bar', 'bar', 'bar'],
        ['lounge', 'lounge', 'lounge', 'hall', 'bar', 'bar'],
        ['dining', 'dining', 'lounge', 'hall', 'hall', 'hall'],
        ['dining', 'dining', 'dining', 'hall', 'hall', 'hall'],
        ['dining', 'dining', 'dining', 'hall', 'hall', 'hall'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'armchair', rot: 315 },
        { r: 0, c: 1, kind: 'armchair', rot: 0 },
        { r: 1, c: 0, kind: 'armchair', rot: 270 },
        { r: 1, c: 1, kind: 'round_table' },
        { r: 2, c: 0, kind: 'bookshelf', rot: 270 },
        { r: 2, c: 1, kind: 'sofa', rot: 180 },
        { r: 0, c: 3, kind: 'bar_counter', rot: 270 },
        { r: 1, c: 3, kind: 'bar_counter', rot: 270 },
        { r: 0, c: 5, kind: 'piano', rot: 0 },
        { r: 3, c: 0, kind: 'dining_table' },
        { r: 5, c: 0, kind: 'dining_table' },
        { r: 5, c: 2, kind: 'dining_table' },
        { r: 3, c: 5, kind: 'desk', rot: 90 },
        { r: 5, c: 3, kind: 'plant' },
        { r: 5, c: 5, kind: 'plant' },
      ],
      doors: [
        { r: 2, c: 2, side: 'right' },
        { r: 2, c: 4, side: 'bottom' },
        { r: 3, c: 2, side: 'bottom' },
        { r: 4, c: 2, side: 'right' },
        { r: 5, c: 4, side: 'bottom' },
      ],
      windows: [
        { r: 0, c: 1, side: 'top' },
        { r: 0, c: 4, side: 'top' },
        { r: 1, c: 0, side: 'left' },
        { r: 1, c: 5, side: 'right' },
        { r: 4, c: 0, side: 'left' },
        { r: 5, c: 1, side: 'bottom' },
      ],
      evidence: [
        { r: 1, c: 2, kind: 'champagne', ownerId: 'clara' },
        { r: 2, c: 4, kind: 'monocle', ownerId: 'beatrice' },
      ],
    },
    evidenceNotes: [
      {
        r: 1,
        c: 2,
        kind: 'champagne',
        title: 'Осколки фужера в Гостиной',
        inspectionNote:
          'Фужер разбит **от испуга** — стекло разлетелось веером в сторону двери, никаких следов борьбы в Гостиной нет.',
      },
      {
        r: 2,
        c: 4,
        kind: 'monocle',
        title: 'Золотой монокль на пороге Бара',
        inspectionNote:
          'На цепочке монокля Леди Беатрис зацепилась **ниткой серая купчая 1908 года** на поместье, которое Барон отобрал у её семьи обманом!',
      },
    ],
    suspects: [
      {
        id: 'moreau',
        name: 'Док Моро',
        initial: 'М',
        portrait: './assets/portraits/dr_moreau.webp',
        accent: '#3F5A45',
        ringColor: '#A8DC78',
        clue: '«У меня скверная простуда — **от окон я держусь подальше**! Весь вечер просидел **в кресле** в **Зелёной гостиной**.»',
        constraints: [
          { type: 'in_room', roomId: 'lounge' },
          { type: 'on_furniture', kind: 'armchair' },
          { type: 'not_adjacent_to_window' },
        ],
      },
      {
        id: 'henri',
        name: 'Шеф Анри',
        initial: 'А',
        portrait: './assets/portraits/chef_henri.webp',
        accent: '#7D4834',
        ringColor: '#FF9E6D',
        clue: '«Я зашёл в **Винный бар** и стоял **у окна**, любуясь дождём. В баре кроме меня **не было ни единой души**.»',
        constraints: [
          { type: 'in_room', roomId: 'bar' },
          { type: 'adjacent_to_window' },
          { type: 'alone_in_room' },
        ],
      },
      {
        id: 'ashby',
        name: 'Эшби',
        initial: 'Э',
        portrait: './assets/portraits/lord_ashby.webp',
        accent: '#9E7840',
        ringColor: '#F3C969',
        clue: '«Я не выношу сплетен — стоял **у окна** в **Обеденном зале** в **полном одиночестве**.»',
        constraints: [
          { type: 'in_room', roomId: 'dining' },
          { type: 'adjacent_to_window' },
          { type: 'alone_in_room' },
        ],
      },
      {
        id: 'clara',
        name: 'Клара',
        initial: 'К',
        portrait: './assets/portraits/clara.webp',
        accent: '#1F4E46',
        ringColor: '#67D5B5',
        evidenceKind: 'champagne',
        clue: '«**Бокал** выскользнул из рук прямо в **Зелёной гостиной** — я едва успела отступить на **соседнюю клетку** (или осталась прямо у осколков).»',
        constraints: [
          { type: 'in_room', roomId: 'lounge' },
          { type: 'on_or_adjacent_evidence', kind: 'champagne' },
        ],
      },
      {
        id: 'beatrice',
        name: 'Беатрис',
        initial: 'Б',
        portrait: './assets/portraits/lady_beatrice.webp',
        accent: '#5A2431',
        ringColor: '#E88DA4',
        evidenceKind: 'monocle',
        confession:
          '«Двадцать лет назад Виктор обманом забрал поместье моей семьи. В ту минуту в холле я лишь закрыла старый счёт!»',
        clue: '«От звона стекла я вздрогнула и уронила **монокль** прямо в дверях Бара — сама я уже шагнула через порог в **Холл** (на клетку сразу под моноклем).»',
        constraints: [
          { type: 'in_room', roomId: 'hall' },
          { type: 'on_or_adjacent_evidence', kind: 'monocle' },
        ],
      },
      {
        id: 'baron',
        name: 'Барон',
        initial: 'Ж',
        isVictim: true,
        portrait: './assets/portraits/baron_viktor.webp',
        accent: '#214663',
        ringColor: '#90C2FF',
        clue: 'ОСМОТР ТЕЛА: Барон Виктор погиб в одной из комнат — в тот миг **наедине с ним** находился только убийца.',
        constraints: [{ type: 'alone_with_killer' }],
      },
    ],
    motiveQuestion: {
      prompt: 'Что именно толкнуло убийцу на расправу в Мраморном холле?',
      options: [
        {
          id: 'm2_estate',
          label: 'Месть за семейное поместье — купчая 1908 года зацепилась за цепочку монокля',
          correct: true,
          wrongFeedback: '',
        },
        {
          id: 'm2_cold',
          label: 'Док Моро мстил за отозванную медицинскую лицензию',
          correct: false,
          wrongFeedback:
            'Гроувз: «Моро мирно кашлял в кресле Гостиной — загляни в осмотр золотого монокля!»',
        },
        {
          id: 'm2_champagne',
          label: 'Случайный спор из-за разбитого фужера в Гостиной',
          correct: false,
          wrongFeedback:
            'Гроувз: «В Гостиной следов борьбы нет — настоящая улика на пороге Бара!»',
        },
      ],
    },
    decision: {
      kicker: 'ОБРЫВОК ЧЕРТЕЖА «М.В.» · ДЕЛО #02',
      prompt:
        'В кармане пальто Беатрис оказывается уголок архитектурного чертежа «Миража» с инициалами «М.В.». Беатрис шепчет: «Мне его подсунули утром!» Как поступишь?',
      options: [
        {
          id: 'c02_interrogate_staff',
          title: 'Устроить общий допрос персонала с Гроувзом',
          subtitle: 'Проверить архивы отеля официально и узнать, кто такой «М.В.»',
          effectText:
            'Портье Поль бледнеет при виде чертежа и обещает принести старую папку строителей к утру.',
          tag: 'order',
        },
        {
          id: 'c02_bluff_guests',
          title: 'Объявить за ужином, что ты уже знаешь имя «М.В.»',
          subtitle: 'Психологический блеф — заставить «Дирижёра» сделать ошибку',
          effectText:
            'За столом воцаряется гробовая тишина. Банкир Вальтер резко сжимает бокал и спешит в свой пентхаус...',
          tag: 'cunning',
        },
      ],
    },
  },

  // ==================== ДЕЛО #03 (6×6 · ПЕНТХАУС «АВРОРА») ====================
  {
    id: 's01_c03_suite',
    title: 'Дело #03 · Пентхаус «Аврора»',
    subtitle: 'Глава 1 · 6×6 · Новая планировка с коридором и лоджией',
    intro:
      '01:30. Банкир Вальтер заперся в пентхаусе «Аврора», чтобы сжечь украденный патент «Миража» — но кто-то открыл дверь дубликатом ключа. В длинном коридоре валяется латунный ключ, а у гардеробной — алая роза. Познакомься с новыми гостями, осмотри улики и вычисли убийцу.',
    floorplan: {
      size: 6,
      rooms: {
        study: { id: 'study', name: 'КАБИНЕТ', theme: 'navy' },
        balcony: { id: 'balcony', name: 'ЛОДЖИЯ', theme: 'emerald' },
        corridor: { id: 'corridor', name: 'КОРИДОР', theme: 'cream' },
        bedroom: { id: 'bedroom', name: 'СПАЛЬНЯ', theme: 'burgundy' },
        dressing: { id: 'dressing', name: 'ГАРДЕРОБ', theme: 'ochre' },
      },
      roomGrid: [
        ['study', 'study', 'study', 'balcony', 'balcony', 'balcony'],
        ['study', 'study', 'study', 'balcony', 'balcony', 'balcony'],
        ['corridor', 'corridor', 'corridor', 'corridor', 'corridor', 'balcony'],
        ['bedroom', 'bedroom', 'bedroom', 'dressing', 'dressing', 'balcony'],
        ['bedroom', 'bedroom', 'bedroom', 'dressing', 'dressing', 'balcony'],
        ['bedroom', 'bedroom', 'bedroom', 'dressing', 'dressing', 'balcony'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'bookshelf', rot: 0 },
        { r: 0, c: 5, kind: 'plant' },
        { r: 1, c: 4, kind: 'round_table' },
        { r: 3, c: 0, kind: 'desk', rot: 270 },
        { r: 4, c: 0, kind: 'armchair', rot: 270 },
        { r: 4, c: 2, kind: 'round_table' },
        { r: 5, c: 4, kind: 'desk', rot: 90 },
        { r: 5, c: 5, kind: 'sofa', rot: 180 },
      ],
      doors: [
        { r: 1, c: 1, side: 'bottom' },
        { r: 1, c: 3, side: 'bottom' },
        { r: 2, c: 1, side: 'bottom' },
        { r: 2, c: 4, side: 'bottom' },
        { r: 2, c: 4, side: 'right' },
      ],
      windows: [
        { r: 0, c: 1, side: 'top' },
        { r: 0, c: 4, side: 'top' },
        { r: 3, c: 5, side: 'right' },
        { r: 4, c: 5, side: 'right' },
        { r: 5, c: 1, side: 'bottom' },
      ],
      evidence: [
        { r: 2, c: 1, kind: 'key', ownerId: 'paul' },
        { r: 3, c: 4, kind: 'rose', ownerId: 'irene' },
      ],
    },
    evidenceNotes: [
      {
        r: 2,
        c: 1,
        kind: 'key',
        title: 'Мастер-ключ с красным воском',
        inspectionNote:
          'Это **служебный мастер-ключ старшего консьержа** с гравировкой скрещённых ключей — на бородке свежая **стружка из замка Кабинета**!',
      },
      {
        r: 3,
        c: 4,
        kind: 'rose',
        title: 'Сорванная алая роза',
        inspectionNote:
          'Роза с булавкой Графини Ирэн — она потеряла её, когда спешила из Гардеробной, услышав шум в коридоре.',
      },
    ],
    suspects: [
      {
        id: 'paul',
        name: 'Портье Поль',
        initial: 'П',
        portrait: './assets/portraits/concierge_paul.webp',
        accent: '#6E4E35',
        ringColor: '#E5B07A',
        evidenceKind: 'key',
        confession:
          '«Вальтер угрожал сдать меня за подделку регистрационных книг! Я взял мастер-ключ и вошёл в Кабинет, пока он жёг бумаги...»',
        clue: '«Я обронил **связку ключей** в суматохе, но сам в тот миг **не был ни в Коридоре, ни в Спальне** — хотя стоял **вплотную к клетке с ключом**!»',
        constraints: [
          { type: 'on_or_adjacent_evidence', kind: 'key' },
          { type: 'not_in_room', roomId: 'corridor' },
          { type: 'not_in_room', roomId: 'bedroom' },
        ],
      },
      {
        id: 'leon',
        name: 'Леон',
        initial: 'Л',
        portrait: './assets/portraits/pianist_leon.webp',
        accent: '#342A4F',
        ringColor: '#B79CED',
        clue: '«Я поднимался за нотами — в момент крика шёл по **Коридору** и заметил прямо рядом с собой **алую розу** на пороге Гардероба.»',
        constraints: [
          { type: 'in_room', roomId: 'corridor' },
          { type: 'on_or_adjacent_evidence', kind: 'rose' },
        ],
      },
      {
        id: 'irene',
        name: 'Графиня Ирэн',
        initial: 'И',
        portrait: './assets/portraits/countess_irene.webp',
        accent: '#264B59',
        ringColor: '#76D7EA',
        evidenceKind: 'rose',
        clue: '«Я примеряла меховую накидку в **Гардеробе** прямо рядом со своей **розой**, причём **левее по плану**, чем маячивший в коридоре **Леон**.»',
        constraints: [
          { type: 'in_room', roomId: 'dressing' },
          { type: 'on_or_adjacent_evidence', kind: 'rose' },
          { type: 'west_of', targetId: 'leon' },
        ],
      },
      {
        id: 'moreau',
        name: 'Док Моро',
        initial: 'М',
        portrait: './assets/portraits/dr_moreau.webp',
        accent: '#3F5A45',
        ringColor: '#A8DC78',
        clue: '«Вальтер звал меня из-за мигрени — я ждал его **в кресле** в **Спальне** и никуда не выходил.»',
        constraints: [
          { type: 'in_room', roomId: 'bedroom' },
          { type: 'on_furniture', kind: 'armchair' },
        ],
      },
      {
        id: 'clara',
        name: 'Клара',
        initial: 'К',
        portrait: './assets/portraits/clara.webp',
        accent: '#1F4E46',
        ringColor: '#67D5B5',
        clue: '«Мне нужно было отдышаться после сегодняшнего вечера — я сидела **на диване** на **Лоджии** и смотрела на дождь.»',
        constraints: [
          { type: 'in_room', roomId: 'balcony' },
          { type: 'on_furniture', kind: 'sofa' },
        ],
      },
      {
        id: 'walter',
        name: 'Вальтер',
        initial: 'Ж',
        isVictim: true,
        portrait: './assets/portraits/banker_walter.webp',
        accent: '#3E4F4C',
        ringColor: '#90C2FF',
        clue: 'ОСМОТР ТЕЛА: Банкир Вальтер убит в **Кабинете** у сейфа. В момент нападения **наедине с ним** был ровно один человек.',
        constraints: [
          { type: 'in_room', roomId: 'study' },
          { type: 'alone_with_killer' },
        ],
      },
    ],
    motiveQuestion: {
      prompt: 'Как убийца проник в запертый Кабинет банкира Вальтера?',
      options: [
        {
          id: 'm3_masterkey',
          label: 'Открыл дверь служебным мастер-ключом консьержа (на бородке стружка из замка)',
          correct: true,
          wrongFeedback: '',
        },
        {
          id: 'm3_balcony',
          label: 'Залез через панорамную Лоджию со стороны Клары',
          correct: false,
          wrongFeedback:
            'Гроувз: «Клара никого на Лоджии не видела — осмотри латунный ключ в Коридоре!»',
        },
        {
          id: 'm3_rose',
          label: 'Использовал булавку от алой розы Графини Ирэн как отмычку',
          correct: false,
          wrongFeedback:
            'Гроувз: «Ирэн была в Гардеробе — в замке Кабинета остались следы настоящего ключа!»',
        },
      ],
    },
    decision: {
      kicker: 'ВЫРЕЗКА О ПАТЕНТЕ · ДЕЛО #03',
      prompt:
        'Из камина Вальтера ты успеваешь выхватить обгоревший документ: консорциум украл проект «Миража» у архитектора Марты Вэнс. Половина бумаг компрометирует и пианиста Леона Вэнса — её брата. Что сделаешь?',
      options: [
        {
          id: 'c03_file_patent',
          title: 'Приобщить весь документ к делу Скотленд-Ярда',
          subtitle: 'Раскрыть родство Леона с архитектором — пусть закон разбирается сам',
          effectText:
            'Гроувз ошеломлён: «Так пианист Леон — её брат?! Беру его под наблюдение прямо сейчас!»',
          tag: 'order',
        },
        {
          id: 'c03_confront_leon',
          title: 'Сначала прижать Леона один на один на крыше',
          subtitle: 'Узнать планы «Дирижёра» до того, как вмешается полиция',
          effectText:
            'Леон смотрит на обгоревший лист и тихо произносит: «Вы умнее, чем она думала, Блэквелл. Встретимся в Зимнем саду.»',
          tag: 'cunning',
        },
      ],
    },
  },

  // ==================== ДЕЛО #04 (7×7 · ФИНАЛ ГЛАВЫ 1: ЗИМНИЙ САД) ====================
  {
    id: 's01_c04_roof',
    title: 'Дело #04 · Зимний сад на крыше',
    subtitle: 'Финал Главы 1 · 7×7 · 5 комнат, 7 героев и билет на Экспресс',
    intro:
      '03:00. Перед самым отъездом на «Ночной экспресс» в Зимнем саду на крыше отеля снова звучит тревога — в Библиотеке найден мёртвым нотариус консорциума Эдвард Стерлинг. На террасе остался разбитый бинокль, а у лифта — служебный ключ. Реконструируй финал Главы 1!',
    floorplan: {
      size: 7,
      rooms: {
        garden: { id: 'garden', name: 'ОРАНЖЕРЕЯ', theme: 'emerald' },
        terrace: { id: 'terrace', name: 'ТЕРРАСА', theme: 'cream' },
        billiards: { id: 'billiards', name: 'БИЛЬЯРД', theme: 'burgundy' },
        elevator: { id: 'elevator', name: 'ЛИФТ', theme: 'ochre' },
        library: { id: 'library', name: 'БИБЛИОТЕКА', theme: 'navy' },
      },
      roomGrid: [
        ['garden', 'garden', 'garden', 'garden', 'terrace', 'terrace', 'terrace'],
        ['garden', 'garden', 'garden', 'garden', 'terrace', 'terrace', 'terrace'],
        ['garden', 'garden', 'garden', 'garden', 'terrace', 'terrace', 'terrace'],
        ['billiards', 'billiards', 'billiards', 'elevator', 'elevator', 'library', 'library'],
        ['billiards', 'billiards', 'billiards', 'elevator', 'elevator', 'library', 'library'],
        ['billiards', 'billiards', 'billiards', 'elevator', 'elevator', 'library', 'library'],
        ['billiards', 'billiards', 'billiards', 'elevator', 'elevator', 'library', 'library'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'armchair', rot: 315 },
        { r: 0, c: 1, kind: 'plant' },
        { r: 1, c: 2, kind: 'plant' },
        { r: 0, c: 6, kind: 'round_table' },
        { r: 1, c: 4, kind: 'armchair', rot: 270 },
        { r: 3, c: 1, kind: 'billiard_table', rot: 0 },
        { r: 4, c: 1, kind: 'armchair', rot: 180 },
        { r: 5, c: 0, kind: 'round_table' },
        { r: 5, c: 2, kind: 'sofa', rot: 180 },
        { r: 4, c: 6, kind: 'bookshelf', rot: 90 },
        { r: 6, c: 3, kind: 'desk', rot: 180 },
        { r: 6, c: 6, kind: 'sofa', rot: 180 },
      ],
      doors: [
        { r: 2, c: 3, side: 'right' },
        { r: 2, c: 3, side: 'bottom' },
        { r: 2, c: 4, side: 'bottom' },
        { r: 4, c: 2, side: 'right' },
        { r: 4, c: 4, side: 'right' },
      ],
      windows: [
        { r: 0, c: 2, side: 'top' },
        { r: 0, c: 5, side: 'top' },
        { r: 1, c: 6, side: 'right' },
        { r: 4, c: 0, side: 'left' },
        { r: 6, c: 1, side: 'bottom' },
      ],
      evidence: [
        { r: 2, c: 4, kind: 'opera_glasses', ownerId: 'leon' },
        { r: 5, c: 4, kind: 'key', ownerId: 'irene' },
      ],
    },
    evidenceNotes: [
      {
        r: 2,
        c: 4,
        kind: 'opera_glasses',
        title: 'Театральный бинокль с треснувшей линзой',
        inspectionNote:
          'Через этот бинокль Леон следил за входом в Библиотеку — на стекле осталась **крошка табака** и записка «Встреча на Экспрессе в 23:00».',
      },
      {
        r: 5,
        c: 4,
        kind: 'key',
        title: 'Билет на «Ночной экспресс» и ключ',
        inspectionNote:
          'Рядом с ключом от Библиотеки лежит **серьга с изумрудом и жемчугом** — точь-в-точь как у Графини Ирэн, плюс золотой билет на «Ночной экспресс»!',
      },
    ],
    suspects: [
      {
        id: 'clara',
        name: 'Клара',
        initial: 'К',
        portrait: './assets/portraits/clara.webp',
        accent: '#1F4E46',
        ringColor: '#67D5B5',
        clue: '«Я пряталась от сквозняка **в кресле** в **Оранжерее** — оттуда даже не видно Библиотеку.»',
        constraints: [
          { type: 'in_room', roomId: 'garden' },
          { type: 'on_furniture', kind: 'armchair' },
        ],
      },
      {
        id: 'ashby',
        name: 'Эшби',
        initial: 'Э',
        portrait: './assets/portraits/lord_ashby.webp',
        accent: '#9E7840',
        ringColor: '#F3C969',
        clue: '«Я курил сигару **в кресле** на **Террасе** — единственный свежий воздух на этой проклятой крыше.»',
        constraints: [
          { type: 'in_room', roomId: 'terrace' },
          { type: 'on_furniture', kind: 'armchair' },
        ],
      },
      {
        id: 'leon',
        name: 'Леон',
        initial: 'Л',
        portrait: './assets/portraits/pianist_leon.webp',
        accent: '#342A4F',
        ringColor: '#B79CED',
        evidenceKind: 'opera_glasses',
        clue: '«Признаюсь, я наблюдал за дверью из **Оранжереи** — стоял **вплотную к биноклю**, который вы нашли на пороге Террасы.»',
        constraints: [
          { type: 'in_room', roomId: 'garden' },
          { type: 'on_or_adjacent_evidence', kind: 'opera_glasses' },
        ],
      },
      {
        id: 'moreau',
        name: 'Док Моро',
        initial: 'М',
        portrait: './assets/portraits/dr_moreau.webp',
        accent: '#3F5A45',
        ringColor: '#A8DC78',
        clue: '«Я присел **в кресле** в **Бильярдной**, чтобы перевести дух — сердце уже не то для таких ночей.»',
        constraints: [
          { type: 'in_room', roomId: 'billiards' },
          { type: 'on_furniture', kind: 'armchair' },
        ],
      },
      {
        id: 'henri',
        name: 'Шеф Анри',
        initial: 'А',
        portrait: './assets/portraits/chef_henri.webp',
        accent: '#7D4834',
        ringColor: '#FF9E6D',
        clue: '«Меня привели на очную ставку в **Бильярдную** — я сидел **на диване** и не спускал глаз с Моро.»',
        constraints: [
          { type: 'in_room', roomId: 'billiards' },
          { type: 'on_furniture', kind: 'sofa' },
        ],
      },
      {
        id: 'irene',
        name: 'Графиня Ирэн',
        initial: 'И',
        portrait: './assets/portraits/countess_irene.webp',
        accent: '#264B59',
        ringColor: '#76D7EA',
        evidenceKind: 'key',
        confession:
          '«Стерлинг знал, что мои акции консорциума — фальшивка! Мне нужен был только его чемодан и билет на Ночной экспресс...»',
        clue: '«Я устала от этой суеты и отдыхала **на диване** — только точно **не в Бильярдной** и **не в Оранжерее**!»',
        constraints: [
          { type: 'on_furniture', kind: 'sofa' },
          { type: 'not_in_room', roomId: 'billiards' },
          { type: 'not_in_room', roomId: 'garden' },
        ],
      },
      {
        id: 'walter',
        name: 'Стерлинг',
        initial: 'Ж',
        isVictim: true,
        portrait: './assets/portraits/banker_walter.webp',
        accent: '#3E4F4C',
        ringColor: '#90C2FF',
        clue: 'ОСМОТР ТЕЛА: Нотариус Стерлинг погиб в **Библиотеке**. В тот миг **наедине с ним** находился только убийца.',
        constraints: [
          { type: 'in_room', roomId: 'library' },
          { type: 'alone_with_killer' },
        ],
      },
    ],
    motiveQuestion: {
      prompt: 'Какая улика на крыше окончательно связала убийцу с Библиотекой?',
      options: [
        {
          id: 'm4_earring',
          label: 'Изумрудно-жемчужная серьга Графини Ирэн рядом с ключом от Библиотеки',
          correct: true,
          wrongFeedback: '',
        },
        {
          id: 'm4_binoculars',
          label: 'Треснувший бинокль Леона на пороге Террасы',
          correct: false,
          wrongFeedback:
            'Гроувз: «Леон наблюдал из Оранжереи — в Библиотеку он не заходил. Проверь вторую улику у лифта!»',
        },
        {
          id: 'm4_cigar',
          label: 'Сигара Лорда Эшби на Террасе',
          correct: false,
          wrongFeedback:
            'Гроувз: «Эшби не покидал Террасу — осмотри улику у Лифтового холла!»',
        },
      ],
    },
    decision: {
      kicker: 'ФИНАЛ ГЛАВЫ 1 · ПОСАДКА НА «НОЧНОЙ ЭКСПРЕСС»',
      prompt:
        'Четыре дела в «Мираже» закрыты, но в твоей руке — золотой билет «Дирижёра» на «Ночной экспресс» в 23:00. Как ты поедешь в Главу 2?',
      options: [
        {
          id: 'c04_bring_groves',
          title: 'Взять инспектора Гроувза с собой в поезд',
          subtitle: 'Силовой вариант — вооружённая поддержка, но «Дирижёр» будет осторожнее',
          effectText:
            'Гроувз застёгивает плащ: «Куда вы — туда и я, Блэквелл! Поймаем этого музыканта в вагоне-ресторане!»',
          tag: 'order',
        },
        {
          id: 'c04_go_incognito',
          title: 'Сесть в «Ночной экспресс» инкогнито одному',
          subtitle: 'Скрытая игра — «Дирижёр» откроет карты быстрее, но без страховки',
          effectText:
            'Ты поднимаешь воротник и шагаешь в пар перрона. В купе уже ждёт конверт с алой печатью: «Добро пожаловать во Второй акт.»',
          tag: 'cunning',
        },
      ],
    },
  },
];
