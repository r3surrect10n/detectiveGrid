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
      caption: 'На обороте — план Бара с лишней дверью. На углу красный сургуч.',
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
      caption: 'План из папки Финч. Дверь в Бар зачёркнута. «М. В.», 1924 год.',
      icon: 'blueprint_corner',
      x: 74,
      y: 40,
      tiltDeg: 2.5,
      unlockLabel: 'Дело #02',
    },
    {
      id: 'ev_patent',
      caseId: 's01_c03_suite',
      title: 'Вырезка о патенте',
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
      caption: 'На имя Блэквелла. Отправление в 23:00. На сургуче — золотая палочка.',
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
        'На обоих планах есть дверь, которую заложили ещё до открытия отеля. У «Дирижёра» был первый чертёж.',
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
