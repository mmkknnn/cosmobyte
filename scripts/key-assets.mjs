// Turns raw generated images (solid #FF00FF background) into transparent PNG assets.
// Input:  assets/_raw/<raw>.(png|jpg)
// Output: assets/<out>.png and public/assets/<out>.png
// Modes:
//   fit     — crop to the visible content, then scale into w×h keeping proportions (sprites, icons, effects)
//   stretch — scale the whole image to exactly w×h (UI frames with a fixed size)
// Run: node scripts/key-assets.mjs
import fs from 'fs';
import path from 'path';
import { PNG } from 'pngjs';
import jpeg from 'jpeg-js';

const RAW_DIR = path.join(process.cwd(), 'assets', '_raw');
const OUT_ROOTS = [
  path.join(process.cwd(), 'assets'),
  path.join(process.cwd(), 'public', 'assets')
];

const MANIFEST = [
  // effects
  { raw: 'explosion', out: 'effects/explosion', w: 128, h: 128, mode: 'fit' },
  { raw: 'engine_fire', out: 'effects/engine_fire', w: 64, h: 128, mode: 'fit' },
  { raw: 'stage_separation', out: 'effects/stage_separation', w: 160, h: 160, mode: 'fit' },
  // sprites
  { raw: 'rocket', out: 'sprites/rocket', w: 128, h: 256, mode: 'fit' },
  { raw: 'rocket_stage2', out: 'sprites/rocket_stage2', w: 100, h: 220, mode: 'fit' },
  { raw: 'rocket_stage3', out: 'sprites/rocket_stage3', w: 80, h: 160, mode: 'fit' },
  { raw: 'bird', out: 'sprites/bird', w: 64, h: 64, mode: 'fit' },
  { raw: 'falling_object', out: 'sprites/falling_object', w: 64, h: 64, mode: 'fit' },
  { raw: 'piano', out: 'sprites/piano', w: 64, h: 64, mode: 'fit' },
  { raw: 'satellite', out: 'sprites/satellite', w: 64, h: 64, mode: 'fit' },
  { raw: 'gift', out: 'sprites/gift', w: 64, h: 64, mode: 'fit' },
  { raw: 'space_ranger_ship', out: 'sprites/space_ranger_ship', w: 64, h: 64, mode: 'fit' },
  { raw: 'enemy_ship', out: 'sprites/enemy_ship', w: 64, h: 64, mode: 'fit' },
  { raw: 'star_shard', out: 'sprites/star_shard', w: 64, h: 64, mode: 'fit' },
  { raw: 'laser_bolt', out: 'sprites/laser_bolt', w: 32, h: 32, mode: 'fit' },
  // characters (portraits, 512×512, transparent)
  { raw: 'boss_v2_serious', out: 'characters/boss/serious', w: 512, h: 512, mode: 'fit' },
  { raw: 'boss_v2_inspiring', out: 'characters/boss/inspiring', w: 512, h: 512, mode: 'fit' },
  { raw: 'boss_v2_proud', out: 'characters/boss/proud', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_01_determined', out: 'characters/crew_01/determined', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_01_focused', out: 'characters/crew_01/focused', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_02_v2_thoughtful', out: 'characters/crew_02/thoughtful', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_02_v2_smug', out: 'characters/crew_02/smug', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_03_cheerful', out: 'characters/crew_03/cheerful', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_03_focused', out: 'characters/crew_03/focused', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_04_stern', out: 'characters/crew_04/stern', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_04_protective', out: 'characters/crew_04/protective', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_05_curious', out: 'characters/crew_05/curious', w: 512, h: 512, mode: 'fit' },
  { raw: 'crew_05_excited', out: 'characters/crew_05/excited', w: 512, h: 512, mode: 'fit' },
  { raw: 'operator_neutral', out: 'characters/operator/neutral', w: 512, h: 512, mode: 'fit' },
  { raw: 'operator_shock', out: 'characters/operator/shock', w: 512, h: 512, mode: 'fit' },
  { raw: 'operator_panic', out: 'characters/operator/panic', w: 512, h: 512, mode: 'fit' },
  // ui
  { raw: 'launch_button', out: 'ui/buttons/launch_button', w: 260, h: 110, mode: 'stretch' },
  { raw: 'touch_arrow_left', out: 'ui/buttons/touch_arrow_left', w: 96, h: 96, mode: 'fit' },
  { raw: 'touch_arrow_right', out: 'ui/buttons/touch_arrow_right', w: 96, h: 96, mode: 'fit' },
  { raw: 'dialog_panel', out: 'ui/panels/dialog_panel', w: 1180, h: 200, mode: 'stretch' },
  { raw: 'dossier_card_v2', out: 'ui/panels/dossier_card', w: 560, h: 620, mode: 'stretch' },
  { raw: 'heart', out: 'ui/icons/heart', w: 48, h: 48, mode: 'fit' },
  { raw: 'stage_indicator', out: 'ui/icons/stage_indicator', w: 48, h: 48, mode: 'fit' }
];

// Distance from the key color: below LO fully transparent, above HI fully opaque, smooth between.
const KEY_LO = 40;
const KEY_HI = 110;

function decode(file) {
  const buf = fs.readFileSync(file);
  if (file.endsWith('.png')) {
    const p = PNG.sync.read(buf);
    return { width: p.width, height: p.height, data: p.data };
  }
  if (/\.jpe?g$/i.test(file)) {
    const j = jpeg.decode(buf, { useTArray: true });
    return { width: j.width, height: j.height, data: j.data };
  }
  throw new Error(`Unsupported image format: ${file}`);
}

// The generator rarely returns exactly #FF00FF, so the key color is sampled from the image corners.
function sampleKeyColor(img) {
  const patch = 8;
  const corners = [
    [0, 0],
    [img.width - patch, 0],
    [0, img.height - patch],
    [img.width - patch, img.height - patch]
  ];
  let r = 0, g = 0, b = 0, n = 0;
  for (const [cx, cy] of corners) {
    for (let y = cy; y < cy + patch; y++) {
      for (let x = cx; x < cx + patch; x++) {
        const o = (y * img.width + x) * 4;
        r += img.data[o];
        g += img.data[o + 1];
        b += img.data[o + 2];
        n++;
      }
    }
  }
  return [r / n, g / n, b / n];
}

function keyOut(img) {
  const { width, height, data } = img;
  const [kr, kg, kb] = sampleKeyColor(img);
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    const dr = data[o] - kr;
    const dg = data[o + 1] - kg;
    const db = data[o + 2] - kb;
    const d = Math.sqrt(dr * dr + dg * dg + db * db);
    if (d <= KEY_LO) data[o + 3] = 0;
    else if (d < KEY_HI) data[o + 3] = Math.round((255 * (d - KEY_LO)) / (KEY_HI - KEY_LO));
    else data[o + 3] = 255;
  }
  return img;
}

function contentBox(img) {
  let x0 = img.width, y0 = img.height, x1 = -1, y1 = -1;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (img.data[(y * img.width + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) throw new Error('Image is empty after keying');
  return { x0, y0, x1, y1 };
}

// Nearest-neighbour sampling keeps pixel-art edges crisp.
function fitNearest(img, box, tw, th, keepAspect) {
  const bw = box.x1 - box.x0 + 1;
  const bh = box.y1 - box.y0 + 1;
  let dw = tw, dh = th;
  if (keepAspect) {
    const s = Math.min(tw / bw, th / bh);
    dw = Math.max(1, Math.round(bw * s));
    dh = Math.max(1, Math.round(bh * s));
  }
  const ox = Math.floor((tw - dw) / 2);
  const oy = Math.floor((th - dh) / 2);
  const out = Buffer.alloc(tw * th * 4);
  for (let y = 0; y < dh; y++) {
    const sy = box.y0 + Math.min(bh - 1, Math.floor(((y + 0.5) * bh) / dh));
    for (let x = 0; x < dw; x++) {
      const sx = box.x0 + Math.min(bw - 1, Math.floor(((x + 0.5) * bw) / dw));
      const si = (sy * img.width + sx) * 4;
      const di = ((y + oy) * tw + (x + ox)) * 4;
      out[di] = img.data[si];
      out[di + 1] = img.data[si + 1];
      out[di + 2] = img.data[si + 2];
      out[di + 3] = img.data[si + 3];
    }
  }
  return out;
}

function findRaw(name) {
  if (!fs.existsSync(RAW_DIR)) return null;
  const file = fs.readdirSync(RAW_DIR).find(f => f.startsWith(`${name}.`));
  return file ? path.join(RAW_DIR, file) : null;
}

let done = 0;
for (const item of MANIFEST) {
  const raw = findRaw(item.raw);
  if (!raw) {
    console.warn(`[skip] ${item.raw}: no raw image in assets/_raw`);
    continue;
  }
  const img = keyOut(decode(raw));
  // Both modes crop to the visible content first; stretch then fills w×h exactly.
  const box = contentBox(img);
  const png = new PNG({ width: item.w, height: item.h });
  png.data = fitNearest(img, box, item.w, item.h, item.mode === 'fit');
  const encoded = PNG.sync.write(png);
  for (const root of OUT_ROOTS) {
    const file = path.join(root, `${item.out}.png`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, encoded);
  }
  done++;
  console.log(`[ok] ${item.out}: ${path.basename(raw)} → ${item.w}×${item.h} (${item.mode})`);
}

console.log(`Processed ${done} of ${MANIFEST.length} assets.`);
