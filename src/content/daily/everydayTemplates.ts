import type { EvidenceKind } from '../../view/EvidenceSvg';
import type { FloorplanSpec } from '../../view/FloorplanView';

export interface EverydayTemplate {
  id: string;
  name: string;
  headline: string;
  introTemplate: string;
  floorplan: FloorplanSpec;
  roomLabelsGenitive: Record<string, string>;
  roomLabelsPrepositional: Record<string, string>;
  evidenceKinds: EvidenceKind[];
}

export const EVERYDAY_TEMPLATES: EverydayTemplate[] = [
  {
    id: 'daily_cafe_5x5',
    name: 'Кофейня «Зерно»',
    headline: 'Утренний инцидент в кофейне «Зерно»',
    introTemplate:
      '08:40. В кофейне «Зерно» хлопнула кофемашина, зал на минуту затянуло паром — а когда пар рассеялся, директор Виктор оказался без сознания (отравленный эспрессо). Восстанови по показаниям гостей, кто где был: по 1 человеку в ряду и столбце. Виновник остался с Виктором в одной зоне наедине.',
    roomLabelsGenitive: {
      main: 'Кофейного зала',
      bar: 'Барной зоны',
      veranda: 'Веранды',
      corner: 'Уголка чтения',
    },
    roomLabelsPrepositional: {
      main: 'Кофейном зале',
      bar: 'Барной зоне',
      veranda: 'Веранде',
      corner: 'Уголке чтения',
    },
    evidenceKinds: ['latte', 'glasses', 'key'],
    floorplan: {
      size: 5,
      rooms: {
        main: { id: 'main', name: 'КОФЕЙНЫЙ ЗАЛ', theme: 'ochre' },
        bar: { id: 'bar', name: 'БАРНАЯ ЗОНА', theme: 'burgundy' },
        veranda: { id: 'veranda', name: 'ВЕРАНДА', theme: 'emerald' },
        corner: { id: 'corner', name: 'УГОЛОК ЧТЕНИЯ', theme: 'cream' },
      },
      roomGrid: [
        ['veranda', 'veranda', 'veranda', 'bar', 'bar'],
        ['veranda', 'veranda', 'veranda', 'bar', 'bar'],
        ['main', 'main', 'main', 'bar', 'bar'],
        ['main', 'main', 'main', 'corner', 'corner'],
        ['main', 'main', 'main', 'corner', 'corner'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'armchair', rot: 315 },
        { r: 0, c: 2, kind: 'plant' },
        { r: 1, c: 1, kind: 'round_table' },
        { r: 0, c: 3, kind: 'bar_counter', rot: 0 },
        { r: 2, c: 0, kind: 'dining_table' },
        { r: 3, c: 1, kind: 'sofa', rot: 180 },
        { r: 4, c: 0, kind: 'plant' },
        { r: 4, c: 4, kind: 'armchair', rot: 135 },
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
        { r: 4, c: 3, side: 'bottom' },
      ],
      evidence: [],
    },
  },
  {
    id: 'daily_bakery_6x6',
    name: 'Пекарня «Круассан»',
    headline: 'Тайна рецепта в пекарне «Круассан»',
    introTemplate:
      '07:15. Перед самым открытием в пекарне «Круассан» пропала тетрадь с фирменным рецептом, а владелец Виктор найден оглушённым. У каждого гостя есть своя версия событий — расставь всех шестерых по плану (по 1 человеку в ряду и столбце) и найди того, кто остался с Виктором наедине.',
    roomLabelsGenitive: {
      showcase: 'Витринного зала',
      kitchen: 'Кондитерской',
      terrace: 'Зелёной террасы',
      office: 'Светлой приёмной',
    },
    roomLabelsPrepositional: {
      showcase: 'Витринном зале',
      kitchen: 'Кондитерской',
      terrace: 'Зелёной террасе',
      office: 'Светлой приёмной',
    },
    evidenceKinds: ['latte', 'glasses', 'rose', 'key'],
    floorplan: {
      size: 6,
      rooms: {
        terrace: { id: 'terrace', name: 'ТЕРРАСА', theme: 'emerald' },
        kitchen: { id: 'kitchen', name: 'КОНДИТЕРСКАЯ', theme: 'burgundy' },
        showcase: { id: 'showcase', name: 'ВИТРИНА', theme: 'ochre' },
        office: { id: 'office', name: 'ПРИЁМНАЯ', theme: 'cream' },
      },
      roomGrid: [
        ['terrace', 'terrace', 'terrace', 'kitchen', 'kitchen', 'kitchen'],
        ['terrace', 'terrace', 'terrace', 'kitchen', 'kitchen', 'kitchen'],
        ['terrace', 'terrace', 'terrace', 'office', 'kitchen', 'kitchen'],
        ['showcase', 'showcase', 'terrace', 'office', 'office', 'office'],
        ['showcase', 'showcase', 'showcase', 'office', 'office', 'office'],
        ['showcase', 'showcase', 'showcase', 'office', 'office', 'office'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'armchair', rot: 315 },
        { r: 1, c: 0, kind: 'armchair', rot: 270 },
        { r: 1, c: 1, kind: 'round_table' },
        { r: 2, c: 0, kind: 'plant' },
        { r: 2, c: 1, kind: 'sofa', rot: 180 },
        { r: 0, c: 3, kind: 'bar_counter', rot: 270 },
        { r: 1, c: 3, kind: 'bar_counter', rot: 270 },
        { r: 3, c: 0, kind: 'dining_table' },
        { r: 5, c: 0, kind: 'dining_table' },
        { r: 5, c: 5, kind: 'plant' },
      ],
      doors: [
        { r: 2, c: 2, side: 'right' },
        { r: 2, c: 3, side: 'right' },
        { r: 3, c: 2, side: 'bottom' },
        { r: 4, c: 2, side: 'right' },
      ],
      windows: [
        { r: 0, c: 1, side: 'top' },
        { r: 0, c: 4, side: 'top' },
        { r: 1, c: 5, side: 'right' },
        { r: 4, c: 0, side: 'left' },
        { r: 5, c: 2, side: 'bottom' },
      ],
      evidence: [],
    },
  },
  {
    id: 'daily_antique_5x5',
    name: 'Антикварная лавка «Маятник»',
    headline: 'Кража часов в лавке «Маятник»',
    introTemplate:
      '16:05. Когда настенные часы пробили четыре, в антикварной лавке «Маятник» сработала сигнализация, а хозяин Виктор упал без чувств. Собери показания всех посетителей на плане (по 1 человеку в ряду и столбце) — виновник оказался с Виктором в одной комнате наедине.',
    roomLabelsGenitive: {
      clocks: 'Зала часов',
      archive: 'Архива',
      salon: 'Салона',
      entry: 'Прихожей',
    },
    roomLabelsPrepositional: {
      clocks: 'Зале часов',
      archive: 'Архиве',
      salon: 'Салоне',
      entry: 'Прихожей',
    },
    evidenceKinds: ['monocle', 'key', 'opera_glasses'],
    floorplan: {
      size: 5,
      rooms: {
        clocks: { id: 'clocks', name: 'ЗАЛ ЧАСОВ', theme: 'navy' },
        salon: { id: 'salon', name: 'САЛОН', theme: 'burgundy' },
        archive: { id: 'archive', name: 'АРХИВ', theme: 'ochre' },
        entry: { id: 'entry', name: 'ПРИХОЖАЯ', theme: 'cream' },
      },
      roomGrid: [
        ['clocks', 'clocks', 'salon', 'salon', 'salon'],
        ['clocks', 'clocks', 'salon', 'salon', 'salon'],
        ['archive', 'archive', 'archive', 'salon', 'salon'],
        ['archive', 'archive', 'entry', 'entry', 'entry'],
        ['archive', 'archive', 'entry', 'entry', 'entry'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'armchair', rot: 315 },
        { r: 1, c: 1, kind: 'round_table' },
        { r: 0, c: 4, kind: 'piano', rot: 0 },
        { r: 2, c: 0, kind: 'bookshelf', rot: 270 },
        { r: 3, c: 3, kind: 'sofa', rot: 180 },
        { r: 4, c: 0, kind: 'plant' },
        { r: 4, c: 4, kind: 'plant' },
      ],
      doors: [
        { r: 1, c: 1, side: 'right' },
        { r: 2, c: 2, side: 'right' },
        { r: 3, c: 1, side: 'right' },
        { r: 2, c: 3, side: 'bottom' },
      ],
      windows: [
        { r: 0, c: 1, side: 'top' },
        { r: 0, c: 3, side: 'top' },
        { r: 1, c: 4, side: 'right' },
        { r: 3, c: 0, side: 'left' },
      ],
      evidence: [],
    },
  },
];

export interface EverydayActor {
  id: string;
  name: string;
  initial: string;
  portrait: string;
  accent: string;
  ringColor: string;
  confession: string;
}

export const EVERYDAY_ACTORS: EverydayActor[] = [
  {
    id: 'clara',
    name: 'Клара',
    initial: 'К',
    portrait: './assets/portraits/clara.webp',
    accent: '#1F4E46',
    ringColor: '#67D5B5',
    confession: '«Он собирался закрыть наше заведение завтра утром! Я просто не могла это допустить!»',
  },
  {
    id: 'henri',
    name: 'Анри',
    initial: 'А',
    portrait: './assets/portraits/chef_henri.webp',
    accent: '#7D4834',
    ringColor: '#FF9E6D',
    confession: '«Десять лет работы, а он присвоил всю славу себе! Да, это был я!»',
  },
  {
    id: 'beatrice',
    name: 'Беатрис',
    initial: 'Б',
    portrait: './assets/portraits/lady_beatrice.webp',
    accent: '#5A2431',
    ringColor: '#E88DA4',
    confession: '«Надо было думать, прежде чем шантажировать старую клиентку. Счёт закрыт!»',
  },
  {
    id: 'ashby',
    name: 'Эшби',
    initial: 'Э',
    portrait: './assets/portraits/lord_ashby.webp',
    accent: '#9E7840',
    ringColor: '#F3C969',
    confession: '«Виктор сам загнал меня в угол со своими долгами. Идеальный план — и вы его раскусили!»',
  },
  {
    id: 'moreau',
    name: 'Моро',
    initial: 'М',
    portrait: './assets/portraits/dr_moreau.webp',
    accent: '#3F5A45',
    ringColor: '#A8DC78',
    confession: '«Никто не верил, что тихий аптекарь способен на такое — кроме вас, детектив.»',
  },
];

export const DAILY_VICTIM: EverydayActor = {
  id: 'viktor',
  name: 'Виктор',
  initial: 'Ж',
  portrait: './assets/portraits/baron_viktor.webp',
  accent: '#214663',
  ringColor: '#90C2FF',
  confession: '',
};
