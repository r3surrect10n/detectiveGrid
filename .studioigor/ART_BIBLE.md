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

### 3. Room Furniture & Signature Room Anchors — LOCKED STYLE B (Strict 90° Perpendicular Overhead)
```text
Strict 90-degree perpendicular orthographic top-down 2D game furniture sprite of [FURNITURE, e.g. burgundy velvet Art Deco two-seater sofa / emerald club armchair / white-cloth round dining table with 2 gold plates & tucked chairs / walnut & brushed-brass bar counter with 3 round leather stools / open-top walnut library bookshelf with colorful book spines peeking along front shelf lip / green-felt billiard table with triangle balls & cues / mahogany grand piano with exposed golden strings & ivory keyboard / 360-degree radial overhead potted palm]. Camera pointing STRAIGHT DOWN 90° like an architectural floorplan — ZERO perspective tilt, ZERO visible front legs, ZERO front wall face, so the sprite rotates seamlessly to 0°, 45°, 90°, 180°, 270°, 315°. Style B luxury miniature dollhouse materials: NO harsh black cartoon outlines, rich shaded velvet, carved walnut wood grain (#5E4332), brushed matte brass (#C9A462), glossy porcelain/felt highlights, high silhouette contrast readable at 48x48px on mobile. Strictly centered with 10% margin on solid flat #132122 background, zero text, zero borders.
```
- **Room Anchor Rule (Decision #22 & #24):** Every room on a floorplan MUST carry one unmistakable signature anchor prop (Bar → bar counter, Library → bookshelf, Billiard Room → pool table, Music Hall → grand piano, Dining Hall → set dining table, Conservatory → palms/plants ONLY there and nowhere else on that map).

### 4. Cutaway Architectural Walls — Modular Tile Kit (Strict 90° Overhead, Style B)
```text
Strict 90-degree orthographic top-down modular architectural cutaway wall tile kit for a 1920s Art Deco mystery boardgame in Style B luxury miniature dollhouse style: 5 neatly separated pieces on flat #132122 background — (1) straight horizontal wall segment, (2) 90-degree L-corner, (3) T-junction, (4) 4-way cross junction, (5) wall end-cap. Thick beveled dark walnut wood cross-section (#5E4332, darker bevel #3A251A) crowned with a thin brushed antique brass inlay strip (#C9A462) along the center top ridge. Tactile painted wood grain, soft warm top-left specular highlight, seamless tileable ends, ZERO perspective tilt, ZERO black cartoon outlines, ZERO text.
```

### 5. Wall Window Insert (Strict 90° Overhead, Style B)
```text
Strict 90-degree orthographic top-down cutaway wall window insert for a 1920s Art Deco mystery boardgame in Style B luxury miniature dollhouse style. Horizontal window segment designed to sit seamlessly inside a dark walnut wall (#5E4332): dark walnut side jambs, thin brushed brass window frame and fine mullions (#C9A462), warm glowing amber-cream glass panes (#FFE4A3) with subtle soft warm light sheen so the player immediately recognizes "window" at 48px tile scale. Tactile miniature diorama finish, ZERO perspective tilt, ZERO cartoon black outlines, isolated on flat #132122 background, zero text.
```

### 6. Doorway & Threshold Insert (Strict 90° Overhead, Style B)
```text
Strict 90-degree orthographic top-down cutaway doorway and threshold insert for a 1920s Art Deco mystery boardgame in Style B luxury miniature dollhouse style. Horizontal open doorway segment matching dark walnut walls (#5E4332): carved walnut doorposts on both ends, flush brushed brass threshold sill plate (#C9A462) across the passable opening, and an optional subtle ajar carved walnut Art Deco door leaf swung open to one side so players instantly distinguish a passable doorway from both a solid wall and a glowing window. Tactile miniature finish, ZERO perspective tilt, ZERO harsh black outlines, isolated on flat #132122 background, zero text.
```

### 7. Comic Cutscene Panel Prompt Template (CS01–CS05, 16:9 or 4:3)
```text
1920s Art Deco detective graphic novel panel in the style of Overboard! meets Agatha Christie Grand Hotel noir. [SCENE BEAT, e.g. Detective Arthur Blackwell in trench coat entering the Grand Hotel Mirage lobby during a rainstorm, brass chandelier casting warm amber pools on emerald carpet]. Clean expressive dark ink linework (#1B2022), rich flat-gouache color palette dominated by deep emerald (#132122), warm amber/ochre (#C9A462, #BA8E4E), walnut (#5E4332), and a single focal crimson accent (#C8323F) on [FOCAL CLUE]. Zero speech bubbles, zero text inside image.
```

### 8. Daily Everyday Location Theme Swatch (Cozy Modern inside Velvet-Brass Shell)
- Outer UI frame ALWAYS remains `#132122` emerald velvet + `#C9A462` matte brass + `#C8323F` crimson deduction accents.
- Inside the floorplan, everyday locations (Кофейня, Пекарня, Офис, Галерея, Библиотека, Поезд) use lighter warm daytime floor themes (`#B56C52` terracotta, `#E6D9BE` cream tile, `#3E757A` soft teal, `#9D744A` warm oak parquet, `#C99D5C` warm honey wood) with modern stylized portraits in the exact same Overboard! gouache ink style.

---

## Complete Prop & Asset Production Checklist
> Master registry of all visual assets to generate in Style B (and Overboard! portrait style). See interactive board in `.studioigor/art-book/index.html#prop-roadmap`.

- **Architecture (90° overhead modules):** Walls kit (`straight, L, T, cross, end`), Window insert, Doorway/threshold insert, Room floor textures (emerald carpet, burgundy diamond, cream marble, ochre parquet, navy study, terracotta cafe) — *all pending generation*.
- **Walkable Seating & Floor (90° overhead, freely rotatable):** `armchair`, `sofa`, `chair`, `rug`, `train_seat` (Ch 2), `opera_seat` (Ch 3) — *pending 90° raster generation*.
- **Room Anchor Furniture (90° overhead, blocking):** `bar_counter`, `bookshelf`, `billiard_table`, `piano`, `dining_table`, `round_table`, `desk`, `plant` (Conservatory only), `bed`, `wardrobe_vanity`, `fireplace`, `cafe_counter`, `pedestal`, `luggage_rack` — *pending 90° raster generation*.
- **Floor Evidence Clues (3/4 tactile Style B miniatures):**
  - Done (4): `champagne`, `monocle`, `key`, `rose`.
  - Pending (10): `opera_glasses`, `latte`, `glasses`, `letter`, `necklace`, `ticket`, `vial`, `pocket_watch`, `glove`, `notebook`.
- **Characters (4:5 256×320 WebP portraits):**
  - Done (10): Season 1 Hotel cast (`clara`, `chef_henri`, `lady_beatrice`, `lord_ashby`, `dr_moreau`, `baron_viktor`, `countess_irene`, `pianist_leon`, `concierge_paul`, `banker_walter`).
  - Pending (8): Modern Ordinary/Daily cast (Barista, Baker, Designer, Courier, Art Critic, Librarian, Gallery Owner, Journalist).


## Unified Architectural Scale Bible (1 Tile = 1.4m × 1.4m, Strict 90° Overhead)
Every furniture sprite MUST respect real-world relative proportions inside a `100×100` tile (and be generated together on unified-scale sheets whenever possible):
- **Class S (Compact · 54–70% of tile):** `chair` (54%, `inset: 23`), `armchair` (66%, `inset: 17`), `round_table` (66%, `inset: 17`), `plant` (70%, `inset: 15`).
- **Class M (Medium · 86–92% of tile):** `desk` (86%, `inset: 7`), `sofa` (88%, `inset: 6`), `bookshelf` (88%, `inset: 6`), `dining_table` (92%, `inset: 4` — visibly larger than `round_table` with solid wooden tucked chairs, never doll-sized).
- **Class L (Hero Room Anchors · 96–98% of tile):** `bar_counter` (96%, `inset: 2`), `billiard_table` (96%, `inset: 2`), `bed` (96%, `inset: 2`), `piano` (98%, `inset: 1` — visually the grandest piece in the room, NEVER smaller than an armchair!).
- **Strict 90° Rotatable Seating Rule (`sofa`, `armchair`):** Backrest and armrests MUST be rendered as a pure flat 90° top-down U-shaped architectural plan rim — ZERO 70° angled inner backrest face so rotating `180°` never looks upside-down!
