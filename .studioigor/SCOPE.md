# Scope — the contract in numbers

What "the game is done" means for this project. The scale is agreed in phase 1,
the numbers are refined in phase 8. Lines are never deleted — they are ticked or marked
`BLOCKED: <why>`. Counted by `scope.py`.

Line syntax:

    - [ ] <name>: <N> <unit> — count: <command that prints a number>

## Reference inventory
Книга Murdoku (Мануэль Гаран): ~100 печатных дел на том, сетки от 5×5 до 9×9 (база) и до 16×15 / 24×24 в экспертных томах; 10–20 комнат и предметов мебели на типовой сетке; односторонняя книга без интерактива, Daily и генератора. Для мобильного web/mini-app релиза наш объём первой версии — законченный Сезон 1 (18 ручных дел, 4 главы, 5×5…9×9) + бесконечный генератор бытовых дел + Daily-режим.

## Contract
- [ ] Дела кампании (Сезон 1 «Гранд-Отель Мираж», 4 главы, 5×5…9×9; готово 4/18 — Глава 1): 18 шт. — count: manual: 4/18 (Глава 1 готова)
- [x] Шаблоны бытовых локаций для Daily и генератора (кофейня, лавка, пекарня, редакция, галерея, библиотека): 6 шт. — count: manual: 6/6 в everydayTemplates.ts
- [ ] Типы правил дедукции (классика + скрытые улики готовы; впереди обзор M05, лжец M06, финал): 4 шт. — count: manual: 1/4 (+ M09 скрытые улики)
- [ ] Комикс-катсцены Сезона 1 в статусе final (CS01 готова, впереди CS02–CS05): 5 шт. — count: manual: 1/5 (CS01)
- [x] Интерактивная Доска улик Сезона 1: 1 шт. — count: manual: 1/1 в BoardScreen.tsx + EvidenceBoard.tsx
- [x] Режимы игры (Кампания-антология, Daily с шерингом, Бесконечная Обычная игра 5×5–8×8): 3 шт. — count: manual: 3/3 в MainMenuScreen.tsx + DailyScreen.tsx
