export type ComicArtKey = 'mirage_rain' | 'blackout_bar' | 'conductor_card';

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
};
