import React, { useState } from 'react';
import type { SceneProps } from '../types/scene';
import { useGame } from '../context/GameContext';
import { soundManager } from '../audio/soundManager';
import { Volume2, VolumeX } from 'lucide-react';
import './MainMenuScene.css';

export const MainMenuScene: React.FC<SceneProps> = ({ onNextScene }) => {
  const { sessionData, resetProgress, settings, toggleSound } = useGame();
  const [showAbout, setShowAbout] = useState(false);

  const hasSaveData =
    sessionData.unlockedScenes.length > 2 ||
    (sessionData.lastActiveScene !== 'menu' && sessionData.lastActiveScene !== 'scene1_radio');

  const handleNewGame = () => {
    soundManager.playClick();
    resetProgress();
    onNextScene('scene1_radio');
  };

  const handleContinue = () => {
    soundManager.playClick();
    onNextScene(sessionData.lastActiveScene || 'scene1_radio');
  };

  const handleToggleSound = () => {
    toggleSound();
    soundManager.playClick();
  };

  return (
    <div className="main-menu-container">
      <div className="menu-content">
        <h1 className="menu-title">
          <span className="title-cosmo">АПОЛЛОН</span>
          <span className="title-byte">-11</span>
        </h1>
        <p className="menu-subtitle">Секретный рецепт космического чуда</p>

        <nav className="menu-buttons">
          <button className="menu-btn primary" onClick={handleNewGame}>
            Старт экспедиции
          </button>

          {hasSaveData && (
            <button className="menu-btn" onClick={handleContinue}>
              Продолжить
            </button>
          )}

          <button
            className="menu-btn"
            onClick={() => {
              soundManager.playClick();
              setShowAbout(true);
            }}
          >
            О миссии
          </button>
        </nav>

        <button className="menu-sound" onClick={handleToggleSound} aria-label="Звук">
          {settings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </div>

      {showAbout && (
        <div className="about-modal-backdrop" onClick={() => setShowAbout(false)}>
          <div className="about-modal-card" onClick={e => e.stopPropagation()}>
            <h2 className="about-title">О миссии</h2>
            <p className="about-text">
              Капитан Хоря ищет осколки Главной Звезды и секретный рецепт космического чуда.
              Поздравьте галактику АкваБайтус: соберите экипаж, полетите к звёздам и разгадайте рецепт.
            </p>
            <p className="about-text about-controls">
              Стрелки или WASD — управление. Пробел — огонь и запуск. На телефоне — экранные кнопки.
            </p>
            <button
              className="about-close-btn"
              onClick={() => {
                soundManager.playClick();
                setShowAbout(false);
              }}
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
