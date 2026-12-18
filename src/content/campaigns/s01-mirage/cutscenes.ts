export type ComicArtKey =
  | 'mirage_rain'
  | 'blackout_bar'
  | 'conductor_card'
  | 'express_station'
  | 'express_corridor'
  | 'express_sightline'
  | 'opera_box'
  | 'opera_mask'
  | 'liar_rule'
  | 'villa_yacht'
  | 'villa_terrace'
  | 'martha_silhouette'
  | 'martha_confrontation'
  | 'consortium_fall'
  | 'season2_teaser';

export interface ComicPanel {
  id: string;
  art: ComicArtKey;
  speaker: string;
  speakerRole: string;
  speakerColor: string;
  text: string;
}

export interface CutsceneDef {
  id: string;
  title: string;
  kicker: string;
  finishLabel?: string;
  panels: ComicPanel[];
}

export const SEASON1_CUTSCENES: Record<string, CutsceneDef> = {
  CS01: {
    id: 'CS01',
    kicker: 'СЕЗОН 1 · ГЛАВА 1 · 1928',
    title: 'Прибытие в «Гранд-Отель Мираж»',
    panels: [
      {
        id: 'cs01_p1',
        art: 'mirage_rain',
        speaker: 'Артур Блэквелл',
        speakerRole: 'Частный сыщик',
        speakerColor: '#E2C382',
        text: '«Приглашение доставили без конверта. На обороте одна строчка от руки. „В 22:15 не смотрите на часы. Смотрите на гостей“».',
      },
      {
        id: 'cs01_p2',
        art: 'blackout_bar',
        speaker: 'Инспектор Гроувз',
        speakerRole: 'Скотленд-Ярд',
        speakerColor: '#90C2FF',
        text: '«Блэквелл! Барон мёртв. За сорок секунд темноты сюда сбежалась половина отеля. Где он был, когда погас свет? Кто был с ним?»',
      },
      {
        id: 'cs01_p3',
        art: 'conductor_card',
        speaker: 'Записка «Дирижёра»',
        speakerRole: 'Найдена у тела',
        speakerColor: '#F0606D',
        text: '«Для вас я оставил план, мистер Блэквелл. У каждого гостя своя партия. Ваша — услышать, кто вступил первым».',
      },
    ],
  },
  CS02: {
    id: 'CS02',
    kicker: 'СЕЗОН 1 · ГЛАВА 2 · 23:00',
    title: 'Посадка на «Ночной экспресс»',
    panels: [
      {
        id: 'cs02_p1',
        art: 'express_station',
        speaker: 'Артур Блэквелл',
        speakerRole: 'Частный сыщик',
        speakerColor: '#E2C382',
        text: '«В одиннадцать вечера перрон пуст, а состав уже трогается. Билет из чемодана привёл меня прямо в вагон первого класса».',
      },
      {
        id: 'cs02_p2',
        art: 'express_corridor',
        speaker: 'Проводник Марсель',
        speakerRole: 'Ночной экспресс',
        speakerColor: '#90C2FF',
        text: '«Месье Блэквелл! Вагон заперт на ходу, в буфете нашли тело нотариуса! Двери купе оставались приоткрыты — каждый видел своё...»',
      },
      {
        id: 'cs02_p3',
        art: 'express_sightline',
        speaker: 'Записка «Дирижёра»',
        speakerRole: 'Под билетом на полу',
        speakerColor: '#F0606D',
        text: '«В своей комнате видно всё. Но из соседнего купе взгляд проходит только по прямой сквозь открытую дверь — нажмите на улику, чтобы увидеть луч обзора».',
      },
    ],
  },
  CS03: {
    id: 'CS03',
    kicker: 'СЕЗОН 1 · ГЛАВА 3 · 20:00',
    title: 'Премьера в Оперном театре',
    panels: [
      {
        id: 'cs03_p1',
        art: 'opera_box',
        speaker: 'Артур Блэквелл',
        speakerRole: 'Частный сыщик',
        speakerColor: '#E2C382',
        text: '«Афиша из экспресса привела в Королевскую оперу. Занавес ещё не успел опуститься после первого акта, как в бельэтаже погасли люстры».',
      },
      {
        id: 'cs03_p2',
        art: 'opera_mask',
        speaker: 'Дива Аврора',
        speakerRole: 'Примадонна театра',
        speakerColor: '#67D5B5',
        text: '«Месье Блэквелл! В ложе нашли тело импресарио Лоренцо! В этом театре у каждого двойное дно — здесь нельзя верить каждому слову...»',
      },
      {
        id: 'cs03_p3',
        art: 'liar_rule',
        speaker: 'Новое правило · Ложь убийцы',
        speakerRole: 'Записка в программке',
        speakerColor: '#F0606D',
        text: '«Невиновные говорят чистую правду. Но сам УБИЙЦА отныне лжёт в КАЖДОЙ детали показаний: другая комната, другая мебель, другое место у окна!»',
      },
    ],
  },
  CS04: {
    id: 'CS04',
    kicker: 'СЕЗОН 1 · ГЛАВА 4 · 00:30',
    title: 'Прибытие на Островную виллу',
    panels: [
      {
        id: 'cs04_p1',
        art: 'villa_yacht',
        speaker: 'Артур Блэквелл',
        speakerRole: 'Частный сыщик',
        speakerColor: '#E2C382',
        text: '«Из оперы след ведёт через ночной пролив на закрытую виллу лорда Кромвеля. Все уцелевшие члены консорциума и их жертвы — на одном острове».',
      },
      {
        id: 'cs04_p2',
        art: 'villa_terrace',
        speaker: 'Дворецкий Себастьян',
        speakerRole: 'Островная вилла',
        speakerColor: '#90C2FF',
        text: '«Сэр! Море отрезало нас до рассвета, а причал заперт. Мисс Вэнс уже здесь — и просит передать, что финал партитуры начинается сейчас».',
      },
      {
        id: 'cs04_p3',
        art: 'martha_silhouette',
        speaker: 'Марта Вэнс',
        speakerRole: 'Архитектор «Миража»',
        speakerColor: '#F0606D',
        text: '«Добро пожаловать, мистер Блэквелл. Вы раскрыли двенадцать дел — остались четыре последних аккорда. Посмотрим, сумеете ли вы узнать главного соучастника».',
      },
    ],
  },
  CS05: {
    id: 'CS05',
    kicker: 'СЕЗОН 1 · ЭПИЛОГ · РАССВЕТ',
    title: 'Последний аккорд «Дирижёра»',
    finishLabel: 'Завершить Сезон 1 →',
    panels: [
      {
        id: 'cs05_p1',
        art: 'martha_confrontation',
        speaker: 'Марта Вэнс',
        speakerRole: '«Дирижёр»',
        speakerColor: '#67D5B5',
        text: '«Вы блестяще сыграли, Блэквелл. Лорд Эшби годами прятался за моей спиной, финансируя кражу чертежей. Я не пролила ни капли крови — лишь дала каждому правду в руки».',
      },
      {
        id: 'cs05_p2',
        art: 'consortium_fall',
        speaker: 'Инспектор Гроувз',
        speakerRole: 'Скотленд-Ярд',
        speakerColor: '#90C2FF',
        text: '«Полицейский катер у причала! Эшби арестован, архив консорциума изъят, а Марта Вэнс... чёрт возьми, её шлюпка уже ушла в утренний туман!»',
      },
      {
        id: 'cs05_p3',
        art: 'season2_teaser',
        speaker: 'Открытка на столе Блэквелла',
        speakerRole: 'Тизер Сезона 2',
        speakerColor: '#E2C382',
        text: '«Спасибо за партию, детектив. Но консорциум «Миража» был лишь первой скрипкой. Увидимся на борту трансатлантического лайнера «Олимпия». — М. В.»',
      },
    ],
  },
};
