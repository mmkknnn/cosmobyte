// Centralized Asset Registry for Аполлон-11
// All graphics are loaded through this system.
// In the future, replacing asset paths here or placing new files in public/assets/
// will update the game seamlessly without modifying scene logic.

export interface AssetMeta {
  id: string;
  name: string;
  url: string;
  category: 'backgrounds' | 'characters' | 'sprites' | 'effects' | 'ui';
  purpose: string;
  recommendedResolution: string;
  aspectRatio: string;
  format: string;
  background: 'Opaque' | 'Transparent';
  description: string;
  framing?: string;
}

// Asset paths are written as /assets/... and resolved against Vite's BASE_URL,
// so the same config works locally ("/") and on GitHub Pages ("/<repo>/").
const BASE_URL = import.meta.env.BASE_URL;

export function assetUrl(path: string): string {
  if (!path.startsWith('/assets/')) return path;
  return `${BASE_URL}${path.slice(1)}`;
}

function withBase<T>(value: T): T {
  if (typeof value === 'string') return assetUrl(value) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withBase(item)])
    ) as T;
  }
  return value;
}

const RAW_ASSETS = {
  backgrounds: {
    radio_room: {
      id: 'radio_room',
      name: 'RADIO_ROOM_BACKGROUND',
      url: '/assets/backgrounds/radio_room.png',
      category: 'backgrounds' as const,
      purpose: 'Background for Scene 1 (The Mysterious Message)',
      recommendedResolution: '1920×1080',
      aspectRatio: '16:9',
      format: 'PNG',
      background: 'Opaque' as const,
      description: 'Pixel art interior of a futuristic space radio station.'
    },
    company_hall: {
      id: 'company_hall',
      name: 'COMPANY_HALL_BACKGROUND',
      url: '/assets/backgrounds/company_hall.png',
      category: 'backgrounds' as const,
      purpose: 'Background for Scene 2 (Expedition Assembly)',
      recommendedResolution: '1920×1080',
      aspectRatio: '16:9',
      format: 'PNG',
      background: 'Opaque' as const,
      description: 'Briefing auditorium of Аполлон-11 corporation with holographic star charts.'
    },
    rocket_interior: {
      id: 'rocket_interior',
      name: 'ROCKET_INTERIOR_BACKGROUND',
      url: '/assets/backgrounds/rocket_interior.png',
      category: 'backgrounds' as const,
      purpose: 'Background for Scene 3 (Launch Countdown)',
      recommendedResolution: '1920×1080',
      aspectRatio: '16:9',
      format: 'PNG',
      background: 'Opaque' as const,
      description: 'Intricate command cockpit of Аполлон-11 spacecraft.'
    },
    space: {
      id: 'space',
      name: 'SPACE_BACKGROUND',
      url: '/assets/backgrounds/space.png',
      category: 'backgrounds' as const,
      purpose: 'Background for Scene 4 finale and Victory screen',
      recommendedResolution: '1920×1080',
      aspectRatio: '16:9',
      format: 'PNG',
      background: 'Opaque' as const,
      description: 'Infinite cosmic void with distant stars and Earth curvature.'
    }
  },

  characters: {
    operator: {
      neutral: '/assets/characters/operator/neutral.png',
      shock: '/assets/characters/operator/shock.png',
      panic: '/assets/characters/operator/panic.png'
    },
    boss: {
      serious: '/assets/characters/boss/serious.png',
      inspiring: '/assets/characters/boss/inspiring.png',
      proud: '/assets/characters/boss/proud.png'
    },
    crew_01: {
      determined: '/assets/characters/crew_01/determined.png',
      focused: '/assets/characters/crew_01/focused.png'
    },
    crew_02: {
      thoughtful: '/assets/characters/crew_02/thoughtful.png',
      smug: '/assets/characters/crew_02/smug.png'
    },
    crew_03: {
      cheerful: '/assets/characters/crew_03/cheerful.png',
      focused: '/assets/characters/crew_03/focused.png'
    },
    crew_04: {
      stern: '/assets/characters/crew_04/stern.png',
      protective: '/assets/characters/crew_04/protective.png'
    },
    crew_05: {
      curious: '/assets/characters/crew_05/curious.png',
      excited: '/assets/characters/crew_05/excited.png'
    }
  },

  sprites: {
    rocket: '/assets/sprites/rocket.png',
    rocket_stage2: '/assets/sprites/rocket_stage2.png',
    rocket_stage3: '/assets/sprites/rocket_stage3.png',
    bird: '/assets/sprites/bird.png',
    falling_object: '/assets/sprites/falling_object.png',
    piano: '/assets/sprites/piano.png',
    satellite: '/assets/sprites/satellite.png',
    gift: '/assets/sprites/gift.png',
    space_ranger_ship: '/assets/sprites/space_ranger_ship.png',
    enemy_ship: '/assets/sprites/enemy_ship.png',
    star_shard: '/assets/sprites/star_shard.png',
    laser_bolt: '/assets/sprites/laser_bolt.png'
  },

  effects: {
    explosion: '/assets/effects/explosion.png',
    engine_fire: '/assets/effects/engine_fire.png',
    stage_separation: '/assets/effects/stage_separation.png'
  },

  ui: {
    launch_button: '/assets/ui/buttons/launch_button.png',
    touch_arrow_left: '/assets/ui/buttons/touch_arrow_left.png',
    touch_arrow_right: '/assets/ui/buttons/touch_arrow_right.png',
    dialog_panel: '/assets/ui/panels/dialog_panel.png',
    dossier_card: '/assets/ui/panels/dossier_card.png',
    heart: '/assets/ui/icons/heart.png',
    stage_indicator: '/assets/ui/icons/stage_indicator.png'
  }
};

export const ASSETS = withBase(RAW_ASSETS);

export function getCharacterPortrait(charId: string, emotion?: string): string {
  const charPortraits = ASSETS.characters[charId as keyof typeof ASSETS.characters];
  if (!charPortraits) return '';

  if (emotion && (charPortraits as Record<string, string>)[emotion]) {
    return (charPortraits as Record<string, string>)[emotion];
  }

  // Fallback to first available emotion
  const firstKey = Object.keys(charPortraits)[0];
  return (charPortraits as Record<string, string>)[firstKey] || '';
}

export function getBackgroundUrl(bgKey: keyof typeof ASSETS.backgrounds): string {
  return ASSETS.backgrounds[bgKey]?.url || '';
}
