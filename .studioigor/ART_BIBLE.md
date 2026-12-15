# Art bible — Murdoku

<!-- Phase 2 (references/style.md). Brief. Changes only by the user's decision. -->

## Direction
**«Бархатный Ар-Деко макет»** — тёмный бархатно-изумрудный стол с тонкой латунной геометрией ар-деко, внутри которого сама карта-сетка горит как тёплый цветной миниатюрный макет здания в разрезе; алый цвет запрещён в декоре и используется только для дедукции и вердикта.

## What we steal from
- Из **переплётов и архитектуры ар-деко 1920-х** (двери лифтов и золотое тиснение по чёрной коже) — тонкие ступенчатые двойные рамки матовой латуни по краям экрана и карточек.
- Из **кукольных архитектурных макетов и PlateUp!** — вид строго сверху с толстыми срезанными стенами, контрастными полами разных комнат и читаемыми мини-силуэтами мебели с крошечной тенью.
- Из **Overboard!** — живые цветные стилизованные портреты персонажей с чётким контуром и тёплой цветовой лепкой без фотореализма.

## Palette
- **Доминирующий фон (бархатный стол):** `#132122` (тёмный изумрудный графит; тени `#0D1718`, подсветка карточек `#1B2E30`).
- **Вторичный (матовая латунь и бумага карточек):** `#C9A462` (латунь рамок/заголовков), `#EFE4CE` (тёплый крем карточек и плитки), `#5E4332` (тёмный орех стен в разрезе).
- **Поддерживающая палитра комнат (соседние комнаты всегда контрастны):** изумруд `#1F534C`, тёплая охра `#BA8E4E`, глубокий винный `#6B2732`, кремовая плитка `#E6D9BE`, ночной синий `#214663`, тёплый паркет `#9D744A` (в Daily-кофейнях/пекарнях — также терракота `#B56C52` и мягкая бирюза `#3E757A`).
- **Зарезервированный акцент (СТРОГО 3 значения):** алый сургуч `#C8323F` (подсветка `#E04856`) — ТОЛЬКО (1) крестики исключения `X`, (2) алое кольцо вокруг предметов-улик на полу, (3) сургучная печать «ВЕРДИКТ» и алая нить повтора/Доски улик. Каждый сигнал дублируется формой (`X`, двойное кольцо, круглая печать) для доступности при дальтонизме.
- **Запрещённые цвета:** неоновый циан/пурпурный, стерильный чисто-белый `#FFFFFF` как фон экрана, кислотно-зелёный, холодная синька `#0F2A5A` как фон стола.

## Lighting
- **Источник:** тёплое рассеянное ламповое освещение изнутри комнат макета (точечные мягкие тёплые блики у окон/бра + лёгкий радиальный свет на активную карту), а внешний бархатный фон остаётся спокойным и приглушённым.
- **Тени:** мягкие короткие падающие тени (смещение 2–4 px вниз-вправо, opacity 25–35%) от толстых стен, мебели и круглых жетонов подозреваемых — дают глубину макета, не съедая читаемость сетки 9×9.
- **Пост-обработка:** без тяжёлого bloom и шума; лишь деликатная виньетка по краям бархатного фона и мягкое тёплое свечение алого кольца вещдоков и активной ячейки.

## Form and materials
- **Силуэты:** чёткие геометрические прямоугольники и ступенчатые углы ар-деко для интерфейса и стен; узнаваемые за 0.3 секунды силуэты мебели сверху (кресло, стол, диван, растение, рояль, стойка бара, кровать, витрина) строго вписанные в границы клеток, чтобы на 9×9 не было визуальной каши.
- **Поверхности:** лёгкая матовая фактура бархата на фоне, тонкий узор пола по типу комнаты (шахматная плитка, доски паркета, ковёр, ромбы холла) с низким контрастом внутри клетки (контраст ≤15%, чтобы не спорить с `X` и фигурами).
- **Жетоны и вещдоки:** подозреваемые на карте — круглые медальоны с латунным ободком и мини-портретом; предметы-улики на полу — контрастная иконка в двойном алом кольце на свободной клетке.

## Camera and composition
- **Камера:** строгий ортографический вид сверху (top-down 90°) на план помещения; на 5×5…7×7 вся сетка целиком в кадре с комфортным запасом под палец; на 8×8–9×9 — полная ширина экрана (координаты A–I, 1–9 по краям) + опциональный плавный зум/фокус при необходимости.
- **Вертикальный экран 9:16 (mobile-first):** верхняя тонкая латунная шапка (назад · название дела · умная лупа и энергия) → центр 55–60% экрана занимает сам план-макет → нижняя зона в латунной рамке: прокручиваемая/переключаемая лента портретных карточек подозреваемых с их уликой и крупная центральная сургучная печать «ВЕРДИКТ». На ПК — аккуратная центрированная раскладка (план слева, карточки и улики справа).

## UI
- **Стиль:** тёмно-изумрудные плашки `#162729` с двойной тонкой рамкой матовой латуни `#C9A462`, тёпло-кремовые карточки портретов `#EFE4CE` с тёмным читаемым текстом улик `#1B2022`.
- **Шрифты:** выразительный геометрический ар-деко дисплейный шрифт с кириллицей для заголовков (например, *Poiret One* / *Forum* / *Cormorant Garamond* — проверим читаемость кириллицы в look-dev) + сверхчитаемый чистый гротеск с кириллицей для текста улик и цифр сетки (*Manrope* / *Golos Text* / *Inter*).
- **Иконки:** кастомные векторные иконки в единой латунно-контурной стилистике; никаких системных эмодзи в игровом UI.

## Signature techniques
- **Доминанта (100%):** тёплый цветной 2.5D-макет здания в разрезе (толстые орехово-латунные стены + тёплый внутренний свет) на глубоком тёмно-изумрудном бархатном столе с латунной ар-деко оправой.
- **Зарезервированный алый сургуч:** `#C8323F` появляется ТОЛЬКО как след дедукции и кульминация — жирные `X`, светящиеся кольца предметов-улик на полу и рельефная сургучная печать «ВЕРДИКТ» (при нажатии бьёт со штампом и анимацией).
- **Тактильные жетоны и карточки подозреваемых:** круглые латунные медальоны на клетках и портретные карточки с живой плоской иллюстрацией, единые по языку и для 1920-х Сезона 1, и для современных бытовых Daily-дел (кофейня, пекарня, офис).
- **Требует от стека:** сверхчёткий 2D HiDPI рендер (SVG/Canvas 2D или PixiJS 8 при DPR 2–3×), быстрая отрисовка мягких теней и градиентов, плавные 60 fps анимации штампа/фишек/повтора, малый вес сборки (≤3–5 МБ) и мгновенный старт в WebView Telegram/VK Mini-Apps.

## Forbidden
- Никаких сухих чёрно-белых тушевых набросков, газетных карикатур и монохромных чертежей без цвета комнат (отклонено в R1).
- Никакой холодной инженерной синьки на синем фоне, голых пробковых досок и фотореалистичных столов/предметов (отклонено в R1 и R2).
- Никаких стерильных белых/светло-розовых плоских полей и пересвеченного «казуального пластика» (отклонено в R1 и R2).
- Никакого визуального мусора в клетках 9×9: мелкий декор не имеет права мешать мгновенно отличить свободную клетку, проходимую мебель (стул/диван/ковёр) и блокирующую мебель (стол/растение/рояль).
- Никаких системных эмодзи вместо иконок в интерфейсе и на вещдоках.

## References
- **Наборы и доски:** `.studioigor/refs/r2-velvet-diorama/`, `.studioigor/refs/r3-velvet-checks/`, доски `.studioigor/boards/style-r1/`, `style-r2/`, `style-r3/`.
- `refs/r3-velvet-checks/gen-1030a6b2.jpg` *(look-dev bar, generated)* — базовый эталон экрана 6×6 Сезона 1 («Гранд-Отель»): брать пропорции экрана, латунную рамку, 4 цветные комнаты, вещдоки в алых кольцах и сургучную печать; избегать слишком плотного текста на карточках.
- `refs/r3-velvet-checks/gen-fb6e6136.jpg` *(look-dev bar, generated)* — эталон адаптации под бытовое Daily-дело («Кофейня и пекарня»): брать то, как современные локации и персонажи органично живут внутри той же тёмно-латунной оболочки.
- `refs/r3-velvet-checks/gen-71df6c60.jpg` *(look-dev bar, generated)* — эталон стресс-теста 9×9 («Оперный театр»): брать плотность сетки A–I / 1–9, чистоту силуэтов мебели и читаемость `X` на 6 комнатах.
- `refs/r3-velvet-checks/local-806d90a7.jpg` *(look-dev bar, real)* — реальный переплёт ар-деко: брать соотношение тёмной фактуры, тонкой золотой геометрии и дозированного алого акцента.
- `refs/r3-velvet-checks/local-c05168e4.jpg` *(look-dev bar, real)* — реальный геймплей PlateUp!: брать толщину среза стен, контраст полов и мгновенную читаемость мебели сверху.

---

## Art-Book — Generation Prompt Templates & Asset Specs
<!-- Reusable prompt bible for generating 100% style-consistent portraits, evidence sprites, furniture, comic cutscenes, and Daily locations. -->

### Approved Style Anchor Portraits (Season 1)
All new portraits MUST match the exact line weight, flat-gouache cel shading, warm skin tones, and framing of the 6 locked portraits in `public/assets/portraits/`:
- `clara.webp` (emerald bg `#1F4E46`, ring `#67D5B5`)
- `chef_henri.webp` (terracotta bg `#7D4834`, ring `#FF9E6D`)
- `lady_beatrice.webp` (burgundy bg `#5A2431`, ring `#E88DA4`)
- `lord_ashby.webp` (ochre bg `#9E7840`, ring `#F3C969`)
- `dr_moreau.webp` (sage bg `#3F5A45`, ring `#A8DC78`)
- `baron_viktor.webp` (navy bg `#214663`, ring `#90C2FF`)

### 1. Suspect Portrait Prompt Template (4:5 vertical, 256×320 WebP)
```text
Stylized 2D editorial mystery game character portrait in the style of Overboard! and 1920s Art Deco gouache book illustration. [CHARACTER DESCRIPTION: age, era/role, distinctive silhouette, expression, clothing]. Head-and-shoulders bust centered vertically with generous top headroom (top of head ~12% from top edge, shoulders filling lower third) so it crops cleanly into both a 4:5 card and a circular close-up token. Clean dark ink outlines (#1B2022), warm soft cel-shaded gouache colors, expressive eyes, zero photorealism, zero 3D render look, zero text or badges. Flat softly vignetted solid [COLOR NAME + HEX, e.g. muted emerald #1F4E46] studio background.
```
- **Export spec:** resize/crop to `256×320` WebP (`quality=85`, target `8–12 KB`).
- **Circular token crop math (1:1 match across Floorplan & Dock):** `width: 127.5%`, `height: 157.5%`, `left: -13.75%`, `top: -12%`, crisp `1.5px` inner `#EFE4CE` cream rim, outer colored enamel ring + centered circular letter badge (`dominantBaseline="central"`).

### 2. Floor Evidence Prop / Sprite Prompt Template — LOCKED STYLE B: Miniature Tactile Diorama (1:1 square, 192×192 WebP)
```text
Handcrafted luxury tabletop miniature 2D game sprite of [ITEM, e.g. spilled crystal champagne coupe with golden bubbles / ornate gold monocle on chain / red wax-sealed letter / antique brass hotel key / crimson velvet rose / ceramic espresso cup], high 3/4 top-down angle, NO harsh black ink outlines — soft painterly edges, tactile polished brass (#C9A462), glossy crystal glass, warm cream (#EFE4CE), directional studio lamp lighting from top-left with soft ambient occlusion and subtle miniature drop shadow. Centered object with clear silhouette readable at 44px on mobile. Isolated on solid flat deep emerald-charcoal background (#132122) for clean cutout, zero text, zero frame, zero emoji look.
```
- **In-game presentation:** in Story cases, lies naturally on the floor tile without red ring until the player taps to discover it (subtle warm periodic glint); on tap, highlighted with double crimson ring (`#C8323F` glow) and forensic card opens. Never overlaid on suspect portraits.

### 3. Room Furniture & Signature Room Anchors — LOCKED STYLE B (Strict 90° Orthographic Top-Down)
```text
Strict 90-degree orthographic overhead top-down 2D game furniture sprite of [FURNITURE, e.g. burgundy velvet Art Deco two-seater sofa / emerald club armchair / white-cloth round dining table with brass plates & chairs / walnut & brass bar counter with round leather stools / open-top walnut library bookshelf with colorful book spines / green-felt billiard table with triangle balls & cues / mahogany grand piano with ivory keyboard / overhead potted palm], ZERO perspective tilt, ZERO visible front legs or front wall face so it rotates seamlessly to any angle (0°, 45°, 90°, 180°, 270°, 315°). Style B luxury dollhouse materials: NO harsh black ink outlines — plush shaded velvet, rich walnut wood grain (#5E4332), brushed brass (#C9A462), warm highlights, subtle contact shadow. Strictly centered with 10% margin on solid flat #132122 background.
```
- **Room Anchor Rule (Decision #22 & #24):** Every room on a floorplan MUST carry one unmistakable signature anchor prop (Bar → bar counter, Library → bookshelf, Billiard Room → pool table, Music Hall → grand piano, Dining Hall → set dining table, Conservatory → palms/plants ONLY there and nowhere else on that map). All furniture is strict 90° overhead so any rotation works seamlessly; floor clues stay tactile 3/4 Style B miniatures so they naturally pop off the floor.

### 4. Comic Cutscene Panel Prompt Template (CS01–CS05, 16:9 or 4:3)
```text
1920s Art Deco detective graphic novel panel in the style of Overboard! meets Agatha Christie Grand Hotel noir. [SCENE BEAT, e.g. Detective Arthur Blackwell in trench coat entering the Grand Hotel Mirage lobby during a rainstorm, brass chandelier casting warm amber pools on emerald carpet]. Clean expressive dark ink linework (#1B2022), rich flat-gouache color palette dominated by deep emerald (#132122), warm amber/ochre (#C9A462, #BA8E4E), walnut (#5E4332), and a single focal crimson accent (#C8323F) on [FOCAL CLUE]. Zero speech bubbles, zero text inside image.
```

### 5. Daily Everyday Location Theme Swatch (Cozy Modern inside Velvet-Brass Shell)
- Outer UI frame ALWAYS remains `#132122` emerald velvet + `#C9A462` matte brass + `#C8323F` crimson deduction accents.
- Inside the floorplan, everyday locations (Кофейня, Пекарня, Офис, Галерея, Библиотека, Поезд) use lighter warm daytime floor themes (`#B56C52` terracotta, `#E6D9BE` cream tile, `#3E757A` soft teal, `#9D744A` warm oak parquet, `#C99D5C` warm honey wood) with modern stylized portraits in the exact same Overboard! gouache ink style.
