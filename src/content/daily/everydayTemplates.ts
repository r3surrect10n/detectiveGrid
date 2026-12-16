import type { EverydayDifficulty } from '../../systems/grid/types';
import type { EvidenceKind } from '../../view/EvidenceSvg';
import type { FloorplanSpec } from '../../view/FloorplanView';

export interface EverydayTemplate {
  id: string;
  difficulty: EverydayDifficulty;
  name: string;
  headline: string;
  introTemplate: string;
  floorplan: FloorplanSpec;
  roomLabelsGenitive: Record<string, string>;
  roomLabelsPrepositional: Record<string, string>;
  roomLabelsAccusative: Record<string, string>;
  evidenceKinds: EvidenceKind[];
}

export interface DifficultyTierMeta {
  id: EverydayDifficulty;
  label: string;
  size: number;
  sublabel: string;
}

export const DIFFICULTY_META: Record<EverydayDifficulty, DifficultyTierMeta> = {
  easy: { id: 'easy', label: 'Лёгкий', size: 5, sublabel: '5×5 · Быстрая разминка' },
  medium: { id: 'medium', label: 'Средний', size: 6, sublabel: '6×6 · Разветвлённый план' },
  hard: { id: 'hard', label: 'Сложный', size: 7, sublabel: '7×7 · Галерея и 2 улики' },
  expert: { id: 'expert', label: 'Эксперт', size: 8, sublabel: '8×8 · 6 комнат, 8 героев' },
};

export const EVERYDAY_TEMPLATES: EverydayTemplate[] = [
  // ==================== 1. ЛЁГКИЙ (5×5) — КОФЕЙНЯ «ЗЕРНО» ====================
  {
    id: 'easy_cafe_5x5',
    difficulty: 'easy',
    name: 'Кофейня «Зерно»',
    headline: 'Утренний переполох в кофейне «Зерно»',
    introTemplate:
      '08:40. В кофейне «Зерно» сорвало клапан кофемашины — зал затянуло паром, а когда дымка рассеялась, владелец Олег лежал без сознания. Восстанови по показаниям гостей, кто где стоял (по 1 человеку в ряду и столбце): с Олегом в одной комнате оказался ровно один человек.',
    roomLabelsGenitive: {
      veranda: 'Веранды',
      bar: 'Барной зоны',
      main: 'Кофейного зала',
      reading: 'Читальни',
    },
    roomLabelsPrepositional: {
      veranda: 'Веранде',
      bar: 'Барной зоне',
      main: 'Кофейном зале',
      reading: 'Читальне',
    },
    roomLabelsAccusative: {
      veranda: 'Веранду',
      bar: 'Барную зону',
      main: 'Кофейный зал',
      reading: 'Читальню',
    },
    evidenceKinds: ['latte', 'glasses', 'notebook'],
    floorplan: {
      size: 5,
      rooms: {
        veranda: { id: 'veranda', name: 'ВЕРАНДА', theme: 'emerald' },
        bar: { id: 'bar', name: 'БАР', theme: 'burgundy' },
        main: { id: 'main', name: 'КОФЕЙНЫЙ ЗАЛ', theme: 'ochre' },
        reading: { id: 'reading', name: 'ЧИТАЛЬНЯ', theme: 'cream' },
      },
      roomGrid: [
        ['veranda', 'veranda', 'veranda', 'bar', 'bar'],
        ['veranda', 'veranda', 'bar', 'bar', 'bar'],
        ['main', 'main', 'main', 'bar', 'bar'],
        ['main', 'main', 'main', 'reading', 'reading'],
        ['main', 'main', 'main', 'reading', 'reading'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'armchair', rot: 315 },
        { r: 0, c: 2, kind: 'plant' },
        { r: 1, c: 1, kind: 'plant' },
        { r: 0, c: 4, kind: 'cafe_counter', rot: 90 },
        { r: 2, c: 0, kind: 'dining_table' },
        { r: 3, c: 1, kind: 'sofa', rot: 180 },
        { r: 4, c: 4, kind: 'bookshelf', rot: 180 },
        { r: 3, c: 4, kind: 'armchair', rot: 90 },
      ],
      doors: [
        { r: 0, c: 2, side: 'right' },
        { r: 1, c: 1, side: 'bottom' },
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

  // ==================== 2. ЛЁГКИЙ (5×5) — АНТИКВАРНАЯ ЛАВКА «МАЯТНИК» ====================
  {
    id: 'easy_antique_5x5',
    difficulty: 'easy',
    name: 'Антикварная лавка «Маятник»',
    headline: 'Пропажа маятника в лавке антиквариата',
    introTemplate:
      '16:05. Когда старинные часы пробили четыре, в антикварной лавке «Маятник» сработала сигнализация, а владелец Олег упал без чувств. Определи по показаниям посетителей, где кто находился (по 1 человеку в ряду и столбце) — виновник остался с Олегом наедине.',
    roomLabelsGenitive: {
      music: 'Музыкального угла',
      salon: 'Салона',
      archive: 'Архива',
      entry: 'Прихожей',
    },
    roomLabelsPrepositional: {
      music: 'Музыкальном углу',
      salon: 'Салоне',
      archive: 'Архиве',
      entry: 'Прихожей',
    },
    roomLabelsAccusative: {
      music: 'Музыкальный угол',
      salon: 'Салон',
      archive: 'Архив',
      entry: 'Прихожую',
    },
    evidenceKinds: ['pocket_watch', 'monocle', 'key', 'dagger'],
    floorplan: {
      size: 5,
      rooms: {
        music: { id: 'music', name: 'МУЗЫКА', theme: 'navy' },
        salon: { id: 'salon', name: 'САЛОН', theme: 'burgundy' },
        archive: { id: 'archive', name: 'АРХИВ', theme: 'ochre' },
        entry: { id: 'entry', name: 'ПРИХОЖАЯ', theme: 'cream' },
      },
      roomGrid: [
        ['music', 'music', 'salon', 'salon', 'salon'],
        ['music', 'music', 'salon', 'salon', 'salon'],
        ['archive', 'archive', 'archive', 'salon', 'salon'],
        ['archive', 'archive', 'entry', 'entry', 'entry'],
        ['archive', 'archive', 'entry', 'entry', 'entry'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'piano', rot: 0 },
        { r: 1, c: 0, kind: 'armchair', rot: 270 },
        { r: 0, c: 4, kind: 'fireplace', rot: 0 },
        { r: 2, c: 0, kind: 'bookshelf', rot: 270 },
        { r: 2, c: 3, kind: 'sofa', rot: 180 },
        { r: 3, c: 4, kind: 'desk', rot: 90 },
      ],
      doors: [
        { r: 1, c: 1, side: 'right' },
        { r: 1, c: 1, side: 'bottom' },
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

  // ==================== 3. СРЕДНИЙ (6×6) — ПЕКАРНЯ «КРУАССАН» ====================
  {
    id: 'medium_bakery_6x6',
    difficulty: 'medium',
    name: 'Пекарня «Круассан»',
    headline: 'Кража рецепта в пекарне «Круассан»',
    introTemplate:
      '07:15. Перед самым открытием в пекарне «Круассан» исчезла папка с фирменными рецептами, а владелец Олег найден оглушённым. Восстанови картину по показаниям всех шестерых (по 1 человеку в ряду и столбце) и найди виновника.',
    roomLabelsGenitive: {
      terrace: 'Зелёной террасы',
      kitchen: 'Кондитерской',
      showcase: 'Витринного зала',
      office: 'Приёмной',
    },
    roomLabelsPrepositional: {
      terrace: 'Зелёной террасе',
      kitchen: 'Кондитерской',
      showcase: 'Витринном зале',
      office: 'Приёмной',
    },
    roomLabelsAccusative: {
      terrace: 'Зелёную террасу',
      kitchen: 'Кондитерскую',
      showcase: 'Витринный зал',
      office: 'Приёмную',
    },
    evidenceKinds: ['latte', 'notebook', 'glasses', 'key'],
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
        { r: 1, c: 0, kind: 'plant' },
        { r: 2, c: 0, kind: 'plant' },
        { r: 2, c: 1, kind: 'armchair', rot: 180 },
        { r: 0, c: 3, kind: 'cafe_counter', rot: 270 },
        { r: 1, c: 3, kind: 'cafe_counter', rot: 270 },
        { r: 3, c: 0, kind: 'dining_table' },
        { r: 5, c: 0, kind: 'sofa', rot: 180 },
        { r: 4, c: 5, kind: 'bookshelf', rot: 90 },
        { r: 5, c: 5, kind: 'desk', rot: 180 },
      ],
      doors: [
        { r: 1, c: 2, side: 'right' },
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

  // ==================== 4. СРЕДНИЙ (6×6) — РЕДАКЦИЯ «ВЕСТНИК» ====================
  {
    id: 'medium_newsroom_6x6',
    difficulty: 'medium',
    name: 'Редакция «Вестник»',
    headline: 'Утечка номера в редакции «Вестник»',
    introTemplate:
      '21:30. За полчаса до сдачи тиража в редакции вырубили свет — флешка с расследованием исчезла, а главный редактор Олег найден без чувств. Вычисли по показаниям сотрудников и гостей, кто остался с Олегом в одной комнате наедине.',
    roomLabelsGenitive: {
      editor: 'Кабинета редактора',
      openspace: 'Опенспейса',
      corridor: 'Коридора',
      buffet: 'Буфета',
      meeting: 'Переговорной',
    },
    roomLabelsPrepositional: {
      editor: 'Кабинете редактора',
      openspace: 'Опенспейсе',
      corridor: 'Коридоре',
      buffet: 'Буфете',
      meeting: 'Переговорной',
    },
    roomLabelsAccusative: {
      editor: 'Кабинет редактора',
      openspace: 'Опенспейс',
      corridor: 'Коридор',
      buffet: 'Буфет',
      meeting: 'Переговорную',
    },
    evidenceKinds: ['notebook', 'letter', 'glasses', 'latte'],
    floorplan: {
      size: 6,
      rooms: {
        editor: { id: 'editor', name: 'КАБИНЕТ', theme: 'navy' },
        openspace: { id: 'openspace', name: 'ОПЕНСПЕЙС', theme: 'ochre' },
        corridor: { id: 'corridor', name: 'КОРИДОР', theme: 'cream' },
        buffet: { id: 'buffet', name: 'БУФЕТ', theme: 'burgundy' },
        meeting: { id: 'meeting', name: 'ПЕРЕГОВОРНАЯ', theme: 'emerald' },
      },
      roomGrid: [
        ['editor', 'editor', 'editor', 'openspace', 'openspace', 'openspace'],
        ['editor', 'editor', 'editor', 'openspace', 'openspace', 'openspace'],
        ['corridor', 'corridor', 'corridor', 'corridor', 'corridor', 'openspace'],
        ['buffet', 'buffet', 'buffet', 'meeting', 'meeting', 'meeting'],
        ['buffet', 'buffet', 'buffet', 'meeting', 'meeting', 'meeting'],
        ['buffet', 'buffet', 'buffet', 'meeting', 'meeting', 'meeting'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'bookshelf', rot: 0 },
        { r: 1, c: 0, kind: 'armchair', rot: 270 },
        { r: 0, c: 5, kind: 'desk', rot: 90 },
        { r: 3, c: 0, kind: 'cafe_counter', rot: 270 },
        { r: 5, c: 1, kind: 'dining_table' },
        { r: 4, c: 4, kind: 'round_table' },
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
        { r: 4, c: 0, side: 'left' },
        { r: 5, c: 3, side: 'bottom' },
      ],
      evidence: [],
    },
  },

  // ==================== 5. СЛОЖНЫЙ (7×7) — ГАЛЕРЕЯ «АВАНГАРД» ====================
  {
    id: 'hard_gallery_7x7',
    difficulty: 'hard',
    name: 'Галерея «Авангард»',
    headline: 'Ночной вернисаж в галерее «Авангард»',
    introTemplate:
      '23:10. На закрытом превью выставки пропала раритетная миниатюра, а куратор Олег обнаружен без сознания в одном из залов. Сопоставь показания всех семерых участников (по 1 в ряду и столбце) и найди виновника!',
    roomLabelsGenitive: {
      conservatory: 'Оранжереи',
      hall: 'Главного зала',
      sculpture: 'Зала скульптур',
      artlib: 'Библиотеки искусств',
      curator: 'Кабинета куратора',
    },
    roomLabelsPrepositional: {
      conservatory: 'Оранжерее',
      hall: 'Главном зале',
      sculpture: 'Зале скульптур',
      artlib: 'Библиотеке искусств',
      curator: 'Кабинете куратора',
    },
    roomLabelsAccusative: {
      conservatory: 'Оранжерею',
      hall: 'Главный зал',
      sculpture: 'Зал скульптур',
      artlib: 'Библиотеку искусств',
      curator: 'Кабинет куратора',
    },
    evidenceKinds: ['necklace', 'glove', 'opera_glasses', 'rose'],
    floorplan: {
      size: 7,
      rooms: {
        conservatory: { id: 'conservatory', name: 'ОРАНЖЕРЕЯ', theme: 'emerald' },
        sculpture: { id: 'sculpture', name: 'СКУЛЬПТУРЫ', theme: 'cream' },
        hall: { id: 'hall', name: 'ГЛАВНЫЙ ЗАЛ', theme: 'burgundy' },
        artlib: { id: 'artlib', name: 'БИБЛИОТЕКА', theme: 'navy' },
        curator: { id: 'curator', name: 'КАБИНЕТ', theme: 'ochre' },
      },
      roomGrid: [
        ['conservatory', 'conservatory', 'conservatory', 'conservatory', 'sculpture', 'sculpture', 'sculpture'],
        ['conservatory', 'conservatory', 'conservatory', 'conservatory', 'sculpture', 'sculpture', 'sculpture'],
        ['conservatory', 'conservatory', 'conservatory', 'conservatory', 'sculpture', 'sculpture', 'sculpture'],
        ['hall', 'hall', 'hall', 'curator', 'curator', 'artlib', 'artlib'],
        ['hall', 'hall', 'hall', 'curator', 'curator', 'artlib', 'artlib'],
        ['hall', 'hall', 'hall', 'curator', 'curator', 'artlib', 'artlib'],
        ['hall', 'hall', 'hall', 'curator', 'curator', 'artlib', 'artlib'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'armchair', rot: 315 },
        { r: 0, c: 1, kind: 'plant' },
        { r: 1, c: 2, kind: 'plant' },
        { r: 0, c: 6, kind: 'pedestal' },
        { r: 1, c: 4, kind: 'armchair', rot: 270 },
        { r: 3, c: 0, kind: 'piano', rot: 0 },
        { r: 4, c: 1, kind: 'rug' },
        { r: 5, c: 2, kind: 'sofa', rot: 180 },
        { r: 4, c: 6, kind: 'bookshelf', rot: 90 },
        { r: 6, c: 3, kind: 'desk', rot: 180 },
        { r: 6, c: 6, kind: 'sofa', rot: 180 },
      ],
      doors: [
        { r: 2, c: 3, side: 'right' },
        { r: 2, c: 2, side: 'bottom' },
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
      evidence: [],
    },
  },

  // ==================== 6. ЭКСПЕРТ (8×8) — БИБЛИОТЕКА «АТЛАС» ====================
  {
    id: 'expert_library_8x8',
    difficulty: 'expert',
    name: 'Библиотека «Атлас»',
    headline: 'Исчезновение фолианта в библиотеке «Атлас»',
    introTemplate:
      '00:20. После закрытия городской библиотеки «Атлас» в редком фонде сработал датчик движения — бесценный фолиант пропал, а директор Олег найден оглушённым. 6 залов, 8 человек, 2 улики — восстанови всю расстановку без единой догадки!',
    roomLabelsGenitive: {
      reading: 'Читального зала',
      rare: 'Редкого фонда',
      courtyard: 'Зимнего дворика',
      buffet: 'Буфета',
      lounge: 'Зала отдыха',
      director: 'Кабинета директора',
    },
    roomLabelsPrepositional: {
      reading: 'Читальном зале',
      rare: 'Редком фонде',
      courtyard: 'Зимнем дворике',
      buffet: 'Буфете',
      lounge: 'Зале отдыха',
      director: 'Кабинете директора',
    },
    roomLabelsAccusative: {
      reading: 'Читальный зал',
      rare: 'Редкий фонд',
      courtyard: 'Зимний дворик',
      buffet: 'Буфет',
      lounge: 'Зал отдыха',
      director: 'Кабинет директора',
    },
    evidenceKinds: ['letter', 'pocket_watch', 'notebook', 'glasses', 'dagger'],
    floorplan: {
      size: 8,
      rooms: {
        reading: { id: 'reading', name: 'ЧИТАЛЬНЯ', theme: 'ochre' },
        rare: { id: 'rare', name: 'РЕДКИЙ ФОНД', theme: 'navy' },
        courtyard: { id: 'courtyard', name: 'ЗИМНИЙ ДВОРИК', theme: 'emerald' },
        buffet: { id: 'buffet', name: 'БУФЕТ', theme: 'cream' },
        lounge: { id: 'lounge', name: 'ЗАЛ ОТДЫХА', theme: 'burgundy' },
        director: { id: 'director', name: 'КАБИНЕТ', theme: 'parquet' },
      },
      roomGrid: [
        ['reading', 'reading', 'reading', 'reading', 'courtyard', 'courtyard', 'courtyard', 'courtyard'],
        ['reading', 'reading', 'reading', 'reading', 'courtyard', 'courtyard', 'courtyard', 'courtyard'],
        ['reading', 'reading', 'reading', 'reading', 'courtyard', 'courtyard', 'courtyard', 'courtyard'],
        ['rare', 'rare', 'rare', 'buffet', 'buffet', 'courtyard', 'courtyard', 'courtyard'],
        ['rare', 'rare', 'rare', 'buffet', 'buffet', 'lounge', 'lounge', 'lounge'],
        ['rare', 'rare', 'rare', 'buffet', 'buffet', 'lounge', 'lounge', 'lounge'],
        ['director', 'director', 'director', 'buffet', 'buffet', 'lounge', 'lounge', 'lounge'],
        ['director', 'director', 'director', 'buffet', 'buffet', 'lounge', 'lounge', 'lounge'],
      ],
      furniture: [
        { r: 0, c: 0, kind: 'dining_table' },
        { r: 1, c: 2, kind: 'armchair', rot: 0 },
        { r: 0, c: 7, kind: 'plant' },
        { r: 1, c: 5, kind: 'plant' },
        { r: 2, c: 6, kind: 'armchair', rot: 180 },
        { r: 3, c: 0, kind: 'bookshelf', rot: 270 },
        { r: 5, c: 1, kind: 'sofa', rot: 180 },
        { r: 3, c: 3, kind: 'cafe_counter', rot: 0 },
        { r: 4, c: 7, kind: 'billiard_table', rot: 90 },
        { r: 6, c: 5, kind: 'sofa', rot: 270 },
        { r: 6, c: 0, kind: 'desk', rot: 270 },
        { r: 7, c: 2, kind: 'armchair', rot: 135 },
      ],
      doors: [
        { r: 1, c: 3, side: 'right' },
        { r: 2, c: 2, side: 'bottom' },
        { r: 2, c: 3, side: 'bottom' },
        { r: 3, c: 6, side: 'bottom' },
        { r: 4, c: 2, side: 'right' },
        { r: 4, c: 4, side: 'right' },
        { r: 5, c: 1, side: 'bottom' },
        { r: 6, c: 2, side: 'right' },
      ],
      windows: [
        { r: 0, c: 2, side: 'top' },
        { r: 0, c: 5, side: 'top' },
        { r: 2, c: 7, side: 'right' },
        { r: 4, c: 0, side: 'left' },
        { r: 5, c: 7, side: 'right' },
        { r: 7, c: 1, side: 'bottom' },
        { r: 7, c: 6, side: 'bottom' },
      ],
      evidence: [],
    },
  },
];

export type VoiceTone = 'casual' | 'formal' | 'hurried' | 'observant';

export interface EverydayActor {
  id: string;
  name: string;
  /** Genitive/Dative prepositional label for "рядом с ..." ("Максом", "Полиной") */
  nameInstrumental: string;
  /** Genitive/Accusative comparison label for "выше/левее, чем ..." */
  nameNominative: string;
  gender: 'm' | 'f';
  role: string;
  voiceTone: VoiceTone;
  initial: string;
  portrait: string;
  accent: string;
  ringColor: string;
  confession: string;
}

export const EVERYDAY_ACTORS: EverydayActor[] = [
  {
    id: 'max',
    name: 'Макс',
    nameInstrumental: 'Максом',
    nameNominative: 'Макс',
    gender: 'm',
    role: 'Бариста',
    voiceTone: 'casual',
    initial: 'М',
    portrait: './assets/portraits/m_barista.webp',
    accent: '#5A3E30',
    ringColor: '#E5B07A',
    confession:
      '«Олег хотел уволить всю смену без расчёта и свалить на нас недостачу. Нервы сдали, детектив!»',
  },
  {
    id: 'polina',
    name: 'Полина',
    nameInstrumental: 'Полиной',
    nameNominative: 'Полина',
    gender: 'f',
    role: 'Кондитер',
    voiceTone: 'hurried',
    initial: 'П',
    portrait: './assets/portraits/m_baker.webp',
    accent: '#8E6A38',
    ringColor: '#F3C969',
    confession:
      '«Три года я разрабатывала эти рецепты, а Олег продал их на сторону под своим именем!»',
  },
  {
    id: 'artem',
    name: 'Артём',
    nameInstrumental: 'Артёмом',
    nameNominative: 'Артём',
    gender: 'm',
    role: 'Архитектор',
    voiceTone: 'formal',
    initial: 'А',
    portrait: './assets/portraits/m_designer.webp',
    accent: '#7D4636',
    ringColor: '#FF9E6D',
    confession:
      '«Олег отказался оплачивать проект реконструкции и грозился судом. Да, это сделал я.»',
  },
  {
    id: 'denis',
    name: 'Денис',
    nameInstrumental: 'Денисом',
    nameNominative: 'Денис',
    gender: 'm',
    role: 'Курьер',
    voiceTone: 'hurried',
    initial: 'Д',
    portrait: './assets/portraits/m_courier.webp',
    accent: '#2C5B60',
    ringColor: '#67D5B5',
    confession:
      '«Мне срочно нужны были деньги, а Олег застукал меня у сейфа раньше времени!»',
  },
  {
    id: 'elena',
    name: 'Елена',
    nameInstrumental: 'Еленой',
    nameNominative: 'Елена',
    gender: 'f',
    role: 'Арт-критик',
    voiceTone: 'formal',
    initial: 'Е',
    portrait: './assets/portraits/m_critic.webp',
    accent: '#5A2431',
    ringColor: '#E88DA4',
    confession:
      '«Олег собирался опубликовать компромат о моей прошлой экспертизе. Пришлось закрыть вопрос лично.»',
  },
  {
    id: 'nina',
    name: 'Нина',
    nameInstrumental: 'Ниной',
    nameNominative: 'Нина',
    gender: 'f',
    role: 'Библиотекарь',
    voiceTone: 'observant',
    initial: 'Н',
    portrait: './assets/portraits/m_librarian.webp',
    accent: '#3F5A45',
    ringColor: '#A8DC78',
    confession:
      '«Я всю жизнь берегла этот фонд от коммерсантов вроде Олега — но вы оказались наблюдательнее, чем я думала.»',
  },
  {
    id: 'ilya',
    name: 'Илья',
    nameInstrumental: 'Ильёй',
    nameNominative: 'Илья',
    gender: 'm',
    role: 'Журналист',
    voiceTone: 'observant',
    initial: 'И',
    portrait: './assets/portraits/m_journalist.webp',
    accent: '#7B5E32',
    ringColor: '#B79CED',
    confession:
      '«Олег прятал улики нашего общего расследования — я просто хотел забрать их силой, но переборщил.»',
  },
  {
    id: 'vera',
    name: 'Вера',
    nameInstrumental: 'Верой',
    nameNominative: 'Вера',
    gender: 'f',
    role: 'Флорист',
    voiceTone: 'observant',
    initial: 'В',
    portrait: './assets/portraits/m_florist.webp',
    accent: '#3F5A45',
    ringColor: '#8ED9A0',
    confession:
      '«Олег сорвал мою поставку редких орхидей и отказался платить неустойку. Я просто не выдержала!»',
  },
  {
    id: 'gleb',
    name: 'Глеб',
    nameInstrumental: 'Глебом',
    nameNominative: 'Глеб',
    gender: 'm',
    role: 'Шеф-повар',
    voiceTone: 'formal',
    initial: 'Г',
    portrait: './assets/portraits/m_chef.webp',
    accent: '#7D4636',
    ringColor: '#FF9E6D',
    confession:
      '«Олег хотел заменить всю кухню полуфабрикатами и убрать моё имя из меню. Разговор вышел слишком резким.»',
  },
  {
    id: 'sofia',
    name: 'София',
    nameInstrumental: 'Софией',
    nameNominative: 'София',
    gender: 'f',
    role: 'Художница',
    voiceTone: 'casual',
    initial: 'С',
    portrait: './assets/portraits/m_student.webp',
    accent: '#3C3254',
    ringColor: '#C5A8FF',
    confession:
      '«Это был мой эскиз, а Олег выдал его за находку из частной коллекции! Я пришла забрать своё.»',
  },
  {
    id: 'boris',
    name: 'Борис',
    nameInstrumental: 'Борисом',
    nameNominative: 'Борис',
    gender: 'm',
    role: 'Часовщик',
    voiceTone: 'observant',
    initial: 'Б',
    portrait: './assets/portraits/m_watchmaker.webp',
    accent: '#5C4430',
    ringColor: '#F3C969',
    confession:
      '«Механизм этих часов принадлежал моей семье полвека — Олег выманил его обманом, и я вернул долг.»',
  },
];

export const DAILY_VICTIM: EverydayActor = {
  id: 'oleg',
  name: 'Олег',
  nameInstrumental: 'Олегом',
  nameNominative: 'Олег',
  gender: 'm',
  role: 'Владелец',
  voiceTone: 'formal',
  initial: 'Ж',
  portrait: './assets/portraits/m_owner.webp',
  accent: '#214663',
  ringColor: '#90C2FF',
  confession: '',
};
