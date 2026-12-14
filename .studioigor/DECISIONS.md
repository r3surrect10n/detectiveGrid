# Decisions

One line = one decision. `by`: user — the user decided; agent — the agent decided on its own
(the user chose "you decide" or the question wasn't worth their time). A cancelled
decision is not deleted: a new line says "replaces #N".

| # | date | phase | decision | options | by | why |
|---|---|---|---|---|---|---|
| 1 | 2026-12-14 | 0 | project folder: c:\Users\sosnin\Desktop\VibeProjects\Murdoku | — | agent | empty active workspace named Murdoku |
| 2 | 2026-12-14 | 1 | concept: Murdoku-антология для веба и mini-apps (Сезон 1 'Гранд-Отель Мираж' 1920-30-х + бытовые Daily и генератор) | — | user | итоговая карточка утверждена с уточнением антологической структуры |
| 3 | 2026-12-14 | 1 | scale: 18 ручных дел Сезона 1 (4 главы, 5x5..9x9) + Daily по дате + бесконечный генератор бытовых дел; vertical mobile-first (2-5 мин) | — | user | раунд 1 |
| 4 | 2026-12-14 | 1 | mechanics and tone: эскалация правил по главам (классика -> обзор/двери -> убийца лжет), ироничный детектив, свободная дедукция + драматичный Вердикт, умная логическая подсказка | — | user | раунды 2-3 |
| 5 | 2026-12-14 | 1 | monetization and energy: энергия ('Пропуски') и точки под ин-аппы/рекламу без pay-to-win в логике и без 50/50 угадывания | — | user | уточнение пользователя в раунде 3 |
| 6 | 2026-12-14 | 1 | progression and story skeleton: 4 главы Сезона 1 (Отель -> Экспресс -> Опера -> Вилла), Доска улик, сыщик Артур Блэквелл и кукловод Дирижер, 5 комикс-сцен | — | agent | по итогам утверждения карточки |
| 7 | 2026-12-14 | 1 | signature hooks: выбраны GD02 (предметы-улики на полу карты -> M09) и GD04 (повтор + вызов другу с бустами энергией/лупой -> M10); отклонены GD01 и GD03 | — | user | GD02 топчик, GD04 с бустами за дуэль; GD01 кажется облегчением, GD03 сомнительно |
| 8 | 2026-12-14 | 2 | style R1: 14 лайков на стыке направлений (богатые цветные комнаты-макеты + латунный ар-деко + стилизованные портреты Overboard! + доска улик/красный штамп); дизлайки — сухие ч/б чертежи, голая пробка и стерильный минимализм | — | user | feedback.json style-r1: лайки равномерно по 4 направлениям, делаем R2 из 3 синтез-вариантов + мокапы экрана игры |
| 9 | 2026-12-14 | 2 | style R2: выбран 'Бархатный Ар-Деко макет'; перед фиксацией пользователь попросил R3-проверку: бытовое Daily-дело (кофейня) и читаемость сетки 9x9 в этом же стиле | — | user | feedback.json style-r2 + уточнение пользователя |
| 10 | 2026-12-14 | 2 | style locked: 'Бархатный Ар-Деко макет' (тёмно-изумрудный бархат + латунная оправа + цветные тёплые комнаты-макеты + зарезервированный алый сургуч) | — | user | R3 проверка Daily-кофейни и 9x9: все 3 макета отмечены лайком без дизлайков |
| 11 | 2026-12-14 | 3 | platforms: Telegram Mini Apps + VK Mini Apps / VK Games (с поддержкой обычного браузера для тестов) | — | user | выбор пользователя в фазе 3 |
| 12 | 2026-12-14 | 3 | engine: web — React 19 + TypeScript + Vite 8 + SVG/Canvas 2D | React 19 + Vite 8 + SVG/Canvas 2D \| PixiJS 8 + React \| Phaser 4 | user | старт < 1 МБ для mini-apps, кристальная сетка 9x9, нативный UI карточек/улик и SDK |
| 13 | 2026-12-14 | 4 | environment verified: React 19 + Vite 8 + TS + Vitest + Playwright (76 KB gzip, 60 fps); пользователь подтвердил запуск в браузере | — | user | пользователь подтвердил: 'да, открылось' |
| 14 | 2026-12-14 | 5 | asset strategy: SVG/CSS для карты/мебели/вещдоков/UI, image-generator -> WebP для портретов и комиксов, процедурный Web Audio для SFX и нуар-эмбиента | — | user | утверждено пользователем в фазе 5 |
| 15 | 2026-12-14 | 5 | look-dev approved: визуал 'Бархатный Ар-Деко макет' (6x6 и 9x9), крупные жетоны с буквами, единая панель 'X ИСКЛЮЧИТЬ + портреты', глухой X и чистый эмбиент утверждены; полировка звука монеты и джаза вынесена в P9 BACKLOG | — | user | пользователь подтвердил визуал/читаемость/расстановку и попросил вернуть базовый звук фишки до полировки |
| 16 | 2026-12-14 | 6 | M01 locked: базовый план Murdoku (досье, подписи комнат, drag-paint X, авто-вычёркивание, Undo, вещдоки) принят; переходим к M02 (Умная лупа) и M03 (ручной выбор убийцы в Вердикте) | — | user | PT-01 и PT-02: 'играется прикольно', запрос на ручной выбор убийцы в конце |
| 17 | 2026-12-14 | 6 | Unified gameplay UI: 1-row circular portrait medallions (B) that shrink unselected tokens and expand a warm cream Art Deco interrogation card (C) beneath on click; brass magnifying glass bottom-left of crimson Verdict seal, Undo bottom-right; Smart Hint slides in from right over board edge; symmetrical centered Verdict portrait grid; no floor room labels | — | user | User board feedback: liked B tokens, C interrogation card, and symmetrical Verdict matrix; requested shrinking other tokens + opening interrogation card on token tap |
| 18 | 2026-12-14 | 6 | Evidence clues in testimonies use bold crimson ink with subtle underline inside narrative speech; portrait frames stay completely clean with no evidence icon overlays | — | user | User approved bold crimson underlined narrative clues for clarity and zero visual clutter |
| 19 | 2026-12-14 | 6 | Lock M04 (CS01 comic + Evidence Board) and M07 (Daily procedural generator); proceed to Phase 7 Vertical Slice | — | user | User approved locking M04 & M07 and assembling full playable game with Main Menu, Campaign, Daily, and Saves |
