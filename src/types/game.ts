import type { SceneId } from './scene';

export interface GameSettings {
  soundEnabled: boolean;
  volume: number;
  textSpeed: number; // ms per char
}

export interface SessionData {
  lastActiveScene: SceneId;
  launchAttempts: number;
  minigameAttempts: number;
  minigameScore: number;
  highestStageReached: number;
  completionTimeSeconds?: number;
  unlockedScenes: SceneId[];
}

export interface GameContextType {
  currentScene: SceneId;
  previousScene: SceneId | null;
  setScene: (scene: SceneId) => void;
  sessionData: SessionData;
  updateSessionData: (updates: Partial<SessionData>) => void;
  resetProgress: () => void;
  settings: GameSettings;
  updateSettings: (updates: Partial<GameSettings>) => void;
  toggleSound: () => void;
}
