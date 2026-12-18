export type ComicArtKey =
  | 'mirage_rain'
  | 'blackout_bar'
  | 'conductor_card'
  | 'express_station'
  | 'express_corridor'
  | 'express_sightline';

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
};
