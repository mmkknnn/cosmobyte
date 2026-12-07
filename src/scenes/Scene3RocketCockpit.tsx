import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { SceneProps } from '../types/scene';
import { HeaderUI } from '../components/HeaderUI';
import { DialogueBox } from '../components/DialogueBox';
import {
  SCENE3_PRELAUNCH_DIALOGUE,
  SCENE3_LAUNCH_MISSED_DIALOGUE
} from '../config/dialogues';
import { ASSETS } from '../config/assets';
import { soundManager } from '../audio/soundManager';
import { Flame, Gauge, AlertCircle, PlayCircle } from 'lucide-react';
import './Scene3RocketCockpit.css';

export const Scene3RocketCockpit: React.FC<SceneProps> = ({ onNextScene }) => {
  // States: 'prelaunch_dialogue' -> 'countdown' -> 'igniting' | 'missed_dialogue'
  const [phase, setPhase] = useState<'prelaunch_dialogue' | 'countdown' | 'igniting' | 'missed_dialogue'>('prelaunch_dialogue');
  const [dialogueIndex, setDialogueIndex] = useState<number>(0);
  const [missedDialogueIndex, setMissedDialogueIndex] = useState<number>(0);
  const [countdown, setCountdown] = useState<number>(10);
  const [buttonPressed, setButtonPressed] = useState<boolean>(false);
  const countdownTimerRef = useRef<number | null>(null);

  // Handle prelaunch banter completion -> start countdown
  const handlePrelaunchComplete = () => {
    setPhase('countdown');
    setCountdown(10);
    setButtonPressed(false);
  };

  const handleLaunchMissed = useCallback(() => {
    soundManager.playAlarm();
    setPhase('missed_dialogue');
    setMissedDialogueIndex(0);
  }, []);

  // Countdown timer effect
  useEffect(() => {
    if (phase !== 'countdown') return;

    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
    }

    countdownTimerRef.current = window.setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          // Timer reached 0 without button press
          if (countdownTimerRef.current !== null) {
            window.clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          handleLaunchMissed();
          return 0;
        }

        const nextVal = prev - 1;
        soundManager.playCountdownBeep(nextVal <= 3);
        return nextVal;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
      }
    };
  }, [phase, handleLaunchMissed]);

  // Player hits Launch Button
  const handleLaunchButton = () => {
    if (phase !== 'countdown' || buttonPressed) return;

    setButtonPressed(true);
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }

    // Trigger ignition sequence!
    soundManager.playIgnition();
    setPhase('igniting');

    setTimeout(() => {
      onNextScene('scene4_arcade');
    }, 2800);
  };

  // Keyboard shortcut: Space or Enter also triggers launch during countdown
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (phase === 'countdown' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        handleLaunchButton();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [phase, buttonPressed]);

  // Retry after missed countdown
  const handleRetryLaunch = () => {
    soundManager.playClick();
    setPhase('countdown');
    setCountdown(10);
    setButtonPressed(false);
  };

  return (
    <div className={`scene-container scene3-container ${phase === 'igniting' ? 'screen-shake' : ''}`}>
      <HeaderUI />

      {/* Cockpit Background */}
      <div
        className="scene-bg"
        style={{ backgroundImage: `url(${ASSETS.backgrounds.rocket_interior.url})` }}
      >
        <div className="cockpit-ambient" />
      </div>

      {/* Cockpit HUD / Telemetry Instruments */}
      <div className="cockpit-telemetry-cluster">
        <div className="telemetry-gauge-card">
          <div className="gauge-header">
            <Gauge size={14} color="#38bdf8" />
            <span>РЕАКТОР ТЯГИ</span>
          </div>
          <div className="gauge-value">{phase === 'igniting' ? '100% [WARP]' : '85% [IDLE]'}</div>
          <div className="gauge-bar">
            <div
              className={`gauge-bar-fill ${phase === 'igniting' ? 'max' : 'normal'}`}
              style={{ width: phase === 'igniting' ? '100%' : '85%' }}
            />
          </div>
        </div>

        <div className="telemetry-gauge-card">
          <div className="gauge-header">
            <Flame size={14} color="#f97316" />
            <span>ДАВЛЕНИЕ КАМЕРЫ</span>
          </div>
          <div className="gauge-value">{phase === 'igniting' ? '420 BAR [IGNITED]' : '120 BAR [PRESSURIZED]'}</div>
          <div className="gauge-bar">
            <div
              className={`gauge-bar-fill flame ${phase === 'igniting' ? 'max' : 'normal'}`}
              style={{ width: phase === 'igniting' ? '98%' : '60%' }}
            />
          </div>
        </div>
      </div>

      {/* Phase 1: Pre-launch crew banter */}
      {phase === 'prelaunch_dialogue' && (
        <DialogueBox
          lines={SCENE3_PRELAUNCH_DIALOGUE}
          currentLineIndex={dialogueIndex}
          onAdvance={() => setDialogueIndex(prev => prev + 1)}
          onComplete={handlePrelaunchComplete}
        />
      )}

      {/* Phase 2: Countdown & Big Launch Button */}
      {phase === 'countdown' && (
        <div className="launch-control-interface">
          {/* Big Digital Countdown Clock */}
          <div className="countdown-display-box">
            <span className="countdown-label">ДО СТАРТА ДВИГАТЕЛЕЙ:</span>
            <div className={`countdown-number ${countdown <= 3 ? 'critical' : ''}`}>
              {countdown < 10 ? `0${countdown}` : countdown}
            </div>
            <span className="countdown-hint">
              {countdown <= 3 ? 'ВНИМАНИЕ! ЗАЖИГАНИЕ!' : 'НАЖМИТЕ КНОПКУ ДО ИСТЕЧЕНИЯ ВРЕМЕНИ'}
            </span>
          </div>

          {/* Interactive Big Launch Button */}
          <div className="launch-button-wrapper">
            <div className="launch-button-housing">
              <div className="safety-hazard-stripes top" />
              <button
                className={`big-launch-button ${buttonPressed ? 'pressed' : ''}`}
                style={{
                  backgroundImage: `url(${ASSETS.ui.launch_button})`,
                  backgroundSize: '100% 100%',
                  border: 'none'
                }}
                onClick={handleLaunchButton}
                aria-label="Запуск двигателей"
              />
              <span className="launch-btn-sub">ЗАПУСК ДВИГАТЕЛЕЙ · ПРОБЕЛ</span>
              <div className="safety-hazard-stripes bottom" />
            </div>
          </div>
        </div>
      )}

      {/* Phase 3: Ignition Blast FX */}
      {phase === 'igniting' && (
        <div className="ignition-blast-overlay">
          <div className="blast-flare" />
          <div className="ignition-banner">
            <Flame size={48} className="ignition-fire-icon" />
            <h1 className="ignition-text">ЗАЖИГАНИЕ СТУПЕНИ I</h1>
            <p className="ignition-sub">ТЯГА 100% :: ПОДЪЁМ!</p>
          </div>
        </div>
      )}

      {/* Phase 4: Missed dialogue and retry button */}
      {phase === 'missed_dialogue' && (
        <>
          <div className="launch-missed-alert">
            <AlertCircle size={28} color="#ef4444" />
            <div className="missed-text-block">
              <span className="missed-title">ВРЕМЯ СТАРТОВОГО ОКНА ИСТЕКЛО</span>
              <span className="missed-sub">Стартовая автоматика перешла в режим безопасности</span>
            </div>
            <button className="retry-launch-btn" onClick={handleRetryLaunch}>
              <PlayCircle size={18} />
              <span>ПОВТОРИТЬ ЗАПУСК</span>
            </button>
          </div>

          <DialogueBox
            lines={SCENE3_LAUNCH_MISSED_DIALOGUE}
            currentLineIndex={missedDialogueIndex}
            onAdvance={() => setMissedDialogueIndex(prev => prev + 1)}
            onComplete={handleRetryLaunch}
          />
        </>
      )}
    </div>
  );
};
