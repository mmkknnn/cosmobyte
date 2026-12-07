import fs from 'fs';
import path from 'path';

const newSprites = [
  {
    filename: 'space_ranger_ship',
    name: 'SPRITE_SPACE_RANGER_SHIP',
    viewBox: 64,
    color: '#38bdf8',
    svgContent: `
      <!-- Space Ranger Ship (Top-down) -->
      <polygon points="32,6 48,50 32,42 16,50" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <polygon points="32,14 42,42 32,36 22,42" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.5"/>
      <ellipse cx="32" cy="24" rx="4" ry="8" fill="#e0f2fe"/>
      <!-- Wingtip Cannons -->
      <rect x="14" y="32" width="3" height="12" fill="#38bdf8"/>
      <rect x="47" y="32" width="3" height="12" fill="#38bdf8"/>
      <!-- Thruster Glow -->
      <polygon points="28,45 36,45 32,56" fill="#facc15"/>
    `
  },
  {
    filename: 'enemy_ship',
    name: 'SPRITE_ENEMY_PIRATE_DRONE',
    viewBox: 64,
    color: '#ef4444',
    svgContent: `
      <!-- Enemy Pirate Drone (Top-down) -->
      <polygon points="32,56 14,14 32,24 50,14" fill="#1f1315" stroke="#ef4444" stroke-width="2"/>
      <circle cx="32" cy="30" r="6" fill="#ef4444" stroke="#fca5a5" stroke-width="1.5"/>
      <!-- Dual Red Plasma Emitters -->
      <rect x="16" y="10" width="4" height="10" fill="#f87171"/>
      <rect x="44" y="10" width="4" height="10" fill="#f87171"/>
      <polygon points="28,20 36,20 32,8" fill="#ea580c"/>
    `
  },
  {
    filename: 'star_shard',
    name: 'SPRITE_STAR_SHARD_ITEM',
    viewBox: 64,
    color: '#facc15',
    svgContent: `
      <!-- Glowing Star Shard (Quest Item) -->
      <polygon points="32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24" fill="#facc15" stroke="#ffffff" stroke-width="2"/>
      <circle cx="32" cy="32" r="8" fill="#ffffff" fill-opacity="0.9"/>
      <circle cx="32" cy="32" r="16" fill="none" stroke="#fde047" stroke-width="1.5" stroke-dasharray="4 3"/>
    `
  },
  {
    filename: 'laser_bolt',
    name: 'SPRITE_LASER_BOLT',
    viewBox: 32,
    color: '#38bdf8',
    svgContent: `
      <!-- Plasma Laser Bolt -->
      <rect x="13" y="4" width="6" height="24" rx="3" fill="#38bdf8" stroke="#ffffff" stroke-width="1"/>
    `
  }
];

function generateSprite(s) {
  const v = s.viewBox;
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- PLACEHOLDER: ${s.name} -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${v} ${v}" width="${v}" height="${v}">
  <rect x="1" y="1" width="${v - 2}" height="${v - 2}" rx="4" fill="#030712" fill-opacity="0.8" stroke="${s.color}" stroke-width="1" stroke-dasharray="3 2"/>
  ${s.svgContent}
  <rect x="2" y="${v - 9}" width="${v - 4}" height="7" fill="${s.color}" rx="1"/>
  <text x="${v / 2}" y="${v - 3.5}" fill="#000000" font-family="'Courier New', monospace" font-size="5.5" font-weight="900" text-anchor="middle">
    PLACEHOLDER
  </text>
</svg>`;
}

const targetDirs = [
  path.join(process.cwd(), 'public', 'assets', 'sprites'),
  path.join(process.cwd(), 'assets', 'sprites')
];

for (const dir of targetDirs) {
  fs.mkdirSync(dir, { recursive: true });
  for (const s of newSprites) {
    const svgPath = path.join(dir, `${s.filename}.svg`);
    const txtPath = path.join(dir, `${s.filename}.txt`);

    fs.writeFileSync(svgPath, generateSprite(s), 'utf8');
    fs.writeFileSync(txtPath, `${s.name}\nRecommended resolution: ${s.viewBox}x${s.viewBox}\nFormat: PNG/SVG\nBackground: Transparent\n`, 'utf8');
  }
}

console.log('Space Rangers sprites generated in public/assets/sprites and assets/sprites');
