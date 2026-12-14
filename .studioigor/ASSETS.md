# Assets — Murdoku

<!-- Phase 5 (references/assets.md). -->

## Inventory
<!-- one line per asset card (references/assets.md): name · category · style · budget · source · status -->
| asset | category | style | budget | source | status |
|---|---|---|---|---|---|
| A001 · BoardFrameDeco | UI | Тёмный бархат `#132122`, двойная ступенчатая латунная рамка `#C9A462`, сургучная печать `#C8323F` | ≤ 15 КБ SVG+CSS | procedural (SVG/CSS) | done |
| A002 · RoomFloorsAndWalls | environment | Толстые орехово-латунные стены в разрезе (`#5E4332`/`#C9A462`), 6 паттернов пола (изумруд, охра, бордо, крем, синий, паркет) | ≤ 20 КБ SVG | procedural (SVG) | done |
| A003 · FurnitureSetHotel | props | Мебель сверху с мягкими тенями: кресло, диван, круглый стол, квадратный стол, пальма в кадке, рояль, барная стойка, стол, ковёр, стул, окна, двери | ≤ 25 КБ SVG | procedural (SVG) | done |
| A004 · FurnitureSetEveryday | props | Бытовая мебель для Daily (кофейня/пекарня/офис): кофемашина, витрина с выпечкой, печь, офисный стол, книжный шкаф, монстера | ≤ 20 КБ SVG | procedural (SVG) | plan |
| A005 · FloorEvidenceIcons | props/UI | Контрастные вещдоки в двойном алом кольце `#C8323F`: бокал, монокль, ключ, роза, бинокль, латте, очки (+ доп. позже) | ≤ 15 КБ SVG | procedural (SVG) | done |
| A006 · PortraitsSeason1 | characters | Портреты героев Сезона 1 (3 hero-портрета для look-dev: Clara, Lord Ashby, Lady Beatrice — готовы по 8–9 КБ WebP; остальные — в фазе 7–8) | 256×320 WebP, ≤ 22 КБ/шт | generated (image-generator) | wip |
| A007 · PortraitsEveryday | characters | 8–10 современных портретов для бытовых Daily-дел (бариста, дизайнер, курьер, офисный работник…) в той же художественной манере | 256×320 WebP, ≤ 22 КБ/шт | generated (image-generator) | plan |
| A008 · ComicPanelsCS01_05 | narrative | Комикс-панели для 5 коротких сцен Сезона 1 (2–3 панели на сцену) в палитре ART_BIBLE | WebP, ≤ 60 КБ/панель | generated (image-generator) | plan |
| A009 · CoreSfxPack | SFX | Деревянный клик жетона, чирк `X`, удар печати «Вердикт», дзынь вещдока, звук умной лупы, голосовые «блипы» | 0 КБ (Web Audio) | procedural (Web Audio) | done |
| A010 · MusicAmbience | music | Спокойный камерный детективный фон (процедурное джаз-пианино + контрабас на Web Audio, кнопка mute) | 0 КБ (Web Audio) | procedural (Web Audio) | done |

## Strategy by category
| category | source (pack / Blender / procedural / generation / user) | why | status |
|---|---|---|---|
| План этажа, стены, мебель сверху, вещдоки, UI | procedural (SVG + CSS) | Вес < 100 КБ, идеальная резкость на 9×9 и DPR 3×, мгновенная смена тем под сезоны и Daily | approved |
| Портреты персонажей и комикс-панели | generation (image-generator → WebP) | В R2/R3 уже попало в стиль с первого раза; ~18 КБ на портрет в WebP | approved |
| Звуковые эффекты (SFX) | procedural (Web Audio API) | 0 КБ трафика, мгновенный отклик в Telegram/VK WebView, лицензия CC0 | approved |
| Фоновая музыка | procedural (Web Audio API) | Мягкий камерный нуар-эмбиент (пианино/бас, кнопка выкл.), 0 КБ трафика для Mini-Apps | approved |
| Шрифты | SIL OFL 1.1 (`Cormorant Garamond`, `Manrope`) | Бесплатны для коммерции, полная кириллица | approved |

## Conventions
- **Форматы и размер:** векторные спрайты/мебель/UI — inline SVG (viewBox кратный `100×100` на одну клетку сетки); портреты — `WebP` `256×320` (q=82, ≤ 25 КБ); комикс-панели — `WebP` `720×480` (≤ 65 КБ).
- **Имена файлов:** строго ASCII lowercase + дефис/подчёркивание (`public/assets/portraits/lady_beatrice.webp`), без пробелов и кириллицы.
- **Сетка и слои:** 1 клетка = `100×100` условных единиц SVG; мебель вписывается в `10%–90%` клетки (или ровно в 2 соседние клетки для дивана/рояля/стойки), чтобы никогда не перекрывать крестики `X` и стены.
- **Цвета:** строго из `ART_BIBLE.md`; алый `#C8323F` запрещён в мебели и декоре — только `X`, кольца вещдоков, Вердикт и алая нить.

## Requests to the user
- Никаких платных покупок, аккаунтов или ручного скачивания на этом этапе не требуется.

## License registry
| asset / pack | source (URL) | license | author | path | attribution |
|---|---|---|---|---|---|
| Cormorant Garamond | https://fonts.google.com/specimen/Cormorant+Garamond | SIL OFL 1.1 | Christian Thalmann (Catharsis Fonts) | index.html (позже public/fonts/) | требуется уведомление OFL в титрах |
| Manrope | https://fonts.google.com/specimen/Manrope | SIL OFL 1.1 | Mikhail Sharanda | index.html (позже public/fonts/) | требуется уведомление OFL в титрах |
| Hero Portraits (clara, lord_ashby, lady_beatrice, baron_viktor, chef_henri, dr_moreau) | generated (Antigravity image-generator) | generated:true | generated | public/assets/portraits/ | пометка generated в титрах |
