# Technology — Murdoku

<!-- Phase 3 (references/stack.md). ENGINE — one of: unity, web, unreal, roblox,
godot, godot-mono, defold, bevy (read by studio.py and envcheck.py). DIMENSION — 2D or 3D
(2.5D with 3D models is 3D); envcheck.py recommends Blender for 3D. -->
ENGINE: web
ENGINE VERSION: Vite 8.4 + React 19.3 + TypeScript (Node 24)
DIMENSION: 2D
LANGUAGE: TypeScript
PLATFORMS: web (Telegram Mini Apps, VK Mini Apps / VK Games, browser)

## Decision
- context: 2D вертикальная mobile-first детективная логическая головоломка («Бархатный Ар-Деко макет»), антология кампаний + Daily/генератор, запуск в Telegram Mini Apps и VK Mini Apps (+ браузер), важен мгновенный старт (< 1–2 МБ), кристальная читаемость 5×5…9×9 и кириллических карточек, слоты под ин-аппы (Telegram Stars / Голоса VK) и рекламу.
- options: React 19 + TypeScript + Vite 8 + SVG/Canvas 2D — старт < 1 МБ, идеальная HiDPI-чёткость сетки и UI карточек/улик, нет встроенной физики (не нужна); PixiJS 8 + React — WebGL-свет/частицы на 120 fps, но +400 КБ и двойная синхронизация DOM+WebGL; Phaser 4 — полноценный 2D-движок, но ~1.5 МБ и сложнее адаптивный UI/кириллица в Canvas; Unity/Godot Web — тяжёлые WASM (15–40 МБ), риски вылетов в iOS WebView мессенджеров.
- choice and why: **React 19 + TypeScript + Vite 8 + гибрид SVG/Canvas 2D** (`ENGINE: web`). Даёт мгновенный старт в мессенджерах, эталонную резкость плана 9×9 и латунных рамок на любом DPR, нативный UI карточек/Доски улик/SDK и 100% проверяемый в Vitest логический солвер + авто-кадры Playwright.
- consequences: 2D-ассеты — векторные SVG + компактные WebP-портреты/иллюстрации; сборка за секунды; единый слой-адаптер `src/platform/` для Telegram WebApp SDK, VK Bridge и браузерного fallback; сложные эффекты (штамп Вердикта, алая нить повтора) — CSS/SVG/Canvas2D-слой.

## Budgets
- Начальный бандл (JS+CSS gzip): ≤ 300 КБ (общий старт до первого экрана ≤ 1.5 МБ, ассеты глав/сезонов подгружаются лениво).
- Время до интерактивного экрана в мобильном WebView: ≤ 2 с на 4G.
- Плавность: 60 fps на среднем Android-телефоне при зуме/анимациях, 0 падений памяти на iOS Safari WebView.
- Солвер / генератор одного дела 9×9: ≤ 50–150 мс в одном кадре (или в Web Worker, если тяжелее).

## Project structure
- `src/core/` — сидированный RNG (`mulberry32`), сохранения со `SCHEMA_VERSION`, шина событий, звук (`playSound`), debug-аргументы (`?gym=&seed=&state=`).
- `src/systems/` — чистая симуляция без рендера: движок сетки/пометок (`grid/`), движок улик и математический солвер 0% угадывания (`solver/`), генератор бытовых дел и Daily (`generator/`), вердикт/звёзды (`verdict/`), энергия/мета (`meta/`).
- `src/platform/` — тонкий адаптер Telegram Mini Apps / VK Bridge / Browser (авторизация, шеринг вызова, Haptics, ин-аппы Stars/Голоса, Rewarded Ads).
- `src/view/` — рендер плана-диорамы (SVG/Canvas 2D: комнаты, толстые стены, мебель, вещдоки, жетоны, X-метки, повтор алой нитью).
- `src/ui/` — экраны и HUD на React (карточки подозреваемых, сургучная печать Вердикта, Доска улик, диалоги/комиксы, меню кампаний/Daily).
- `src/data/` — все числовые параметры и палитры (JSON: экономика энергии, тайминги анимаций, темы комнат).
- `src/content/` — антология кампаний (`campaigns/s01-mirage/` — 18 дел, диалоги, 5 комикс-сцен) и шаблоны бытовых локаций (`everyday/`).
- `src/gyms/` — изолированные тестовые сцены механик (подключаются через `?gym=M01`), игра из них не импортирует.
- `tests/` — только чистая логика по политике `code.md`: солвер (0% угадывания), генератор (детерминизм сида), экономика и миграции сохранений.
- `tools/` — скрипт Playwright `capture.mjs` для авто-съёмки кадров в `.studioigor/captures/`.
