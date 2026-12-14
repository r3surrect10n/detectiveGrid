# Stack — research (2026-12-14)

Game: **Murdoku** — 2D вертикальная mobile-first детективная логическая головоломка («Бархатный Ар-Деко макет»), антология кампаний + бытовые Daily/генератор. Цели: Веб + Telegram Mini Apps + VK Mini Apps с ин-аппами и рекламой.

## Findings
- **Telegram Mini Apps (TMA):** запуск внутри мобильного WebView (`window.Telegram.WebApp` / `@tma.js/sdk`). Жёсткого лимита веса нет, но для мгновенного старта в чате начальный бандл должен быть **≤ 2–5 МБ** (остальное лениво с CDN). Оплата цифровых товаров/энергии/сезонов — строго через **Telegram Stars**; доступны safe-area insets, HapticFeedback и `initData`.
- **VK Mini Apps / VK Games:** SDK `@vkontakte/vk-bridge` (обязателен ранний `VKWebAppInit`), монетизация через **Голоса VK** и встроенный SDK Rewarded/Interstitial-рекламы. Рекомендуемый прелоадер **≤ 1–2 МБ** (gzip/brotli), догрузка ассетов динамически.
- **Текущие стабильные версии Web-стека (npm, декабрь 2026):**
  - `Node.js 24.21.0` + `npm 11.19.0` (уже установлены локально).
  - `Vite 8.4.2`, `React 19.3.1`, `TypeScript`, `Vitest` (быстрые юнит-тесты солвера/генератора), `Playwright` (авто-скриншоты CAPTURE и проверка мобильных разрешений).
  - `PixiJS 8.23.0` (WebGL/WebGPU 2D-рендерер, ~300–500 КБ gzip, связка с React).
  - `Phaser 4.3.0` (полноценный 2D-движок со сценами/твинами, ~1.2+ МБ).
- **Альтернативные игровые движки (Unity / Godot / Unreal):**
  - **Unreal 5:** нет веб-экспорта — исключён.
  - **Unity WebGL:** тяжёлый WASM-бандл (15–30+ МБ), риски вылета по памяти в iOS WebView Telegram/VK — плох для Mini-Apps.
  - **Godot 4 Web:** ~5–9 МБ сжатый WASM (~40 МБ в памяти), дольше холодный старт в мессенджере и сложнее интеграция с нативным UI/кириллицей карточек.
- **Специфика Murdoku (Art Bible):** строгий 2D вид сверху (5×5…9×9), HiDPI-чёткость линий/мебели/вещдоков, много кириллического текста улик, карточки портретов, штамп Вердикта, Доска улик и 100% детерминированный солвер на TypeScript.

## What this changes
- Однозначный класс движка — **Web (`web`) на TypeScript + Vite 8**.
- Лучшая архитектура внутри `web`: **React 19 + TypeScript + Vite 8 + гибрид SVG/Canvas 2D** (старт < 1 МБ, кристальная HiDPI-графика комнат и мебели, идеальная вёрстка карточек/улик/кириллицы, лёгкие адаптеры под Telegram/VK SDK, 100% тестируемость солвера в Vitest и авто-кадры в Playwright).
- Резервные сильные варианты внутри `web` для выбора пользователю: **PixiJS 8 + React** (если хочется WebGL-шейдеров и частиц на 120 fps) или **Phaser 4** (классический игровой 2D-движок).

## Sources
- https://core.telegram.org/bots/webapps (Telegram Mini Apps & Stars, проверено 2026-12-14)
- https://dev.vk.com/mini-apps/overview & `@vkontakte/vk-bridge` (VK Mini Apps SDK & ads/voices, проверено 2026-12-14)
- https://www.npmjs.com/package/vite / `react` / `pixi.js` / `phaser` (версии Vite 8.4.2, React 19.3.1, PixiJS 8.23.0, Phaser 4.3.0, 2026-12-14)
- Локальный `envcheck.py --engine web` (2026-12-14): Node 24.21.0, git 2.54.0, python 3.11.9 установлены.
