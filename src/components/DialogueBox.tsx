import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { DialogueLine } from '../types/dialogue';
import { CHARACTERS } from '../config/characters';
import { ASSETS, getCharacterPortrait } from '../config/assets';
import { soundManager } from '../audio/soundManager';
import './DialogueBox.css';

interface DialogueBoxProps {
  lines: DialogueLine[];
  currentLineIndex: number;
  onAdvance: () => void;
  onComplete?: () => void;
  textSpeed?: number;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  lines,
  currentLineIndex,
  onAdvance,
  onComplete,
  textSpeed = 22
}) => {
  const [displayedText, setDisplayedText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(true);
  const typingTimerRef = useRef<number | null>(null);

  const currentLine = lines[currentLineIndex];

  // Get speaker details
  const speaker = currentLine ? CHARACTERS[currentLine.speakerId] : null;
  const speakerName = currentLine?.speakerName || speaker?.name || 'Система';
  const speakerRole = speaker?.title || '';
  const emotion = currentLine?.emotion || speaker?.defaultEmotion || 'neutral';
  const portraitUrl = speaker ? getCharacterPortrait(speaker.id, emotion) : '';
  const position = currentLine?.position || 'left';

  // Play dialogue specific sound effect when line starts
  useEffect(() => {
    if (!currentLine) return;

    if (currentLine.soundEffect === 'radioStatic') {
      soundManager.playRadioStatic(350);
    } else if (currentLine.soundEffect === 'radioSignal') {
      soundManager.playRadioSignal();
    }
  }, [currentLine]);

  // Typewriter effect
  useEffect(() => {
    if (!currentLine) return;

    setDisplayedText('');
    setIsTyping(true);

    let charIndex = 0;
    const fullText = currentLine.text;

    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
    }

    const interval = window.setInterval(() => {
      charIndex++;
      setDisplayedText(fullText.substring(0, charIndex));

      // Play blip occasionally (every 2-3 characters) to avoid audio clutter
      if (charIndex % 2 === 0 && fullText[charIndex - 1] !== ' ') {
        const pitch = currentLine.voicePitch || 0;
        soundManager.playTypewriterBlip(pitch);
      }

      if (charIndex >= fullText.length) {
        setIsTyping(false);
        if (typingTimerRef.current !== null) {
          window.clearInterval(typingTimerRef.current);
          typingTimerRef.current = null;
        }
      }
    }, textSpeed);

    typingTimerRef.current = interval;

    return () => {
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
      }
    };
  }, [currentLine, textSpeed]);

  const handleNext = useCallback(() => {
    if (!currentLine) return;

    if (isTyping) {
      // Instant skip typing
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      setDisplayedText(currentLine.text);
      setIsTyping(false);
      soundManager.playClick();
    } else {
      // Advance to next line or complete
      soundManager.playClick();
      if (currentLineIndex < lines.length - 1) {
        onAdvance();
      } else {
        onComplete?.();
      }
    }
  }, [isTyping, currentLine, currentLineIndex, lines.length, onAdvance, onComplete]);

  // Keyboard navigation: Space, Enter, ArrowRight
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext]);

  if (!currentLine) return null;

  const isNarratorOrSystem = currentLine.speakerId === 'narrator' || currentLine.speakerId === 'system';

  return (
    <div
      className={`dialogue-container ${position}`}
      onClick={handleNext}
      role="button"
      tabIndex={0}
      aria-label="Нажмите для продолжения диалога"
    >
      {/* Left portrait slot */}
      {!isNarratorOrSystem && portraitUrl && position === 'left' && (
        <div className="dialogue-portrait-box left">
          <div
            className="portrait-glow"
            style={{ borderColor: speaker?.accentColor || '#38bdf8' }}
          />
          <img
            src={portraitUrl}
            alt={speakerName}
            className="dialogue-portrait-img"
          />
          {emotion && (
            <span
              className="portrait-emotion-tag"
              style={{ background: speaker?.accentColor || '#38bdf8' }}
            >
              {emotion.toUpperCase()}
            </span>
          )}
        </div>
      )}

      {/* Main Dialogue Panel */}
      <div
        className={`dialogue-panel ${isNarratorOrSystem ? 'full-width' : ''}`}
        style={{ backgroundImage: `url(${ASSETS.ui.dialog_panel})`, backgroundSize: '100% 100%' }}
      >
        {/* Name Banner */}
        <div
          className="dialogue-speaker-banner"
          style={{
            borderColor: speaker?.accentColor || '#38bdf8',
            backgroundColor: 'rgba(15, 23, 42, 0.95)'
          }}
        >
          <span
            className="speaker-name"
            style={{ color: speaker?.accentColor || '#38bdf8' }}
          >
            {speakerName}
          </span>
          {speakerRole && <span className="speaker-role">:: {speakerRole}</span>}
        </div>

        {/* Text body */}
        <div className="dialogue-text-body">
          <p className="dialogue-text">{displayedText}</p>
          {isTyping && <span className="typewriter-cursor">█</span>}
        </div>

        {/* Continue indicator / hint */}
        <div className="dialogue-footer">
          <span className="advance-hint">Нажмите [ПРОБЕЛ] или кликните мышью</span>
          <div className={`advance-arrow ${isTyping ? 'hidden' : 'blinking'}`}>
            ▼
          </div>
        </div>
      </div>

      {/* Right portrait slot */}
      {!isNarratorOrSystem && portraitUrl && position === 'right' && (
        <div className="dialogue-portrait-box right">
          <div
            className="portrait-glow"
            style={{ borderColor: speaker?.accentColor || '#38bdf8' }}
          />
          <img
            src={portraitUrl}
            alt={speakerName}
            className="dialogue-portrait-img"
          />
          {emotion && (
            <span
              className="portrait-emotion-tag"
              style={{ background: speaker?.accentColor || '#38bdf8' }}
            >
              {emotion.toUpperCase()}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
