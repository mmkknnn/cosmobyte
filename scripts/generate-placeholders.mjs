import fs from 'fs';
import path from 'path';

const ASSETS_SPECS = [
  // Backgrounds
  {
    category: 'backgrounds',
    id: 'radio_room',
    filename: 'radio_room',
    name: 'RADIO_ROOM_BACKGROUND',
    purpose: 'Background for Scene 1 (The Mysterious Message). Depicts ground station at night.',
    recommendedResolution: '1920×1080',
    aspectRatio: '16:9',
    format: 'PNG',
    background: 'Opaque',
    themeColor: '#1e1b4b',
    accentColor: '#06b6d4',
    description: 'Pixel art interior of a futuristic space radio station. A radio operator sits in front of multiple monitors and communication equipment.',
    additionalRequirements: 'Dark room ambiance, glowing CRT monitors with waveforms, glowing green and cyan status LEDs, desk clutter, coffee mug.'
  },
  {
    category: 'backgrounds',
    id: 'company_hall',
    filename: 'company_hall',
    name: 'COMPANY_HALL_BACKGROUND',
    purpose: 'Background for Scene 2 (Expedition Assembly). Main conference hall of CosmoByte HQ.',
    recommendedResolution: '1920×1080',
    aspectRatio: '16:9',
    format: 'PNG',
    background: 'Opaque',
    themeColor: '#0f172a',
    accentColor: '#38bdf8',
    description: 'Corporate briefing auditorium of CosmoByte corporation. Center features a massive 3D holographic star map and panoramic launchpad vista.',
    additionalRequirements: 'High-tech corporate aesthetics, glass platforms, holographic projections, futuristic architectural columns.'
  },
  {
    category: 'backgrounds',
    id: 'rocket_interior',
    filename: 'rocket_interior',
    name: 'ROCKET_INTERIOR_BACKGROUND',
    purpose: 'Background for Scene 3 (Launch Countdown). CosmoByte-1 command bridge.',
    recommendedResolution: '1920×1080',
    aspectRatio: '16:9',
    format: 'PNG',
    background: 'Opaque',
    themeColor: '#172554',
    accentColor: '#f97316',
    description: 'Intricate command cockpit of the CosmoByte-1 expedition rocket. Multiple flight consoles, HUD visors, emergency launch lever.',
    additionalRequirements: 'Sci-fi instrumentation, amber warning lamps, panoramic reinforced canopy showing the sky/launch gantry outside.'
  },
  {
    category: 'backgrounds',
    id: 'space',
    filename: 'space',
    name: 'SPACE_BACKGROUND',
    purpose: 'Background for Scene 4 finale and Victory screen. Deep orbit of Earth.',
    recommendedResolution: '1920×1080',
    aspectRatio: '16:9',
    format: 'PNG',
    background: 'Opaque',
    themeColor: '#030712',
    accentColor: '#a855f7',
    description: 'Infinite cosmic void scattered with brilliant distant stars, subtle violet/cyan nebula dust, and the glowing blue curve of Earth.',
    additionalRequirements: 'Parallax-friendly starfield layers, realistic atmospheric glow around Earth limb, cosmic depth.'
  },

  // Characters - Operator
  {
    category: 'characters/operator',
    id: 'operator_neutral',
    filename: 'neutral',
    name: 'PORTRAIT_OPERATOR_NEUTRAL',
    purpose: 'Character portrait for Kyle Reno (Ground Relay Operator) - calm/attentive state.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0e7490',
    accentColor: '#22d3ee',
    description: 'Young radio operator with messy brown hair, wearing communication headset with glowing mic, station jacket with CosmoByte badge.',
    framing: 'Bust crop from chest up, facing 3/4 right towards the dialogue box center.',
    additionalRequirements: 'Sharp pixel outlines, anime/retro JRPG aesthetic matching VA-11 Hall-A.'
  },
  {
    category: 'characters/operator',
    id: 'operator_shock',
    filename: 'shock',
    name: 'PORTRAIT_OPERATOR_SHOCK',
    purpose: 'Character portrait for Kyle Reno - shocked upon hearing the secret recipe signal.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0e7490',
    accentColor: '#fbbf24',
    description: 'Kyle with wide eyes, mouth agape, hands touching his headphones in disbelief as static turns into words.',
    framing: 'Bust crop from chest up, dramatic expression lines.',
    additionalRequirements: 'Expressive comic/manga sweat drop or shock mark.'
  },
  {
    category: 'characters/operator',
    id: 'operator_panic',
    filename: 'panic',
    name: 'PORTRAIT_OPERATOR_PANIC',
    purpose: 'Character portrait for Kyle Reno - frantic realization, dashing to alert boss.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0e7490',
    accentColor: '#ef4444',
    description: 'Kyle jumping up, knocking chair back, urgent shout, wide pupils.',
    framing: 'Dynamic angled bust crop with motion streaks.',
    additionalRequirements: 'Urgent red accenting.'
  },

  // Characters - Boss
  {
    category: 'characters/boss',
    id: 'boss_serious',
    filename: 'serious',
    name: 'PORTRAIT_BOSS_SERIOUS',
    purpose: 'Character portrait for Arthur Vance (CosmoByte Founder & CEO) - grave briefing.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#431407',
    accentColor: '#f97316',
    description: 'Distinguished executive in high-collar cyber-trenchcoat, silver hair, cybernetic monocle over left eye, sharp commanding gaze.',
    framing: 'Bust crop, chest up, imposing straight-on posture.',
    additionalRequirements: 'Authoritative demeanor, metallic gold trim on suit.'
  },
  {
    category: 'characters/boss',
    id: 'boss_inspiring',
    filename: 'inspiring',
    name: 'PORTRAIT_BOSS_INSPIRING',
    purpose: 'Character portrait for Arthur Vance - delivering passionate rally speech to crew.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#431407',
    accentColor: '#fb923c',
    description: 'Arthur with a proud smirk and clenched fist, cybernetic eye glowing bright amber with determination.',
    framing: 'Bust crop, slightly tilted upward heroic perspective.',
    additionalRequirements: 'Warm motivational aura.'
  },
  {
    category: 'characters/boss',
    id: 'boss_proud',
    filename: 'proud',
    name: 'PORTRAIT_BOSS_PROUD',
    purpose: 'Character portrait for Arthur Vance - approving the assembled expedition.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#431407',
    accentColor: '#22c55e',
    description: 'Arthur smiling with deep satisfaction, nodding with respect to the five volunteers.',
    framing: 'Bust crop, calm noble expression.',
    additionalRequirements: 'Subtle lens flare on cybernetic monocle.'
  },

  // Characters - Crew 01 (Nova Skye)
  {
    category: 'characters/crew_01',
    id: 'crew_01_determined',
    filename: 'determined',
    name: 'PORTRAIT_CREW01_NOVA_DETERMINED',
    purpose: 'Captain Nova Skye - Commander & Ace Pilot. Primary portrait.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#1e3a8a',
    accentColor: '#38bdf8',
    description: 'Nova Skye, female ace pilot with short electric blue hair, flight suit with thermal collar, confident half-smile, sharp amber eyes.',
    framing: 'Bust crop, head angled 15 degrees, ready for flight.',
    additionalRequirements: 'Heroic JRPG protagonist vibe, sleek aviator pin.'
  },
  {
    category: 'characters/crew_01',
    id: 'crew_01_focused',
    filename: 'focused',
    name: 'PORTRAIT_CREW01_NOVA_FOCUSED',
    purpose: 'Captain Nova Skye - cockpit control & high-G launch focus.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#1e3a8a',
    accentColor: '#60a5fa',
    description: 'Nova with flight visor pulled down, HUD reflections on visor glass, intense concentration.',
    framing: 'Bust crop with flight helmet/visor.',
    additionalRequirements: 'HUD telemetry data reflected on visor.'
  },

  // Characters - Crew 02 (Dr. Elijah Morrow)
  {
    category: 'characters/crew_02',
    id: 'crew_02_thoughtful',
    filename: 'thoughtful',
    name: 'PORTRAIT_CREW02_ELIJAH_THOUGHTFUL',
    purpose: 'Dr. Elijah Morrow - Chief Engineer & Cyberneticist.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#14532d',
    accentColor: '#4ade80',
    description: 'Eccentric engineer with round brass goggles perched on forehead, messy dark green hair, grease smudge on cheek, wrench over shoulder.',
    framing: 'Bust crop, holding holographic diagnostic tool.',
    additionalRequirements: 'Quirky intellect, warm approachable look.'
  },
  {
    category: 'characters/crew_02',
    id: 'crew_02_smug',
    filename: 'smug',
    name: 'PORTRAIT_CREW02_ELIJAH_SMUG',
    purpose: 'Dr. Elijah Morrow - bragging about quantum engines.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#14532d',
    accentColor: '#86efac',
    description: 'Elijah adjusting his goggles with a triumphant smirk, convinced of machine perfection.',
    framing: 'Bust crop, cocky engineer grin.',
    additionalRequirements: 'Green plasma spark on tool.'
  },

  // Characters - Crew 03 (Layla Vexler)
  {
    category: 'characters/crew_03',
    id: 'crew_03_cheerful',
    filename: 'cheerful',
    name: 'PORTRAIT_CREW03_LAYLA_CHEERFUL',
    purpose: 'Layla Vexler - Stellar Navigator & Astrogation prodigy.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#581c87',
    accentColor: '#c084fc',
    description: 'Cheerful girl with long purple twintails, star-shaped hairpins, oversized navigator uniform, holding glowing holographic star-compass.',
    framing: 'Bust crop, bright energetic smile, head slightly tilted.',
    additionalRequirements: 'Playful anime astrogator style.'
  },
  {
    category: 'characters/crew_03',
    id: 'crew_03_focused',
    filename: 'focused',
    name: 'PORTRAIT_CREW03_LAYLA_FOCUSED',
    purpose: 'Layla Vexler - calculating hyperspace vectors during flight.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#581c87',
    accentColor: '#e879f9',
    description: 'Layla studying star trajectories, serious gaze, purple eyes reflecting constellations.',
    framing: 'Bust crop, calculating trajectory vectors.',
    additionalRequirements: 'Constellation chart overlay.'
  },

  // Characters - Crew 04 (Sgt. Brock Tarkov)
  {
    category: 'characters/crew_04',
    id: 'crew_04_stern',
    filename: 'stern',
    name: 'PORTRAIT_CREW04_BROCK_STERN',
    purpose: 'Sgt. Brock Tarkov - External Defense & Heavy Shield Specialist.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#7c2d12',
    accentColor: '#fb923c',
    description: 'Towering veteran with shaved head, cybernetic jaw reinforcement, heavy powered exo-armor shoulders, scar over right eyebrow.',
    framing: 'Imposing wide bust crop, solid stance.',
    additionalRequirements: 'Tough but honorable guardian vibe.'
  },
  {
    category: 'characters/crew_04',
    id: 'crew_04_protective',
    filename: 'protective',
    name: 'PORTRAIT_CREW04_BROCK_PROTECTIVE',
    purpose: 'Sgt. Brock Tarkov - activating kinetic barrier shields.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#7c2d12',
    accentColor: '#fdba74',
    description: 'Brock with fists raised, armor energizing with orange kinetic forcefield sparks, stern protective glare.',
    framing: 'Bust crop with raised armored gauntlets.',
    additionalRequirements: 'Energy barrier glow around armor.'
  },

  // Characters - Crew 05 (Mira Lin)
  {
    category: 'characters/crew_05',
    id: 'crew_05_curious',
    filename: 'curious',
    name: 'PORTRAIT_CREW05_MIRA_CURIOUS',
    purpose: 'Mira Lin - Xenochemist & Astrobiologist analyzing the Secret Recipe.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#831843',
    accentColor: '#f472b6',
    description: 'Brilliant scientist with sleek bob-cut dark hair, white high-tech lab coat over violet suit, examining glowing test vial with wonder.',
    framing: 'Bust crop, looking with fascinated curiosity at sample.',
    additionalRequirements: 'Subtle bio-luminescent reflections.'
  },
  {
    category: 'characters/crew_05',
    id: 'crew_05_excited',
    filename: 'excited',
    name: 'PORTRAIT_CREW05_MIRA_EXCITED',
    purpose: 'Mira Lin - discovering cosmic recipe spectral match.',
    recommendedResolution: '512×512',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#831843',
    accentColor: '#fbcfe8',
    description: 'Mira with sparkling pink eyes, radiant joyful expression, holding up molecular scan pad.',
    framing: 'Bust crop, enthusiastic discovery gesture.',
    additionalRequirements: 'Molecular formula holographic glow.'
  },

  // Sprites
  {
    category: 'sprites',
    id: 'rocket',
    filename: 'rocket',
    name: 'SPRITE_ROCKET_STAGE1',
    spriteType: 'rocket_s1',
    purpose: 'Player controlled ship during Stage 1 ascent in the arcade minigame.',
    recommendedResolution: '128×256',
    aspectRatio: '1:2',
    viewBoxWidth: 128,
    viewBoxHeight: 256,
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0369a1',
    accentColor: '#38bdf8',
    description: 'Full CosmoByte-1 spacecraft with main fuselage and dual cryogenic booster tanks attached on lateral pylons.',
    framing: 'Top-down / rear-isometric vertical alignment, pointing upwards.',
    additionalRequirements: 'Pixel-art sprite style, clean silhouette for precise hitbox detection.'
  },
  {
    category: 'sprites',
    id: 'rocket_stage2',
    filename: 'rocket_stage2',
    name: 'SPRITE_ROCKET_STAGE2',
    spriteType: 'rocket_s2',
    purpose: 'Player controlled ship during Stage 2 after booster separation.',
    recommendedResolution: '100×220',
    aspectRatio: '1:2.2',
    viewBoxWidth: 100,
    viewBoxHeight: 220,
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0369a1',
    accentColor: '#60a5fa',
    description: 'Slimmed down core stage of CosmoByte-1, streamlined aero-hull with glowing ion vector thrusters.',
    framing: 'Vertical upward alignment, center pivot.',
    additionalRequirements: 'High-contrast cockpit canopy pixel art.'
  },
  {
    category: 'sprites',
    id: 'rocket_stage3',
    filename: 'rocket_stage3',
    name: 'SPRITE_ROCKET_STAGE3',
    spriteType: 'rocket_s3',
    purpose: 'Player ship during Stage 3 and orbital entry.',
    recommendedResolution: '80×160',
    aspectRatio: '1:2',
    viewBoxWidth: 80,
    viewBoxHeight: 160,
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0369a1',
    accentColor: '#93c5fd',
    description: 'Orbital command capsule and hyperdrive ring of CosmoByte-1 entering outer space.',
    framing: 'Vertical upward alignment.',
    additionalRequirements: 'Clean aerodynamic lines, pulsing warp core indicator.'
  },
  {
    category: 'sprites',
    id: 'bird',
    filename: 'bird',
    name: 'SPRITE_ATMOSPHERIC_BIRD',
    spriteType: 'bird',
    purpose: 'Horizontal flying obstacle in atmospheric layer (Stage 1).',
    recommendedResolution: '64×64',
    aspectRatio: '1:1',
    viewBoxWidth: 64,
    viewBoxHeight: 64,
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#854d0e',
    accentColor: '#facc15',
    description: 'Flock bird or cyber-avian traversing horizontally across screen path.',
    framing: 'Side profile with wing flap motion frames.',
    additionalRequirements: 'High contrast against sky gradient, clear hit box.'
  },
  {
    category: 'sprites',
    id: 'falling_object',
    filename: 'falling_object',
    name: 'SPRITE_FALLING_DEBRIS',
    spriteType: 'debris',
    purpose: 'Vertical falling obstacle in arcade minigame (debris, meteors).',
    recommendedResolution: '64×64',
    aspectRatio: '1:1',
    viewBoxWidth: 64,
    viewBoxHeight: 64,
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#991b1b',
    accentColor: '#f87171',
    description: 'Atmospheric burning space debris or meteorite fragment with trailing smoke/heat particles.',
    framing: 'Downward velocity angle with burning corona.',
    additionalRequirements: 'Distinct glowing core for collision visibility.'
  },
  {
    category: 'sprites',
    id: 'piano',
    filename: 'piano',
    name: 'SPRITE_FALLING_PIANO',
    spriteType: 'piano',
    purpose: 'Surprise / comedic falling obstacle (Cosmic Grand Piano).',
    recommendedResolution: '64×64',
    aspectRatio: '1:1',
    viewBoxWidth: 64,
    viewBoxHeight: 64,
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#172554',
    accentColor: '#f43f5e',
    description: 'Grand piano tumbling through orbit with keyboard, open wing lid, and music notes.',
    framing: 'Dynamic tumble perspective.',
    additionalRequirements: 'Pixel-art grand piano silhouette with clear boundary.'
  },
  {
    category: 'sprites',
    id: 'satellite',
    filename: 'satellite',
    name: 'SPRITE_FALLING_SATELLITE',
    spriteType: 'satellite',
    purpose: 'Orbital debris obstacle (Decommissioned Satellite).',
    recommendedResolution: '64×64',
    aspectRatio: '1:1',
    viewBoxWidth: 64,
    viewBoxHeight: 64,
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#334155',
    accentColor: '#38bdf8',
    description: 'Broken communication satellite with dual solar arrays and blinking antenna.',
    framing: 'Isometric orbital drift.',
    additionalRequirements: 'High contrast against space backdrop.'
  },

  // Effects
  {
    category: 'effects',
    id: 'explosion',
    filename: 'explosion',
    name: 'EFFECT_EXPLOSION',
    purpose: 'Visual burst effect triggered on collision or obstacle destruction.',
    recommendedResolution: '128×128',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#ea580c',
    accentColor: '#fde047',
    description: 'Fiery blast explosion ring with pixelated orange-yellow fireball and outward shockwave ring.',
    framing: 'Centered radial explosion burst.',
    additionalRequirements: 'Retro 16-bit arcade impact FX.'
  },
  {
    category: 'effects',
    id: 'engine_fire',
    filename: 'engine_fire',
    name: 'EFFECT_ENGINE_FIRE',
    purpose: 'Continuous plasma thruster flame animation below player rocket.',
    recommendedResolution: '64×128',
    aspectRatio: '1:2',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0284c7',
    accentColor: '#38bdf8',
    description: 'Blazing cyan/white plasma plume expanding with high velocity exhaust trails.',
    framing: 'Attached to base nozzle of rocket sprite.',
    additionalRequirements: 'Dynamic pulse glow.'
  },
  {
    category: 'effects',
    id: 'stage_separation',
    filename: 'stage_separation',
    name: 'EFFECT_STAGE_SEPARATION',
    purpose: 'Decoupling explosive bolt flash and ring smoke upon stage separation.',
    recommendedResolution: '160×160',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#3b82f6',
    accentColor: '#ffffff',
    description: 'Circular pyrotechnic separation flash with jettisoned clamps and gas dispersion ring.',
    framing: 'Horizontally centered at decoupler plane.',
    additionalRequirements: 'Dramatic high-energy flash.'
  },

  // UI
  {
    category: 'ui/buttons',
    id: 'launch_button',
    filename: 'launch_button',
    name: 'UI_BIG_LAUNCH_BUTTON',
    purpose: 'Interactive ignition trigger button in Scene 3 countdown.',
    recommendedResolution: '260×110',
    aspectRatio: '2.36:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#991b1b',
    accentColor: '#ef4444',
    description: 'Heavy industrial emergency launch push-button with safety chevron border and glowing red core.',
    framing: 'Centered UI interactive element.',
    additionalRequirements: 'Distinct hover and active pressed state visual cues.'
  },
  {
    category: 'ui/buttons',
    id: 'touch_arrow_left',
    filename: 'touch_arrow_left',
    name: 'UI_TOUCH_BUTTON_LEFT',
    purpose: 'On-screen touch navigation button for left movement.',
    recommendedResolution: '96×96',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0f172a',
    accentColor: '#06b6d4',
    description: 'Semi-transparent touch d-pad button with glowing left chevron icon.',
    framing: '1:1 square button badge.',
    additionalRequirements: 'High visibility against dark canvas background.'
  },
  {
    category: 'ui/buttons',
    id: 'touch_arrow_right',
    filename: 'touch_arrow_right',
    name: 'UI_TOUCH_BUTTON_RIGHT',
    purpose: 'On-screen touch navigation button for right movement.',
    recommendedResolution: '96×96',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0f172a',
    accentColor: '#06b6d4',
    description: 'Semi-transparent touch d-pad button with glowing right chevron icon.',
    framing: '1:1 square button badge.',
    additionalRequirements: 'High visibility against dark canvas background.'
  },
  {
    category: 'ui/panels',
    id: 'dialog_panel',
    filename: 'dialog_panel',
    name: 'UI_JRPG_DIALOGUE_PANEL',
    purpose: 'JRPG / VA-11 Hall-A style dialogue border frame.',
    recommendedResolution: '1180×200',
    aspectRatio: '5.9:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#090d16',
    accentColor: '#38bdf8',
    description: 'Dark semi-transparent panel with dual-tone cybernetic border, neon corner notches, and portrait docking port.',
    framing: 'Full-width bottom anchored panel frame.',
    additionalRequirements: 'Supports 9-slice / slice scaling.'
  },
  {
    category: 'ui/panels',
    id: 'dossier_card',
    filename: 'dossier_card',
    name: 'UI_CREW_DOSSIER_FRAME',
    purpose: 'Dossier presentation card for the 5 crew members in Scene 2.',
    recommendedResolution: '560×620',
    aspectRatio: '0.9:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0a0f1d',
    accentColor: '#a855f7',
    description: 'Sci-fi personnel file card with biometric scanner frame, stat gauges, and holographic seal.',
    framing: 'Card modal frame.',
    additionalRequirements: 'Retro-futuristic military/corporate registry styling.'
  },
  {
    category: 'ui/icons',
    id: 'heart',
    filename: 'heart',
    name: 'UI_ICON_LIFE_HEART',
    purpose: 'Life indicator in rocket flight minigame HUD.',
    recommendedResolution: '48×48',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#be123c',
    accentColor: '#fb7185',
    description: '16-bit glowing shield-heart energy cell icon.',
    framing: 'Square HUD icon.',
    additionalRequirements: 'Pixel-perfect clarity at 24px and 48px.'
  },
  {
    category: 'ui/icons',
    id: 'stage_indicator',
    filename: 'stage_indicator',
    name: 'UI_ICON_STAGE_BADGE',
    purpose: 'Current rocket stage HUD badge in minigame.',
    recommendedResolution: '48×48',
    aspectRatio: '1:1',
    format: 'PNG',
    background: 'Transparent',
    themeColor: '#0369a1',
    accentColor: '#38bdf8',
    description: 'Rocket multi-stage graphic glyph indicating separation level (I, II, III).',
    framing: 'Square HUD icon.',
    additionalRequirements: 'Crisp iconography.'
  }
];

function generateSpriteSvg(asset) {
  const w = asset.viewBoxWidth || 64;
  const h = asset.viewBoxHeight || 64;

  let graphicContent = '';

  if (asset.spriteType === 'rocket_s1') {
    graphicContent = `
      <!-- Rocket Stage 1 Wireframe & Silhouette -->
      <!-- Side Boosters -->
      <rect x="12" y="90" width="22" height="130" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
      <path d="M 12 90 Q 23 60 34 90 Z" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>
      <rect x="94" y="90" width="22" height="130" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
      <path d="M 94 90 Q 105 60 116 90 Z" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>

      <!-- Center Fuselage -->
      <path d="M 64 15 L 86 90 L 86 220 L 42 220 L 42 90 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
      <!-- Cockpit Window -->
      <ellipse cx="64" cy="95" rx="8" ry="16" fill="#38bdf8" fill-opacity="0.8"/>
      <!-- Fins -->
      <polygon points="42,180 18,225 42,220" fill="#ef4444" stroke="#f87171" stroke-width="1.5"/>
      <polygon points="86,180 110,225 86,220" fill="#ef4444" stroke="#f87171" stroke-width="1.5"/>
      <!-- Thrust nozzle -->
      <rect x="52" y="220" width="24" height="12" fill="#475569" stroke="#94a3b8" stroke-width="1"/>
    `;
  } else if (asset.spriteType === 'rocket_s2') {
    graphicContent = `
      <!-- Rocket Stage 2 Core -->
      <path d="M 50 15 L 70 80 L 70 190 L 30 190 L 30 80 Z" fill="#0f172a" stroke="#60a5fa" stroke-width="2"/>
      <ellipse cx="50" cy="85" rx="7" ry="14" fill="#60a5fa" fill-opacity="0.8"/>
      <polygon points="30,150 12,192 30,188" fill="#ef4444" stroke="#f87171" stroke-width="1.5"/>
      <polygon points="70,150 88,192 70,188" fill="#ef4444" stroke="#f87171" stroke-width="1.5"/>
      <rect x="40" y="190" width="20" height="10" fill="#475569" stroke="#94a3b8" stroke-width="1"/>
    `;
  } else if (asset.spriteType === 'rocket_s3') {
    graphicContent = `
      <!-- Rocket Stage 3 Capsule -->
      <path d="M 40 10 L 58 60 L 58 140 L 22 140 L 22 60 Z" fill="#0f172a" stroke="#93c5fd" stroke-width="2"/>
      <ellipse cx="40" cy="65" rx="6" ry="12" fill="#93c5fd" fill-opacity="0.9"/>
      <rect x="32" y="140" width="16" height="8" fill="#475569" stroke="#94a3b8" stroke-width="1"/>
    `;
  } else if (asset.spriteType === 'bird') {
    graphicContent = `
      <!-- Cyber Bird Silhouette -->
      <ellipse cx="32" cy="36" rx="16" ry="8" fill="#854d0e" stroke="#facc15" stroke-width="2"/>
      <!-- Flapping wings -->
      <polygon points="26,34 22,10 38,34" fill="#facc15" stroke="#eab308" stroke-width="1.5"/>
      <polygon points="38,36 48,34 40,42" fill="#eab308"/>
      <!-- Beak & Eye -->
      <polygon points="46,34 56,36 46,39" fill="#f97316"/>
      <circle cx="43" cy="34" r="2.5" fill="#ef4444"/>
    `;
  } else if (asset.spriteType === 'debris') {
    graphicContent = `
      <!-- Meteorite / Space Debris -->
      <polygon points="32,6 50,14 58,34 48,54 24,58 10,42 12,18" fill="#7f1d1d" stroke="#f87171" stroke-width="2"/>
      <!-- Glowing Craters -->
      <circle cx="28" cy="24" r="5" fill="#ef4444" stroke="#fca5a5" stroke-width="1"/>
      <circle cx="42" cy="38" r="4" fill="#ea580c" stroke="#fdba74" stroke-width="1"/>
      <circle cx="24" cy="44" r="3" fill="#f97316"/>
    `;
  } else if (asset.spriteType === 'piano') {
    graphicContent = `
      <!-- Cosmic Grand Piano Silhouette -->
      <path d="M 12 18 L 48 18 Q 58 26 54 44 L 14 44 Z" fill="#0f172a" stroke="#f43f5e" stroke-width="2"/>
      <!-- Open Lid Wing -->
      <line x1="14" y1="18" x2="48" y2="6" stroke="#f43f5e" stroke-width="2.5"/>
      <line x1="44" y1="9" x2="44" y2="18" stroke="#f43f5e" stroke-width="1.5"/>
      <!-- Keyboard Keys -->
      <rect x="14" y="44" width="40" height="8" fill="#ffffff" stroke="#94a3b8" stroke-width="1"/>
      <line x1="20" y1="44" x2="20" y2="52" stroke="#000000" stroke-width="1"/>
      <line x1="26" y1="44" x2="26" y2="52" stroke="#000000" stroke-width="1"/>
      <line x1="32" y1="44" x2="32" y2="52" stroke="#000000" stroke-width="1"/>
      <line x1="38" y1="44" x2="38" y2="52" stroke="#000000" stroke-width="1"/>
      <line x1="44" y1="44" x2="44" y2="52" stroke="#000000" stroke-width="1"/>
      <line x1="50" y1="44" x2="50" y2="52" stroke="#000000" stroke-width="1"/>
      <!-- Legs -->
      <line x1="16" y1="52" x2="14" y2="60" stroke="#f43f5e" stroke-width="2"/>
      <line x1="50" y1="52" x2="52" y2="60" stroke="#f43f5e" stroke-width="2"/>
    `;
  } else if (asset.spriteType === 'satellite') {
    graphicContent = `
      <!-- Satellite Main Module -->
      <rect x="24" y="24" width="16" height="16" rx="2" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
      <!-- Dual Solar Panels -->
      <rect x="4" y="26" width="16" height="12" fill="#0284c7" stroke="#38bdf8" stroke-width="1.5"/>
      <line x1="12" y1="26" x2="12" y2="38" stroke="#38bdf8" stroke-width="1"/>
      <rect x="44" y="26" width="16" height="12" fill="#0284c7" stroke="#38bdf8" stroke-width="1.5"/>
      <line x1="52" y1="26" x2="52" y2="38" stroke="#38bdf8" stroke-width="1"/>
      <!-- Antenna dish -->
      <circle cx="32" cy="18" r="4" fill="#38bdf8"/>
      <line x1="32" y1="24" x2="32" y2="18" stroke="#38bdf8" stroke-width="1.5"/>
    `;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<!--
================================================================================
ASSET PLACEHOLDER SPECIFICATION
Name: ${asset.name}
Purpose: ${asset.purpose}
Recommended resolution: ${asset.recommendedResolution}
Aspect ratio: ${asset.aspectRatio}
Format: ${asset.format}
Background: Transparent
================================================================================
-->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <!-- Tech Bounding Box -->
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="4" fill="#030712" fill-opacity="0.8" stroke="${asset.accentColor}" stroke-width="1" stroke-dasharray="4 2"/>

  <!-- Corner Brackets -->
  <path d="M 3 8 L 3 3 L 8 3" fill="none" stroke="${asset.accentColor}" stroke-width="1.5"/>
  <path d="M ${w - 8} 3 L ${w - 3} 3 L ${w - 3} 8" fill="none" stroke="${asset.accentColor}" stroke-width="1.5"/>
  <path d="M 3 ${h - 8} L 3 ${h - 3} L 8 ${h - 3}" fill="none" stroke="${asset.accentColor}" stroke-width="1.5"/>
  <path d="M ${w - 8} ${h - 3} L ${w - 3} ${h - 3} L ${w - 3} ${h - 8}" fill="none" stroke="${asset.accentColor}" stroke-width="1.5"/>

  <!-- Sprite Graphic Silhouette -->
  ${graphicContent}

  <!-- Placeholder Badge Tag -->
  <rect x="2" y="${h - 11}" width="${w - 4}" height="9" fill="${asset.accentColor}" rx="1"/>
  <text x="${w / 2}" y="${h - 4}" fill="#000000" font-family="'Courier New', monospace" font-size="6.5" font-weight="900" text-anchor="middle" letter-spacing="0.5">
    PLACEHOLDER
  </text>
</svg>`;
}

function generateSvgPlaceholder(asset) {
  if (asset.category === 'sprites') {
    return generateSpriteSvg(asset);
  }

  const isTransparent = asset.background.toLowerCase() === 'transparent';
  const width = 640;
  const height = asset.aspectRatio === '16:9' ? 360 :
                 asset.aspectRatio === '1:1' ? 640 :
                 asset.aspectRatio.includes(':') ? Math.round(640 / (eval(asset.aspectRatio.replace(':', '/')) || 1)) : 400;

  const bgRect = isTransparent
    ? `<rect width="${width}" height="${height}" fill="#0b0f19" fill-opacity="0.9" rx="8" stroke="${asset.accentColor}" stroke-width="2" stroke-dasharray="8 6"/>`
    : `<rect width="${width}" height="${height}" fill="${asset.themeColor}" rx="4" stroke="${asset.accentColor}" stroke-width="3"/>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<!--
================================================================================
ASSET PLACEHOLDER SPECIFICATION
Name: ${asset.name}
Purpose: ${asset.purpose}
Recommended resolution: ${asset.recommendedResolution}
Aspect ratio: ${asset.aspectRatio}
Format: ${asset.format}
Background: ${asset.background}
Description: ${asset.description}
Framing: ${asset.framing || 'Standard'}
Additional Requirements: ${asset.additionalRequirements || 'None'}
================================================================================
-->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${asset.accentColor}" stroke-width="0.5" stroke-opacity="0.25"/>
    </pattern>
    <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${asset.accentColor}" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${asset.themeColor}" stop-opacity="0.8"/>
    </linearGradient>
  </defs>

  ${bgRect}
  <rect width="${width}" height="${height}" fill="url(#grid)" rx="6"/>

  <!-- Corner tech brackets -->
  <path d="M 12 28 L 12 12 L 28 12" fill="none" stroke="${asset.accentColor}" stroke-width="2"/>
  <path d="M ${width - 28} 12 L ${width - 12} 12 L ${width - 12} 28" fill="none" stroke="${asset.accentColor}" stroke-width="2"/>
  <path d="M 12 ${height - 28} L 12 ${height - 12} L 28 ${height - 12}" fill="none" stroke="${asset.accentColor}" stroke-width="2"/>
  <path d="M ${width - 28} ${height - 12} L ${width - 12} ${height - 12} L ${width - 12} ${height - 28}" fill="none" stroke="${asset.accentColor}" stroke-width="2"/>

  <!-- Target crosshair in center -->
  <circle cx="${width / 2}" cy="${height / 2}" r="36" fill="none" stroke="${asset.accentColor}" stroke-width="1.5" stroke-dasharray="6 4" stroke-opacity="0.6"/>
  <line x1="${width / 2 - 46}" y1="${height / 2}" x2="${width / 2 + 46}" y2="${height / 2}" stroke="${asset.accentColor}" stroke-width="1" stroke-opacity="0.4"/>
  <line x1="${width / 2}" y1="${height / 2 - 46}" x2="${width / 2}" y2="${height / 2 + 46}" stroke="${asset.accentColor}" stroke-width="1" stroke-opacity="0.4"/>

  <!-- Header banner -->
  <rect x="20" y="20" width="${width - 40}" height="32" fill="url(#headerGrad)" rx="3" stroke="${asset.accentColor}" stroke-width="1"/>
  <text x="32" y="41" fill="#ffffff" font-family="'Courier New', monospace" font-size="13" font-weight="bold" letter-spacing="1">
    [PLACEHOLDER] :: ${asset.name}
  </text>
  <rect x="${width - 110}" y="26" width="80" height="20" fill="${asset.accentColor}" rx="2"/>
  <text x="${width - 70}" y="40" fill="#000000" font-family="'Courier New', monospace" font-size="10" font-weight="bold" text-anchor="middle">
    ${asset.recommendedResolution}
  </text>

  <!-- Spec info card -->
  <rect x="24" y="${Math.max(65, height - 170)}" width="${width - 48}" height="150" fill="#030712" fill-opacity="0.88" rx="4" stroke="${asset.accentColor}" stroke-width="1" stroke-opacity="0.5"/>

  <text x="36" y="${Math.max(65, height - 170) + 20}" fill="${asset.accentColor}" font-family="'Courier New', monospace" font-size="11" font-weight="bold">
    ASPECT RATIO: <tspan fill="#ffffff">${asset.aspectRatio}</tspan> | FORMAT: <tspan fill="#ffffff">${asset.format}</tspan> | BG: <tspan fill="#ffffff">${asset.background}</tspan>
  </text>

  <text x="36" y="${Math.max(65, height - 170) + 38}" fill="${asset.accentColor}" font-family="'Courier New', monospace" font-size="11" font-weight="bold">
    PURPOSE:
  </text>
  <text x="96" y="${Math.max(65, height - 170) + 38}" fill="#94a3b8" font-family="'Courier New', monospace" font-size="10">
    ${asset.purpose.substring(0, 75)}
  </text>

  <text x="36" y="${Math.max(65, height - 170) + 56}" fill="${asset.accentColor}" font-family="'Courier New', monospace" font-size="11" font-weight="bold">
    DESC:
  </text>
  <text x="76" y="${Math.max(65, height - 170) + 56}" fill="#cbd5e1" font-family="'Courier New', monospace" font-size="9.5">
    ${asset.description.substring(0, 85)}
  </text>
  <text x="76" y="${Math.max(65, height - 170) + 70}" fill="#cbd5e1" font-family="'Courier New', monospace" font-size="9.5">
    ${asset.description.substring(85, 175) || ''}
  </text>

  <text x="36" y="${Math.max(65, height - 170) + 90}" fill="${asset.accentColor}" font-family="'Courier New', monospace" font-size="10" font-weight="bold">
    REQUIREMENTS:
  </text>
  <text x="36" y="${Math.max(65, height - 170) + 104}" fill="#94a3b8" font-family="'Courier New', monospace" font-size="9">
    ${(asset.framing ? 'Framing: ' + asset.framing + '. ' : '') + (asset.additionalRequirements || '')}
  </text>

  <text x="${width / 2}" y="${Math.max(65, height - 170) + 134}" fill="${asset.accentColor}" font-family="'Courier New', monospace" font-size="9" text-anchor="middle" letter-spacing="2">
    ── COSMOBYTE ASSET PIPELINE ── READY FOR PRODUCTION DROP-IN ──
  </text>
</svg>`;
}

function generateTextSpec(asset) {
  return `${asset.name}

Recommended resolution: ${asset.recommendedResolution}
Aspect ratio: ${asset.aspectRatio}
Format: ${asset.format}
Background: ${asset.background}

Purpose:
${asset.purpose}

Description:
${asset.description}

Framing:
${asset.framing || 'Standard'}

Additional Requirements:
${asset.additionalRequirements || 'None'}
`;
}

// Generate files in both public/assets and assets
const targetDirs = [
  path.join(process.cwd(), 'public', 'assets'),
  path.join(process.cwd(), 'assets')
];

for (const baseDir of targetDirs) {
  for (const asset of ASSETS_SPECS) {
    const assetFolder = path.join(baseDir, asset.category);
    fs.mkdirSync(assetFolder, { recursive: true });

    // Generate .svg placeholder
    const svgPath = path.join(assetFolder, `${asset.filename}.svg`);
    fs.writeFileSync(svgPath, generateSvgPlaceholder(asset), 'utf8');

    // Generate .txt specification companion
    const txtPath = path.join(assetFolder, `${asset.filename}.txt`);
    fs.writeFileSync(txtPath, generateTextSpec(asset), 'utf8');

    // No .png companion: real PNG assets are produced by scripts/key-assets.mjs
    // and must not be overwritten by SVG text.
  }
}

console.log(`Generated ${ASSETS_SPECS.length} placeholder assets in public/assets and assets.`);
