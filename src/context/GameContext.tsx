import React, { createContext, useContext, useState, useEffect } from 'react';
import type { SceneId } from '../types/scene';
import type { GameSettings, SessionData, GameContextType } from '../types/game';
import { soundManager } from '../audio/soundManager';

const SESSION_STORAGE_KEY = 'cosmobyte_session_v1';
const SETTINGS_STORAGE_KEY = 'cosmobyte_settings_v1';

const defaultSession: SessionData = {
  lastActiveScene: 'menu',
  launchAttempts: 0,
  minigameAttempts: 0,
  minigameScore: 0,
  highestStageReached: 1,
  unlockedScenes: ['menu', 'scene1_radio']
};

const defaultSettings: GameSettings = {
  soundEnabled: true,
  volume: 0.6,
  textSpeed: 24
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScene, setCurrentScene] = useState<SceneId>('menu');
  const [previousScene, setPreviousScene] = useState<SceneId | null>(null);

  const [sessionData, setSessionData] = useState<SessionData>(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (stored) {
        return { ...defaultSession, ...JSON.parse(stored) };
      }
    } catch {
      // Storage error
    }
    return defaultSession;
  });

  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        return { ...defaultSettings, ...JSON.parse(stored) };
      }
    } catch {}
    return defaultSettings;
  });

  // Sync settings with SoundManager
  useEffect(() => {
    soundManager.setMuted(!settings.soundEnabled);
    soundManager.setVolume(settings.volume);
  }, [settings.soundEnabled, settings.volume]);

  // Persist sessionData
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));
    } catch {}
  }, [sessionData]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  const setScene = (newScene: SceneId) => {
    setPreviousScene(currentScene);
    setCurrentScene(newScene);

    setSessionData(prev => {
      const unlocked = prev.unlockedScenes.includes(newScene)
        ? prev.unlockedScenes
        : [...prev.unlockedScenes, newScene];
      return {
        ...prev,
        lastActiveScene: newScene,
        unlockedScenes: unlocked
      };
    });
  };

  // Expose QA scene switcher & console cheat on window
  useEffect(() => {
    (window as unknown as { __COSMOBYTE_SET_SCENE__?: (s: SceneId) => void }).__COSMOBYTE_SET_SCENE__ = setScene;

    const SCENE_MAP: Record<string, SceneId> = {
      '0': 'menu',
      'menu': 'menu',
      'main': 'menu',
      '1': 'scene1_radio',
      'radio': 'scene1_radio',
      'scene1': 'scene1_radio',
      '2': 'scene2_briefing',
      'briefing': 'scene2_briefing',
      'scene2': 'scene2_briefing',
      'hall': 'scene2_briefing',
      '3': 'scene3_launch',
      'launch': 'scene3_launch',
      'scene3': 'scene3_launch',
      'cockpit': 'scene3_launch',
      '4': 'scene4_arcade',
      'arcade': 'scene4_arcade',
      'flight': 'scene4_arcade',
      'scene4': 'scene4_arcade',
      'rocket': 'scene4_arcade',
      '5': 'scene5_space_rangers',
      'rangers': 'scene5_space_rangers',
      'space': 'scene5_space_rangers',
      'shards': 'scene5_space_rangers',
      'scene5': 'scene5_space_rangers',
      '6': 'scene6_recipe_reveal',
      'recipe': 'scene6_recipe_reveal',
      'reveal': 'scene6_recipe_reveal',
      'scene6': 'scene6_recipe_reveal',
      '7': 'victory',
      'victory': 'victory',
      'win': 'victory',
      'final': 'victory'
    };

    const cheatGoto = (target: string | number) => {
      const key = String(target).toLowerCase().trim();
      const resolved = SCENE_MAP[key];
      if (resolved) {
        console.log(`%c🚀 [Аполлон-11 Cheat] Переход на сцену: ${resolved}`, 'color: #38bdf8; font-weight: bold; font-size: 13px;');
        setScene(resolved);
      } else {
        console.warn(`[Аполлон-11 Cheat] Неизвестная сцена: "${target}". Используйте cosmo.scenes() для списка.`);
      }
    };

    const cheatList = () => {
      console.log(`%c✨ Доступные сцены для прыжка (cosmo.goto(id)):`, 'color: #facc15; font-weight: bold; font-size: 13px;');
      console.table([
        { id: 0, alias: 'menu', description: 'Главное меню' },
        { id: 1, alias: 'radio', description: 'Сцена 1: Радиостанция и таинственный сигнал' },
        { id: 2, alias: 'briefing', description: 'Сцена 2: Брифинг босса и досье экипажа' },
        { id: 3, alias: 'launch', description: 'Сцена 3: Предстартовый отсчёт и запуск' },
        { id: 4, alias: 'arcade', description: 'Сцена 4: Аркадный взлёт ракеты (2 ступени)' },
        { id: 5, alias: 'rangers', description: 'Сцена 5: Космические рейнджеры (Осколки и бой)' },
        { id: 6, alias: 'recipe', description: 'Сцена 6: Капитан расшифровывает секретный рецепт' },
        { id: 7, alias: 'victory', description: 'Финал: Новогоднее поздравление и салют' }
      ]);
    };

    const cosmoCheat = {
      goto: cheatGoto,
      scenes: cheatList,
      help: () => {
        console.log('Используйте:\n  cosmo.goto(номер_или_название)\n  Например: cosmo.goto("rangers") или cosmo.goto(5)\n  cosmo.scenes() — список всех сцен');
      }
    };

    (window as unknown as { cosmo: typeof cosmoCheat; gotoScene: typeof cheatGoto }).cosmo = cosmoCheat;
    (window as unknown as { cosmo: typeof cosmoCheat; gotoScene: typeof cheatGoto }).gotoScene = cheatGoto;

    console.log(
      '%c🎮 Аполлон-11 Cheat Console%c\nЧтобы быстро перепрыгнуть на любую сцену, введите в консоли:\n%ccosmo.goto("rangers")%c или %ccosmo.scenes()%c для списка всех сцен.',
      'background: #0284c7; color: #fff; padding: 3px 8px; border-radius: 4px; font-weight: bold;',
      'color: #cbd5e1;',
      'color: #38bdf8; font-weight: bold;',
      'color: #cbd5e1;',
      'color: #facc15; font-weight: bold;',
      'color: #cbd5e1;'
    );
  }, []);

  const updateSessionData = (updates: Partial<SessionData>) => {
    setSessionData(prev => ({ ...prev, ...updates }));
  };

  const resetProgress = () => {
    setSessionData({
      ...defaultSession,
      unlockedScenes: ['menu', 'scene1_radio']
    });
    setScene('menu');
  };

  const updateSettings = (updates: Partial<GameSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const toggleSound = () => {
    updateSettings({ soundEnabled: !settings.soundEnabled });
  };

  return (
    <GameContext.Provider
      value={{
        currentScene,
        previousScene,
        setScene,
        sessionData,
        updateSessionData,
        resetProgress,
        settings,
        updateSettings,
        toggleSound
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = (): GameContextType => {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
};
