/**
 * Path B Hybrid Modular Portrait Composer (Decision #32)
 *
 * Composites intact hand-painted Season-1-style Base Heads with swappable
 * Hairstyles, Outfits, Accessories, and Art Deco studio backdrops onto a
 * 256x320 offscreen canvas and caches data URLs for instant use in SVG tokens,
 * interrogation cards, Dossier, and Verdict screens.
 */

export interface LayerPlacement {
  id: string;
  label: string;
  src: string;
  /** Target center X on a 256x320 canvas */
  cx: number;
  /** Target center Y on a 256x320 canvas */
  cy: number;
  /** Target width on a 256x320 canvas (height preserves aspect ratio) */
  width: number;
  gender?: 'f' | 'm' | 'any';
  slot?: 'eyes' | 'hat' | 'neck';
}

export interface StudioBackdrop {
  id: string;
  label: string;
  bg: string;
  vignette: string;
  ringColor: string;
}

export interface ModularAvatarRecipe {
  backdropId: string;
  headId: string;
  hairId: string;
  outfitId: string;
  accessoryId: string | null;
}

export const STUDIO_BACKDROPS: StudioBackdrop[] = [
  { id: 'emerald', label: 'Изумруд', bg: '#1F4E46', vignette: '#112E29', ringColor: '#67D5B5' },
  { id: 'wine', label: 'Бордо', bg: '#5A2431', vignette: '#34131B', ringColor: '#E88DA4' },
  { id: 'slate', label: 'Синий', bg: '#214663', vignette: '#12283B', ringColor: '#90C2FF' },
  { id: 'ochre', label: 'Охра', bg: '#8E6A38', vignette: '#543D1E', ringColor: '#F3C969' },
  { id: 'terracotta', label: 'Терракота', bg: '#7D4636', vignette: '#4A271D', ringColor: '#FF9E6D' },
  { id: 'olive', label: 'Олива', bg: '#3F5A45', vignette: '#243528', ringColor: '#A8DC78' },
  { id: 'plum', label: 'Слива', bg: '#3C3254', vignette: '#211B30', ringColor: '#C5A8FF' },
  { id: 'coffee', label: 'Кофе', bg: '#5A3E30', vignette: '#332118', ringColor: '#E5B07A' },
];

export const MODULAR_HEADS: LayerPlacement[] = [
  { id: 'head_f_young', label: 'Девушка', src: './assets/modular/head_f_young.webp', cx: 128, cy: 148, width: 128, gender: 'f' },
  { id: 'head_f_mature', label: 'Дама', src: './assets/modular/head_f_mature.webp', cx: 128, cy: 148, width: 128, gender: 'f' },
  { id: 'head_m_young', label: 'Юноша', src: './assets/modular/head_m_young.webp', cx: 128, cy: 148, width: 134, gender: 'm' },
  { id: 'head_m_mature', label: 'Мужчина', src: './assets/modular/head_m_mature.webp', cx: 128, cy: 148, width: 134, gender: 'm' },
];

export const MODULAR_HAIRS: LayerPlacement[] = [
  { id: 'hair_f_bob', label: 'Каре 1920-х', src: './assets/modular/hair_f_bob.webp', cx: 128, cy: 122, width: 184, gender: 'f' },
  { id: 'hair_f_bun', label: 'Пучок рыжий', src: './assets/modular/hair_f_bun.webp', cx: 128, cy: 124, width: 166, gender: 'f' },
  { id: 'hair_m_tousled', label: 'Растрёпанная', src: './assets/modular/hair_m_tousled.webp', cx: 128, cy: 86, width: 148, gender: 'm' },
  { id: 'hair_m_sidepart', label: 'Седина набок', src: './assets/modular/hair_m_sidepart.webp', cx: 128, cy: 86, width: 144, gender: 'm' },
];

export const MODULAR_OUTFITS: LayerPlacement[] = [
  { id: 'outfit_trench', label: 'Тренч и галстук', src: './assets/modular/outfit_trench.webp', cx: 128, cy: 294, width: 278, gender: 'any' },
  { id: 'outfit_apron', label: 'Фартук бариста', src: './assets/modular/outfit_apron.webp', cx: 128, cy: 298, width: 278, gender: 'any' },
  { id: 'outfit_tweed', label: 'Твидовый пиджак', src: './assets/modular/outfit_tweed.webp', cx: 128, cy: 292, width: 280, gender: 'any' },
  { id: 'outfit_cardigan', label: 'Кардиган', src: './assets/modular/outfit_cardigan.webp', cx: 128, cy: 296, width: 278, gender: 'any' },
];

export const MODULAR_ACCESSORIES: LayerPlacement[] = [
  { id: 'acc_glasses', label: 'Круглые очки', src: './assets/modular/acc_glasses.webp', cx: 128, cy: 127, width: 88, slot: 'eyes', gender: 'any' },
  { id: 'acc_beret', label: 'Бордовый берет', src: './assets/modular/acc_beret.webp', cx: 130, cy: 58, width: 154, slot: 'hat', gender: 'any' },
  { id: 'acc_flatcap', label: 'Твидовая кепка', src: './assets/modular/acc_flatcap.webp', cx: 128, cy: 58, width: 146, slot: 'hat', gender: 'any' },
  { id: 'acc_scarf', label: 'Шёлковый шарф', src: './assets/modular/acc_scarf.webp', cx: 128, cy: 266, width: 108, slot: 'neck', gender: 'any' },
];

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const renderedCache = new Map<string, string>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  imageCache.set(src, p);
  return p;
}

export function recipeKey(recipe: ModularAvatarRecipe): string {
  return [
    recipe.backdropId,
    recipe.headId,
    recipe.hairId,
    recipe.outfitId,
    recipe.accessoryId ?? 'none',
  ].join('|');
}

/** Deterministic pseudo-random recipe from integer seed */
export function pickModularRecipe(seed: number, gender?: 'f' | 'm'): ModularAvatarRecipe {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const pick = <T,>(arr: T[]): T => arr[Math.floor(next() * arr.length) % arr.length];

  const heads = gender ? MODULAR_HEADS.filter((h) => h.gender === gender) : MODULAR_HEADS;
  const head = pick(heads);
  const matchingHairs = MODULAR_HAIRS.filter((h) => h.gender === head.gender || h.gender === 'any');
  const hair = pick(matchingHairs);
  const outfit = pick(MODULAR_OUTFITS);
  const backdrop = pick(STUDIO_BACKDROPS);
  const accessory = next() < 0.72 ? pick(MODULAR_ACCESSORIES).id : null;

  return {
    backdropId: backdrop.id,
    headId: head.id,
    hairId: hair.id,
    outfitId: outfit.id,
    accessoryId: accessory,
  };
}

/**
 * Composites a 256x320 portrait Data URL from a modular recipe.
 * Layers: Studio Backdrop -> Outfit -> Base Head -> Hair -> Accessory.
 */
export async function composeModularPortrait(recipe: ModularAvatarRecipe): Promise<string> {
  const key = recipeKey(recipe);
  const cached = renderedCache.get(key);
  if (cached) return cached;

  const backdrop =
    STUDIO_BACKDROPS.find((b) => b.id === recipe.backdropId) ?? STUDIO_BACKDROPS[0];
  const head = MODULAR_HEADS.find((h) => h.id === recipe.headId) ?? MODULAR_HEADS[0];
  const hair = MODULAR_HAIRS.find((h) => h.id === recipe.hairId) ?? MODULAR_HAIRS[0];
  const outfit = MODULAR_OUTFITS.find((o) => o.id === recipe.outfitId) ?? MODULAR_OUTFITS[0];
  const acc = recipe.accessoryId
    ? MODULAR_ACCESSORIES.find((a) => a.id === recipe.accessoryId) ?? null
    : null;

  const layers: LayerPlacement[] = [head, outfit, hair];
  if (acc) layers.push(acc);

  const loaded = await Promise.all(layers.map((l) => loadImage(l.src)));
  const imgById = new Map<string, HTMLImageElement>();
  layers.forEach((l, i) => imgById.set(l.id, loaded[i]));

  const W = 256;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return head.src;

  // 1. Softly vignetted studio backdrop
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.4, 24, W * 0.5, H * 0.48, W * 0.82);
  grad.addColorStop(0, backdrop.bg);
  grad.addColorStop(1, backdrop.vignette);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const drawLayer = (layer: LayerPlacement) => {
    const img = imgById.get(layer.id);
    if (!img || !img.naturalWidth) return;
    const drawW = layer.width;
    const drawH = (img.naturalHeight / img.naturalWidth) * drawW;
    ctx.drawImage(img, layer.cx - drawW / 2, layer.cy - drawH / 2, drawW, drawH);
  };

  // Draw order: Outfit (back collar & shoulders) -> Base Head + V-tucked neck -> Hair -> Accessory
  drawLayer(outfit);
  drawLayer(head);
  drawLayer(hair);
  if (acc) drawLayer(acc);

  const dataUrl = canvas.toDataURL('image/webp', 0.88);
  renderedCache.set(key, dataUrl);
  return dataUrl;
}
