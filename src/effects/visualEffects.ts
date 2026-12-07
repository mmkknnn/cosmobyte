// Shared sprite-based visual effects for canvas scenes.
// Sprites come from the asset registry (src/config/assets.ts → ASSETS.effects).

export interface VisualEffect {
  sprite: string;
  x: number;
  y: number;
  size: number;
  duration: number;
  growth: number;
  age: number;
}

export interface EffectSpawn {
  sprite: string;
  x: number;
  y: number;
  size: number;
  duration: number;
  growth?: number;
}

export function spawnEffect(list: VisualEffect[], spawn: EffectSpawn) {
  list.push({ ...spawn, growth: spawn.growth ?? 0.4, age: 0 });
}

export function updateEffects(list: VisualEffect[], dt: number) {
  for (let i = list.length - 1; i >= 0; i--) {
    list[i].age += dt;
    if (list[i].age >= list[i].duration) list.splice(i, 1);
  }
}

export function drawEffects(
  ctx: CanvasRenderingContext2D,
  list: VisualEffect[],
  images: Record<string, HTMLImageElement>
) {
  for (const e of list) {
    const img = images[e.sprite];
    if (!img || !img.complete || img.naturalWidth === 0) continue;
    const p = e.age / e.duration;
    const s = e.size * (1 + e.growth * p);
    ctx.globalAlpha = 1 - p;
    ctx.drawImage(img, e.x - s / 2, e.y - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}

// Continuous thruster flame: top-center anchored at (x, y), gently pulsing.
export function drawEngineFlame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  width: number,
  height: number,
  now: number
) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  ctx.globalAlpha = 0.85 + 0.15 * Math.sin(now / 60);
  ctx.drawImage(img, x - width / 2, y, width, height);
  ctx.globalAlpha = 1;
}
