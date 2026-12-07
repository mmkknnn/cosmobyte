import fs from 'fs';
import path from 'path';

// Generate a festive gift box placeholder
const giftSvg = `<?xml version="1.0" encoding="UTF-8"?>
<!--
ASSET PLACEHOLDER: SPRITE_FALLING_GIFT
Cosmic Holiday Gift Box for Captain Horya and AquaBaytus crews
-->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect x="1" y="1" width="62" height="62" rx="4" fill="#030712" fill-opacity="0.8" stroke="#ec4899" stroke-width="1" stroke-dasharray="4 2"/>
  
  <!-- Tech brackets -->
  <path d="M 3 8 L 3 3 L 8 3" fill="none" stroke="#ec4899" stroke-width="1.5"/>
  <path d="M 56 3 L 61 3 L 61 8" fill="none" stroke="#ec4899" stroke-width="1.5"/>
  <path d="M 3 56 L 3 61 L 8 61" fill="none" stroke="#ec4899" stroke-width="1.5"/>
  <path d="M 56 61 L 61 61 L 61 56" fill="none" stroke="#ec4899" stroke-width="1.5"/>

  <!-- Gift Box Silhouette -->
  <rect x="14" y="24" width="36" height="28" rx="3" fill="#be123c" stroke="#f43f5e" stroke-width="2"/>
  <rect x="11" y="18" width="42" height="8" rx="2" fill="#e11d48" stroke="#fb7185" stroke-width="2"/>
  <!-- Ribbon Ribs -->
  <rect x="29" y="18" width="6" height="34" fill="#facc15"/>
  <rect x="14" y="34" width="36" height="6" fill="#facc15"/>
  <!-- Bow on top -->
  <path d="M 32 18 Q 22 8 28 18 Q 32 14 32 18 Q 32 14 36 18 Q 42 8 32 18 Z" fill="#facc15" stroke="#eab308" stroke-width="1.5"/>

  <!-- Placeholder Badge -->
  <rect x="2" y="53" width="60" height="9" fill="#ec4899" rx="1"/>
  <text x="32" y="60" fill="#000000" font-family="'Courier New', monospace" font-size="6.5" font-weight="900" text-anchor="middle" letter-spacing="0.5">
    HOLIDAY GIFT
  </text>
</svg>`;

const giftTxt = `SPRITE_FALLING_GIFT

Recommended resolution: 64×64
Aspect ratio: 1:1
Format: PNG
Background: Transparent

Purpose:
Holiday easter-egg falling obstacle (Cosmic Holiday Gift Box).

Description:
A festive red and golden gift box with ribbon bow, floating through space.
`;

const dirs = [
  path.join(process.cwd(), 'public', 'assets', 'sprites'),
  path.join(process.cwd(), 'assets', 'sprites')
];

for (const d of dirs) {
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'gift.svg'), giftSvg, 'utf8');
  fs.writeFileSync(path.join(d, 'gift.txt'), giftTxt, 'utf8');
}

console.log('Generated gift placeholder in public/assets/sprites and assets/sprites');
