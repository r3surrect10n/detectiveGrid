# Environment — research (2026-12-14)

Engine: `web` — React 19 + TypeScript + Vite 8 + SVG/Canvas 2D для Telegram Mini Apps, VK Mini Apps и браузера.

## Findings
- **Runtime и сборка:** Node.js `24.21.0` + npm `11.19.0` уже установлены (Vite 8 требует Node ≥ 20.19). Используем `vite@^8`, `react@^19`, `react-dom@^19`, `@vitejs/plugin-react`, `typescript`.
- **Тесты чистой логики:** `vitest` (нативная интеграция с `vite.config.ts`, запуск `npx tsc --noEmit; npx vitest run` за < 3 с). По политике `code.md` тестируем только чистую логику: сидированный RNG, солвер (0% угадывания), генератор дел, экономику и миграции сохранений.
- **Авто-съёмка кадров (CAPTURE) и визуальный контроль:** `playwright` в `devDependencies` + `npx playwright install chromium` + `tools/capture.mjs` (шаблон studioigor, мобильный вьюпорт `430×932` @ DPR 2, проверка ошибок консоли, `window.__GAME__.ready`, `window.__metrics` и сборка `sheet.png`). В Antigravity также доступен встроенный `browser` subagent для живых интерактивных проверок, отдельный Playwright MCP необязателен.
- **Линтер и форматирование:** ESLint 9+ Flat Config (`eslint.config.js` с `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) + `prettier`.
- **Mini-Apps SDK:** `@vkontakte/vk-bridge` (для VK Mini Apps / VK Games) и нативный `window.Telegram.WebApp` (скрипт `telegram-web-app.js` с fallback для браузера и типизированной обёрткой в `src/platform/`).
- **Графика и шрифты:** 2D-игра — Blender не нужен; Google Fonts с кириллицей (Cormorant Garamond / Forum + Manrope, плюс локальный fallback) проверим в look-dev фазы 5.

## What this changes
- Всё устанавливается локально через `npm install` + `npx playwright install chromium`, без системных установщиков, логинов и sudo.
- CAPTURE и RUN сразу затачиваем под вертикальный мобильный экран (`430×932`) с адаптацией под ПК.

## Sources
- https://vite.dev/guide/ & https://vitest.dev/guide/ (2026-12-14)
- https://playwright.dev/docs/intro (2026-12-14)
- https://eslint.org/docs/latest/use/configure/configuration-files (2026-12-14)
- Локальный `envcheck.py --engine web` (2026-12-14)
