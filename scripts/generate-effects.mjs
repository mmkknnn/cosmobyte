// Generates hand-drawn SVG effect placeholders for assets/effects.
// Art is procedural vector geometry (no neural generation, no downloads).
// Run: node scripts/generate-effects.mjs
import fs from 'fs';
import path from 'path';

// Deterministic pseudo-random so the output is stable between runs.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function header(spec) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!--
================================================================================
ASSET PLACEHOLDER SPECIFICATION
Name: ${spec.name}
Purpose: ${spec.purpose}
Recommended resolution: ${spec.resolution}
Aspect ratio: ${spec.aspect}
Format: SVG (vector, scalable)
Background: Transparent
Description: ${spec.description}
Framing: ${spec.framing}
Usage notes: ${spec.usage}
================================================================================
-->`;
}

function explosion() {
  const r = rng(7);
  const rays = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + (r() - 0.5) * 0.25;
    const tip = i % 2 === 0 ? 58 + r() * 6 : 44 + r() * 6;
    const half = 0.12;
    const p1 = [64 + Math.cos(a - half) * 14, 64 + Math.sin(a - half) * 14];
    const p2 = [64 + Math.cos(a) * tip, 64 + Math.sin(a) * tip];
    const p3 = [64 + Math.cos(a + half) * 14, 64 + Math.sin(a + half) * 14];
    rays.push(`<polygon points="${p1.join(',')} ${p2.join(',')} ${p3.join(',')}" fill="#f97316" fill-opacity="0.9"/>`);
  }
  const sparks = [];
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2;
    const d = 40 + r() * 20;
    sparks.push(`<circle cx="${(64 + Math.cos(a) * d).toFixed(1)}" cy="${(64 + Math.sin(a) * d).toFixed(1)}" r="${(1 + r() * 1.5).toFixed(1)}" fill="#fde047"/>`);
  }
  return `${header({
    name: 'EFFECT_EXPLOSION',
    purpose: 'Burst effect on collision or obstacle destruction (arcade and space minigames).',
    resolution: '128×128',
    aspect: '1:1',
    description: 'Fiery radial explosion: white-hot core, yellow-orange fireball, dark red smoke rim, jagged flame rays, shockwave ring and sparks.',
    framing: 'Centered on the canvas. Keep the outer rays inside the 128px frame.',
    usage: 'Can be drawn at 32–96 px for small hits. Later can be split into a sprite sheet of 4–6 frames with growing radius and fading opacity.'
  })}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <defs>
    <radialGradient id="expCore" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.28" stop-color="#fde047"/>
      <stop offset="0.6" stop-color="#f97316"/>
      <stop offset="0.85" stop-color="#7f1d1d" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#1c1917" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="64" cy="64" r="62" fill="#1c1917" fill-opacity="0.35"/>
  ${rays.join('\n  ')}
  <circle cx="64" cy="64" r="36" fill="url(#expCore)"/>
  <circle cx="64" cy="64" r="50" fill="none" stroke="#fde047" stroke-width="2" stroke-opacity="0.7" stroke-dasharray="6 4"/>
  ${sparks.join('\n  ')}
</svg>
`;
}

function engineFire() {
  return `${header({
    name: 'EFFECT_ENGINE_FIRE',
    purpose: 'Looping plasma thruster flame drawn under the rocket nozzle.',
    resolution: '64×128',
    aspect: '1:2',
    description: 'Cyan plasma plume: wide translucent outer flame, brighter mid flame and white-hot core, with side flicker tongues.',
    framing: 'Top edge sits at the nozzle. The flame points down.',
    usage: 'Place the top center on the nozzle position. Scale the height to match the thrust; animate with opacity pulse 0.8–1.0.'
  })}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 128" width="64" height="128">
  <defs>
    <linearGradient id="fireOuter" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bae6fd" stop-opacity="0.95"/>
      <stop offset="0.5" stop-color="#38bdf8" stop-opacity="0.75"/>
      <stop offset="1" stop-color="#1e3a8a" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fireMid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="0.6" stop-color="#7dd3fc" stop-opacity="0.8"/>
      <stop offset="1" stop-color="#0284c7" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fireCore" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#e0f2fe" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="20" y="0" width="24" height="4" rx="1" fill="#334155"/>
  <path d="M20 4 C16 40 12 72 32 126 C52 72 48 40 44 4 Z" fill="url(#fireOuter)"/>
  <path d="M24 4 C23 36 22 60 32 106 C42 60 41 36 40 4 Z" fill="url(#fireMid)"/>
  <path d="M28 4 C28 24 28 40 32 66 C36 40 36 24 36 4 Z" fill="url(#fireCore)"/>
  <path d="M16 36 C12 52 14 64 20 74 C18 62 18 50 20 40 Z" fill="#38bdf8" fill-opacity="0.45"/>
  <path d="M48 36 C52 52 50 64 44 74 C46 62 46 50 44 40 Z" fill="#38bdf8" fill-opacity="0.45"/>
</svg>
`;
}

function stageSeparation() {
  const r = rng(21);
  const dots = [];
  for (let i = 0; i < 28; i++) {
    const a = r() * Math.PI * 2;
    const d = 58 + r() * 14;
    dots.push(`<circle cx="${(80 + Math.cos(a) * d).toFixed(1)}" cy="${(80 + Math.sin(a) * d).toFixed(1)}" r="${(0.8 + r() * 1.8).toFixed(1)}" fill="#e0f2fe" fill-opacity="${(0.35 + r() * 0.4).toFixed(2)}"/>`);
  }
  const clamps = [0, 90, 180, 270].map(deg => {
    const a = (deg * Math.PI) / 180;
    const x1 = 80 + Math.cos(a) * 26, y1 = 80 + Math.sin(a) * 26;
    const x2 = 80 + Math.cos(a) * 46, y2 = 80 + Math.sin(a) * 46;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
  <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>`;
  });
  return `${header({
    name: 'EFFECT_STAGE_SEPARATION',
    purpose: 'Flash and jettison effect when a rocket stage is detached (Stage I → II).',
    resolution: '160×160',
    aspect: '1:1',
    description: 'Central white-blue flash, two expanding shock rings, four jettisoned clamp bolts on the cardinal directions and a dispersing gas cloud of dots.',
    framing: 'Centered on the separation plane. Clamps point outward from the center.',
    usage: 'Play once: flash scales 0.3→1.2 and fades over ~0.4 s; rings expand and fade over ~0.8 s; clamps drift outward.'
  })}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <defs>
    <radialGradient id="sepFlash" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.45" stop-color="#93c5fd" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${dots.join('\n  ')}
  <circle cx="80" cy="80" r="50" fill="none" stroke="#93c5fd" stroke-width="4" stroke-opacity="0.8"/>
  <circle cx="80" cy="80" r="68" fill="none" stroke="#e0f2fe" stroke-width="1.5" stroke-opacity="0.45" stroke-dasharray="4 5"/>
  ${clamps.join('\n  ')}
  <circle cx="80" cy="80" r="30" fill="url(#sepFlash)"/>
</svg>
`;
}

const EFFECTS = [
  { file: 'explosion', svg: explosion, txt: 'EFFECT_EXPLOSION\n\nRecommended resolution: 128×128\nAspect ratio: 1:1\nFormat: SVG\nBackground: Transparent\n\nPurpose:\nBurst effect on collision or obstacle destruction.\n\nDescription:\nFiery radial explosion with white core, orange fireball, smoke rim, flame rays, shockwave ring and sparks.\n' },
  { file: 'engine_fire', svg: engineFire, txt: 'EFFECT_ENGINE_FIRE\n\nRecommended resolution: 64×128\nAspect ratio: 1:2\nFormat: SVG\nBackground: Transparent\n\nPurpose:\nLooping plasma thruster flame under the rocket nozzle.\n\nDescription:\nCyan plasma plume with bright core and side flicker tongues. Top center on the nozzle.\n' },
  { file: 'stage_separation', svg: stageSeparation, txt: 'EFFECT_STAGE_SEPARATION\n\nRecommended resolution: 160×160\nAspect ratio: 1:1\nFormat: SVG\nBackground: Transparent\n\nPurpose:\nFlash and jettison effect when a rocket stage detaches.\n\nDescription:\nCentral flash, two shock rings, four jettisoned clamps and a dispersing gas cloud.\n' }
];

const targets = [
  path.join(process.cwd(), 'assets', 'effects'),
  path.join(process.cwd(), 'public', 'assets', 'effects')
];

for (const dir of targets) {
  fs.mkdirSync(dir, { recursive: true });
  for (const e of EFFECTS) {
    fs.writeFileSync(path.join(dir, `${e.file}.svg`), e.svg(), 'utf8');
    fs.writeFileSync(path.join(dir, `${e.file}.txt`), e.txt, 'utf8');
  }
}

console.log(`Generated ${EFFECTS.length} effect assets in assets/effects and public/assets/effects.`);
