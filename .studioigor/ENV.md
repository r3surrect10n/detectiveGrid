# Environment — Murdoku

<!-- Phase 4 (references/environment.md). Commands verified by a real run.
VERIFIED is switched only by `studio.py verify`. CAPTURE writes images to
.studioigor/captures/. -->
VERIFIED: yes

## Installed
| tool | version | why |
|---|---|---|
| Node.js + npm | 24.21.0 / 11.19.0 | Runtime и менеджер пакетов (требование Vite 8 ≥ 20.19) |
| Vite | 8.4.2 | Сборка и мгновенный dev-сервер (110 мс билд, 76 КБ gzip) |
| React + React DOM | 19.3.1 | UI-оболочка, карточки улик, Доска улик, экраны меню |
| TypeScript | 5.9.3 | Строгая типизация симуляции, солвера и адаптеров Mini-Apps |
| Vitest | 4.1.12 | Тесты чистой логики (RNG, солвер 0% угадывания, генератор, сохранения) |
| Playwright + Chromium | 1.66.0 | Headless-съёмка кадров мобильного экрана `430×932` (CAPTURE) |
| ESLint + Prettier | 9.39.5 / 3.10.3 | Линтер Flat Config и форматирование |
| @vkontakte/vk-bridge | 2.15.12 | Адаптер VK Mini Apps / VK Games (Telegram WebApp — через `window.Telegram.WebApp`) |

## Agent integrations
- Авто-съёмка кадров и проверка консольных ошибок: `tools/capture.mjs` на проектном Playwright Chromium (выдаёт `frame_*.png`, `sheet.png` и `metrics.json`).
- Интерактивная проверка в браузере: встроенный Antigravity `browser` subagent (отдельный Playwright MCP не требуется).
- Применимые навыки Antigravity: `studioigor`, `frontend-design`, `web-design-guidelines`.

## Commands
RUN: npm run dev -- --open
TEST: npm run check
BUILD: npm run build
CAPTURE: npm run capture:hello
EDITOR: none — the code is in the repository

## Pitfalls
- В Windows PowerShell 5.1 цепочки команд в терминале разделяются `;`, а внутри `package.json` npm-скриптов `&&` работает кроссплатформенно через `cmd.exe`.
- Сборка использует `base: './'` в `vite.config.ts`, чтобы корректно работать на подпутях и в CDN Telegram/VK Mini Apps.
