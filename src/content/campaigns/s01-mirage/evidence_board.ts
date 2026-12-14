import type { EvidenceBoardSpec } from '../../../systems/story/evidenceBoard';

export const SEASON1_CH1_BOARD: EvidenceBoardSpec = {
  seasonId: 's01-mirage',
  chapterTitle: 'Доска улик · Глава 1: Гранд-Отель «Мираж»',
  nodes: [
    {
      id: 'ev_baton_card',
      caseId: 's01_c01_lobby',
      title: 'Визитка «Дирижёра»',
      caption: 'Золотая палочка на чёрном картоне. Подброшена рядом с телом Барона в Винном баре.',
      icon: 'baton_card',
      x: 26,
      y: 26,
      tiltDeg: -3,
      unlockLabel: 'Дело #01',
    },
    {
      id: 'ev_blueprint',
      caseId: 's01_c02_dinner',
      title: 'Обрывок чертежа',
      caption: 'Архитектурный план «Миража» 1924 года с пометкой на полях: «Инициалы М.В.».',
      icon: 'blueprint_corner',
      x: 74,
      y: 28,
      tiltDeg: 2.5,
      unlockLabel: 'Дело #02',
    },
    {
      id: 'ev_patent',
      caseId: 's01_c03_suite',
      title: 'Вырезка о патенте',
      caption: 'Консорциум Барона присвоил проект отеля у молодого архитектора четыре года назад.',
      icon: 'patent_letter',
      x: 27,
      y: 74,
      tiltDeg: 2,
      unlockLabel: 'Дело #03',
    },
    {
      id: 'ev_ticket',
      caseId: 's01_c04_roof',
      title: 'Билет на Экспресс',
      caption: 'Золотой билет в вагон-люкс «Ночного экспресса» на имя мистера Блэквелла. Отправление в 23:00.',
      icon: 'train_ticket',
      x: 73,
      y: 72,
      tiltDeg: -2.5,
      unlockLabel: 'Дело #04',
    },
  ],
  links: [
    {
      id: 'link_architect',
      from: 'ev_baton_card',
      to: 'ev_blueprint',
      insightTitle: 'Почерк архитектора',
      insightBody:
        'Блэквелл: «Обе пометки сделаны одной перьевой ручкой! «Дирижёр» знает каждый сантиметр отеля, потому что сам его проектировал.»',
    },
    {
      id: 'link_motive',
      from: 'ev_blueprint',
      to: 'ev_patent',
      insightTitle: 'Мотив мести консорциуму',
      insightBody:
        'Блэквелл: «Инициалы М.В. на украденном проекте... Он не убивает сам — он подставляет весь консорциум на глазах у полиции!»',
    },
    {
      id: 'link_next_chapter',
      from: 'ev_baton_card',
      to: 'ev_ticket',
      insightTitle: 'Приглашение в Главу 2',
      insightBody:
        'Блэквелл: «Та же сургучная печать на билете. Следующий акт «Дирижёр» назначил в «Ночном экспрессе»!»',
    },
  ],
};
