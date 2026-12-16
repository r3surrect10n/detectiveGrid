import type { SaveData } from '../../../core/save';
import type { EvidenceBoardSpec } from '../../../systems/story/evidenceBoard';

export const SEASON1_CH1_BOARD: EvidenceBoardSpec = {
  seasonId: 's01-mirage',
  chapterTitle: 'Гранд-отель «Мираж»',
  nodes: [
    {
      id: 'ev_baton_card',
      caseId: 's01_c01_lobby',
      title: 'Визитка «Дирижёра»',
      caption: 'На плане лишняя дверь. На красном сургуче отпечаток сломанной дирижёрской палочки.',
      icon: 'baton_card',
      x: 26,
      y: 40,
      tiltDeg: -3,
      unlockLabel: 'Дело #01',
    },
    {
      id: 'ev_blueprint',
      caseId: 's01_c02_dinner',
      title: 'Обрывок чертежа',
      caption: 'Из подкладки папки Финч. Та же дверь зачёркнута. Рядом «М. В.», 1924 год.',
      icon: 'blueprint_corner',
      x: 74,
      y: 40,
      tiltDeg: 2.5,
      unlockLabel: 'Дело #02',
    },
    {
      id: 'ev_patent',
      caseId: 's01_c03_suite',
      title: 'Обгоревший патент',
      caption: 'Из камина Вальтера. Под печатью консорциума читается имя Марты Вэнс.',
      icon: 'patent_letter',
      x: 26,
      y: 60,
      tiltDeg: 2,
      unlockLabel: 'Дело #03',
    },
    {
      id: 'ev_ticket',
      caseId: 's01_c04_roof',
      title: 'Билет на Экспресс',
      caption: 'Из чемодана № 17. Блэквелл, поезд в 23:00. На печати у палочки отколот кончик.',
      icon: 'train_ticket',
      x: 74,
      y: 60,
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
        'На чертеже Финч дверь вычеркнули до открытия отеля. «Дирижёр» прислал мне более раннюю версию. У кого она хранилась?',
    },
    {
      id: 'link_motive',
      from: 'ev_blueprint',
      to: 'ev_patent',
      insightTitle: 'Мотив мести консорциуму',
      insightBody:
        'М. В. — Марта Вэнс. Барон присвоил её проект. Финч, Вальтер и Стерлинг заверили сделку.',
    },
    {
      id: 'link_next_chapter',
      from: 'ev_baton_card',
      to: 'ev_ticket',
      insightTitle: 'Одна печать',
      insightBody:
        'На обеих печатях у палочки отколот кончик. Тот, кто оставил визитку, купил Блэквеллу билет.',
    },
  ],
};

export const SEASON1_CH2_BOARD: EvidenceBoardSpec = {
  seasonId: 's01-mirage',
  chapterTitle: 'Ночной экспресс',
  nodes: [
    {
      id: 'ev_exp_ticket',
      caseId: 's02_c01_carriage',
      title: 'Пробитый билет',
      caption: 'Корешок из коридора первого класса. Штамп «23:00» и след красной ленты.',
      icon: 'punched_ticket',
      x: 26,
      y: 40,
      tiltDeg: -2.5,
      unlockLabel: 'Дело #05',
    },
    {
      id: 'ev_exp_vial',
      caseId: 's02_c02_dining',
      title: 'Флакон снотворного',
      caption: 'Рецепт из «Миража» — на дне выгравирован номер театральной ложи № 7.',
      icon: 'sleep_vial',
      x: 74,
      y: 40,
      tiltDeg: 2.2,
      unlockLabel: 'Дело #06',
    },
    {
      id: 'ev_exp_watch',
      caseId: 's02_c03_sleeper',
      title: 'Часы на 02:00',
      caption: 'Остановились в спальном вагоне № 4. Внутри — маршрутный лист посыльного.',
      icon: 'stopped_watch',
      x: 26,
      y: 60,
      tiltDeg: 1.8,
      unlockLabel: 'Дело #07',
    },
    {
      id: 'ev_exp_poster',
      caseId: 's02_c04_engine',
      title: 'Афиша Оперы',
      caption: 'Из блокнота у стоп-крана. Премьера Авроры завтра в 20:00 — ложа № 7.',
      icon: 'opera_poster',
      x: 74,
      y: 60,
      tiltDeg: -2.2,
      unlockLabel: 'Дело #08',
    },
  ],
  links: [
    {
      id: 'link_exp_route',
      from: 'ev_exp_ticket',
      to: 'ev_exp_watch',
      insightTitle: 'Поезд-ловушка',
      insightBody:
        'Маршрут посыльного совпадает со временем посадки. Всех свидетелей собрали в одном составе намеренно.',
    },
    {
      id: 'link_exp_box7',
      from: 'ev_exp_vial',
      to: 'ev_exp_poster',
      insightTitle: 'Ложа № 7',
      insightBody:
        'Номер на флаконе и в афише один и тот же — «Дирижёр» уже ждёт нас на завтрашней премьере в Опере.',
    },
    {
      id: 'link_exp_opera',
      from: 'ev_exp_watch',
      to: 'ev_exp_poster',
      insightTitle: 'Смена правил',
      insightBody:
        'На обороте афиши приписка: «В Опере маски носят все. Отныне виновный будет лгать вам прямо в глаза».',
    },
  ],
};

export function mirageComplete(save: SaveData): boolean {
  return (
    SEASON1_CH1_BOARD.nodes.every(
      (node) => save.solvedCases[node.caseId] && save.unlockedEvidenceIds.includes(node.id),
    ) && SEASON1_CH1_BOARD.links.every((link) => save.foundBoardLinks.includes(link.id))
  );
}

export function expressComplete(save: SaveData): boolean {
  return (
    SEASON1_CH2_BOARD.nodes.every(
      (node) => save.solvedCases[node.caseId] && save.unlockedEvidenceIds.includes(node.id),
    ) && SEASON1_CH2_BOARD.links.every((link) => save.foundBoardLinks.includes(link.id))
  );
}
