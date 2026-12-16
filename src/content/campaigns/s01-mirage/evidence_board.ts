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

export function mirageComplete(save: SaveData): boolean {
  return (
    SEASON1_CH1_BOARD.nodes.every(
      (node) => save.solvedCases[node.caseId] && save.unlockedEvidenceIds.includes(node.id),
    ) && SEASON1_CH1_BOARD.links.every((link) => save.foundBoardLinks.includes(link.id))
  );
}
