import { useEffect, useState } from 'react';
import {
  composeModularPortrait,
  MODULAR_ACCESSORIES,
  MODULAR_HAIRS,
  MODULAR_HEADS,
  MODULAR_OUTFITS,
  pickModularRecipe,
  STUDIO_BACKDROPS,
  type ModularAvatarRecipe,
} from '../systems/portraits/avatarComposer';

export function AvatarBuilderGym() {
  const [recipe, setRecipe] = useState<ModularAvatarRecipe>({
    backdropId: 'emerald',
    headId: 'head_f_young',
    hairId: 'hair_f_bob',
    outfitId: 'outfit_cardigan',
    accessoryId: 'acc_beret',
  });
  const [dataUrl, setDataUrl] = useState<string>('');
  const [seedCounter, setSeedCounter] = useState(1);

  useEffect(() => {
    let cancelled = false;
    composeModularPortrait(recipe)
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      cancelled = true;
    };
  }, [recipe]);

  const backdrop =
    STUDIO_BACKDROPS.find((b) => b.id === recipe.backdropId) ?? STUDIO_BACKDROPS[0];

  const randomize = () => {
    const nextSeed = seedCounter * 7919 + Math.floor(Math.random() * 999);
    setSeedCounter((c) => c + 1);
    setRecipe(pickModularRecipe(nextSeed));
  };

  return (
    <main className="lookdev-shell campaign-shell" style={{ overflowY: 'auto' }}>
      <div className="deco-corners" aria-hidden="true" />
      <header className="deco-header">
        <a
          href="./"
          className="icon-btn"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
        >
          ← В игру
        </a>
        <div className="header-center">
          <h1 className="brand-title">ГЕНЕРАТОР ГЕРОЕВ</h1>
          <p className="brand-sub">Путь Б · Гибридный конструктор портретов (PoC)</p>
        </div>
        <button type="button" className="icon-btn active" onClick={randomize}>
          🎲 Случайный
        </button>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 20,
          alignItems: 'start',
          padding: '8px 0',
        }}
      >
        {/* Preview Column */}
        <section
          style={{
            background: '#efe4ce',
            color: '#1b2022',
            border: '2px solid #c9a462',
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: '#5e4332' }}>
            ПРЕВЬЮ В ИГРЕ (4:5 КАРТОЧКА + 1:1 ЖЕТОН)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
            <div
              style={{
                width: 192,
                height: 240,
                border: '2px solid #5e4332',
                background: backdrop.bg,
                overflow: 'hidden',
              }}
            >
              {dataUrl && (
                <img
                  src={dataUrl}
                  alt="Сгенерированный портрет"
                  style={{ width: '100%', height: '100%', display: 'block' }}
                />
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <div
                className="medallion-btn selected"
                style={{
                  width: 84,
                  height: 84,
                  borderColor: backdrop.ringColor,
                  background: backdrop.bg,
                  cursor: 'default',
                }}
              >
                <span className="medallion-face-clip">
                  {dataUrl && <img src={dataUrl} alt="" className="medallion-img" />}
                </span>
                <span className="medallion-letter" style={{ background: backdrop.ringColor }}>
                  Г
                </span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#5e4332' }}>
                Жетон на плане
              </span>
            </div>
          </div>

          <button
            type="button"
            className="briefing-start-btn"
            style={{ width: '100%' }}
            onClick={randomize}
          >
            🎲 Сгенерировать случайного подозреваемого
          </button>
        </section>

        {/* Layer Selectors Column */}
        <section
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            background: 'rgba(13, 23, 24, 0.88)',
            border: '1.5px solid #c9a462',
            padding: 16,
          }}
        >
          <div>
            <div className="tuning-title" style={{ marginBottom: 6 }}>
              1. Голова-база (4 шт. в PoC)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {MODULAR_HEADS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`mini-tab ${recipe.headId === h.id ? 'active' : ''}`}
                  onClick={() => setRecipe((r) => ({ ...r, headId: h.id }))}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="tuning-title" style={{ marginBottom: 6 }}>
              2. Причёска (4 шт. в PoC)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {MODULAR_HAIRS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`mini-tab ${recipe.hairId === h.id ? 'active' : ''}`}
                  onClick={() => setRecipe((r) => ({ ...r, hairId: h.id }))}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="tuning-title" style={{ marginBottom: 6 }}>
              3. Одежда (4 шт. в PoC)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {MODULAR_OUTFITS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`mini-tab ${recipe.outfitId === o.id ? 'active' : ''}`}
                  onClick={() => setRecipe((r) => ({ ...r, outfitId: o.id }))}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="tuning-title" style={{ marginBottom: 6 }}>
              4. Аксессуар (4 шт. + без)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                className={`mini-tab ${recipe.accessoryId === null ? 'active' : ''}`}
                onClick={() => setRecipe((r) => ({ ...r, accessoryId: null }))}
              >
                Без аксессуара
              </button>
              {MODULAR_ACCESSORIES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`mini-tab ${recipe.accessoryId === a.id ? 'active' : ''}`}
                  onClick={() => setRecipe((r) => ({ ...r, accessoryId: a.id }))}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="tuning-title" style={{ marginBottom: 6 }}>
              5. Студийный фон (8 цветов палитры)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {STUDIO_BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`mini-tab ${recipe.backdropId === b.id ? 'active' : ''}`}
                  onClick={() => setRecipe((r) => ({ ...r, backdropId: b.id }))}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: b.bg,
                      border: `1.5px solid ${b.ringColor}`,
                    }}
                  />
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 12, opacity: 0.78, lineHeight: 1.45, marginTop: 4 }}>
            Уже сейчас на этом прототипе (4×4×4×5×8) собирается <b>2 560</b> комбинаций в точном
            стиле Сезона 1. Когда расширим слои до 8 голов × 10 причёсок × 8 костюмов × 8
            аксессуаров — будет <b>50 000+</b> уникальных подозреваемых для бесконечного режима!
          </div>
        </section>
      </div>
    </main>
  );
}
