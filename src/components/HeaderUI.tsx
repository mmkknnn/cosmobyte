import React from 'react';
import { Volume2, VolumeX, Home } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { soundManager } from '../audio/soundManager';
import './HeaderUI.css';

interface HeaderUIProps {
  showHomeButton?: boolean;
}

export const HeaderUI: React.FC<HeaderUIProps> = ({
  showHomeButton = true
}) => {
  const { currentScene, setScene, settings, toggleSound } = useGame();

  const handleSoundToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSound();
    soundManager.playClick();
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundManager.playClick();
    setScene('menu');
  };

  return (
    <header className="cosmo-header">
      <div className="header-left">
        <div className="brand-badge">
          <span className="brand-dot" />
          <span className="brand-title">АПОЛЛОН-11</span>
        </div>
      </div>

      <div className="header-right">
        <button
          className="header-btn sound-toggle-btn"
          onClick={handleSoundToggle}
          title={settings.soundEnabled ? 'Выключить звук' : 'Включить звук'}
          aria-label="Переключить звук"
        >
          {settings.soundEnabled ? (
            <Volume2 size={18} className="icon-sound on" />
          ) : (
            <VolumeX size={18} className="icon-sound off" />
          )}
          <span className="btn-label">{settings.soundEnabled ? 'FX: ON' : 'FX: MUTE'}</span>
        </button>

        {showHomeButton && currentScene !== 'menu' && (
          <button
            className="header-btn home-btn"
            onClick={handleMenuClick}
            title="Главное меню"
            aria-label="В главное меню"
          >
            <Home size={18} />
            <span className="btn-label">МЕНЮ</span>
          </button>
        )}
      </div>
    </header>
  );
};
