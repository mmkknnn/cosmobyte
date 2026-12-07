// Configuration for Arcade Minigame Obstacles
// To add a new falling object (e.g. an anvil, piano, alien artefact, toaster):
// 1. Put the image (PNG with transparent background) in public/assets/sprites/<name>.png
// 2. Add an entry to FALLING_OBSTACLES below.
// That is ALL! The minigame will automatically preload and spawn it.

import { assetUrl } from './assets';

export interface FallingObstacleConfig {
  id: string;
  name: string;
  imageUrl: string;
  width: number;
  height: number;
  hitboxRadius: number;
  spawnWeight: number; // Higher number = more frequent
  speedMultiplier?: number;
  rotationSpeed?: number; // radians per second
  minStage?: number; // 1 or 2 (defaults to 1)
  maxStage?: number; // defaults to 2
}

export const FALLING_OBSTACLES: FallingObstacleConfig[] = [
  {
    id: 'falling_debris',
    name: 'Космический обломок / Метеорит',
    imageUrl: assetUrl('/assets/sprites/falling_object.png'),
    width: 48,
    height: 48,
    hitboxRadius: 20,
    spawnWeight: 6,
    speedMultiplier: 1.0,
    rotationSpeed: 1.2,
    minStage: 1
  },
  {
    id: 'falling_piano',
    name: 'Космический рояль',
    imageUrl: assetUrl('/assets/sprites/piano.png'),
    width: 58,
    height: 58,
    hitboxRadius: 24,
    spawnWeight: 4,
    speedMultiplier: 0.95,
    rotationSpeed: 0.8,
    minStage: 1
  },
  {
    id: 'falling_gift',
    name: 'Новогодний подарок от капитана Хори',
    imageUrl: assetUrl('/assets/sprites/gift.png'),
    width: 50,
    height: 50,
    hitboxRadius: 20,
    spawnWeight: 4,
    speedMultiplier: 1.05,
    rotationSpeed: 1.4,
    minStage: 1
  },
  {
    id: 'falling_satellite',
    name: 'Орбитальный спутник',
    imageUrl: assetUrl('/assets/sprites/satellite.png'),
    width: 54,
    height: 54,
    hitboxRadius: 22,
    spawnWeight: 3,
    speedMultiplier: 1.1,
    rotationSpeed: 1.8,
    minStage: 2
  }
];

export function getRandomFallingObstacle(currentStage: number): FallingObstacleConfig {
  const eligible = FALLING_OBSTACLES.filter(obs => {
    const min = obs.minStage ?? 1;
    const max = obs.maxStage ?? 2;
    return currentStage >= min && currentStage <= max;
  });

  if (eligible.length === 0) {
    return FALLING_OBSTACLES[0];
  }

  const totalWeight = eligible.reduce((acc, curr) => acc + curr.spawnWeight, 0);
  let randomVal = Math.random() * totalWeight;

  for (const obs of eligible) {
    if (randomVal < obs.spawnWeight) {
      return obs;
    }
    randomVal -= obs.spawnWeight;
  }

  return eligible[0];
}
