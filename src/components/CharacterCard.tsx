import React from 'react';
import type { Character } from '../types/character';
import { ASSETS, getCharacterPortrait } from '../config/assets';
import { soundManager } from '../audio/soundManager';
import { ChevronRight } from 'lucide-react';
import './CharacterCard.css';

interface CharacterCardProps {
  character: Character;
  currentIndex: number;
  totalCount: number;
  onNext: () => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  currentIndex,
  totalCount,
  onNext
}) => {
  const portraitUrl = getCharacterPortrait(character.id, character.defaultEmotion);

  const handleNextClick = () => {
    soundManager.playClick();
    onNext();
  };

  return (
    <div className="dossier-overlay">
      <div className="dossier-modal">
        {/* Top Header */}
        <div className="dossier-top-bar" style={{ borderColor: character.accentColor }}>
          <div className="dossier-title-group">
            <span className="dossier-tag">ДОСЬЕ ЧЛЕНА ЭКИПАЖА</span>
            <span className="dossier-counter">
              [{currentIndex + 1} / {totalCount}]
            </span>
          </div>
          <span className="dossier-status-badge">СТАТУС: ПОДТВЕРЖДЁН</span>
        </div>

        {/* Content Body */}
        <div className="dossier-content">
          {/* Left Column: Portrait & Quote */}
          <div
            className="dossier-left-col"
            style={{ backgroundImage: `url(${ASSETS.ui.dossier_card})`, backgroundSize: '100% 100%' }}
          >
            <div
              className="dossier-portrait-frame"
              style={{ borderColor: character.accentColor }}
            >
              <img
                src={portraitUrl}
                alt={character.name}
                className="dossier-portrait-img"
              />
              <div
                className="dossier-corner-accent top-left"
                style={{ borderColor: character.accentColor }}
              />
              <div
                className="dossier-corner-accent bottom-right"
                style={{ borderColor: character.accentColor }}
              />
            </div>

            <div className="dossier-quote-box">
              <span className="quote-mark">“</span>
              <p className="dossier-quote-text">{character.quote}</p>
            </div>
          </div>

          {/* Right Column: Identity & Next */}
          <div className="dossier-right-col">
            <div className="dossier-identity">
              <h2 className="dossier-char-name" style={{ color: character.accentColor }}>
                {character.name}
              </h2>
              <div className="dossier-char-role">
                <span className="role-title">{character.title}</span>
                <span className="role-separator">|</span>
                <span className="role-desc">{character.role}</span>
              </div>
            </div>

            {/* Next / Proceed button */}
            <div className="dossier-actions">
              <button
                className="dossier-btn-next"
                onClick={handleNextClick}
                style={{ backgroundColor: character.accentColor }}
              >
                <span>
                  {currentIndex + 1 < totalCount
                    ? 'СЛЕДУЮЩИЙ УЧАСТНИК'
                    : 'ЗАВЕРШИТЬ СБОР ЭКИПАЖА'}
                </span>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
