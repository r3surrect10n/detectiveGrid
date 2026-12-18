# Scope — the contract in numbers

What "the game is done" means for this project. The scale is agreed in phase 1,
the numbers are refined in phase 8. Lines are never deleted — they are ticked or marked
`BLOCKED: <why>`. Counted by `scope.py`.

Line syntax:

    - [ ] <name>: <N> <unit> — count: <command that prints a number>

## Reference inventory
Книга Murdoku (Мануэль Гаран): ~100 печатных дел на том, сетки от 5×5 до 9×9 (база) и до 16×15 / 24×24 в экспертных томах; 10–20 комнат и предметов мебели на типовой сетке; односторонняя книга без интерактива, Daily и генератора. Для мобильного web/mini-app релиза наш объём первой версии — законченный Сезон 1 (18 ручных дел, 4 главы, 5×5…9×9) + бесконечный генератор бытовых дел + Daily-режим.

## Contract
- [x] Дела кампании (Сезон 1 «Гранд-Отель Мираж», 4 главы × 4 дела: Мираж #01–#04, Экспресс #05–#08, Опера #09–#12, Вилла #13–#16, сетки 5×5…8×8): 16 шт. — count: manual: 16/16 (Главы 1–4 готовы)
- [x] Шаблоны бытовых локаций для Daily и генератора (кофейня, лавка, пекарня, редакция, галерея, библиотека): 6 шт. — count: manual: 6/6 в everydayTemplates.ts
- [x] Типы правил дедукции (классика + скрытые улики M09 + обзор через двери M05 + ложь убийцы M06 + комбинированный финал): 4 шт. — count: manual: 4/4 в caseVerify.ts + smartHint.ts
- [x] Комикс-катсцены Сезона 1 в статусе final (CS01–CS05 + тизер Сезона 2): 5 шт. — count: manual: 5/5 в cutscenes.ts + ComicCutscene.tsx
- [x] Интерактивные Доски улик Сезона 1 (по 4 карточки и 3 алых нити на каждую из 4 глав, всего 12 нитей): 4 шт. — count: manual: 4/4 в evidence_board.ts + BoardScreen.tsx
- [x] Режимы игры (Кампания-антология 4 главы, Daily с шерингом, Бесконечная Обычная игра 5×5–8×8): 3 шт. — count: manual: 3/3 в MainMenuScreen.tsx + DailyScreen.tsx
