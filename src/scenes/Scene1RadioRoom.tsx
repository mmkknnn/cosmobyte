import React, { useState, useEffect } from 'react';
import type { SceneProps } from '../types/scene';
import { HeaderUI } from '../components/HeaderUI';
import { DialogueBox } from '../components/DialogueBox';
import { SCENE1_DIALOGUE } from '../config/dialogues';
import { ASSETS } from '../config/assets';
import { soundManager } from '../audio/soundManager';
import { Activity, Radio, AlertTriangle } from 'lucide-react';
import './Scene1RadioRoom.css';

export const Scene1RadioRoom: React.FC<SceneProps> = ({ onNextScene }) => {
  const [dialogueIndex, setDialogueIndex] = useState<number>(0);
  const [operatorState, setOperatorState] = useState<'seated' | 'listening' | 'panic' | 'leaving'>('seated');
  const [showTitleSplash, setShowTitleSplash] = useState<boolean>(false);
  const [radioSignalActive, setRadioSignalActive] = useState<boolean>(false);

  // Sync visual animation states with dialogue progression
  useEffect(() => {
    if (dialogueIndex >= 2 && dialogueIndex <= 5) {
      setOperatorState('listening');
      setRadioSignalActive(true);
    } else if (dialogueIndex === 6) {
      setOperatorState('panic');
      setRadioSignalActive(false);
    } else if (dialogueIndex >= 7) {
      setOperatorState('leaving');
    }
  }, [dialogueIndex]);

  const handleDialogueComplete = () => {
    // Operator dashes away, trigger title splash
    setOperatorState('leaving');
    soundManager.playAlarm();

    setTimeout(() => {
      setShowTitleSplash(true);
      soundManager.playVictory();

      // After splash banner, proceed to Scene 2
      setTimeout(() => {
        onNextScene('scene2_briefing');
      }, 3200);
    }, 600);
  };

  return (
    <div className="scene-container scene1-container">
      <HeaderUI />

      {/* Room Background */}
      <div
        className="scene-bg"
        style={{ backgroundImage: `url(${ASSETS.backgrounds.radio_room.url})` }}
      >
        <div className="radio-room-ambient" />
      </div>

      {/* Interactive Visual Overlay: Oscilloscope & Monitor Bank */}
      <div className="monitor-bank-overlay">
        <div className={`crt-terminal ${radioSignalActive ? 'signal-detected' : ''}`}>
          <div className="terminal-header">
            <Radio size={14} className="terminal-icon" />
            <span>RELAY-047 TELEMETRY [1420.405 MHz]</span>
            {radioSignalActive && (
              <span className="signal-badge">
                <AlertTriangle size={12} /> АНОМАЛИЯ
              </span>
            )}
          </div>
          <div className="oscilloscope-screen">
            <div className={`waveform-line ${radioSignalActive ? 'active' : 'idle'}`} />
            <div className="frequency-readout">
              <span>FREQ: 1.4204 GHz</span>
              <span>SNR: {radioSignalActive ? '+28.4 dB [CRITICAL]' : '+1.2 dB [IDLE]'}</span>
              <span>BEARING: RA 00h 42m / DEC +41°16′</span>
            </div>
          </div>
        </div>

        {/* Ambient Station Lights */}
        <div className="status-rack">
          <div className="rack-unit">
            <Activity size={12} color="#38bdf8" />
            <span className="rack-label">DEEP SPACE ANTENNA: LOCKED</span>
          </div>
          <div className="rack-leds">
            <span className={`led green ${radioSignalActive ? 'blink' : ''}`} />
            <span className={`led cyan ${radioSignalActive ? 'blink' : ''}`} />
            <span className={`led orange ${dialogueIndex >= 5 ? 'blink-fast' : ''}`} />
            <span className={`led red ${dialogueIndex >= 6 ? 'blink-urgent' : ''}`} />
          </div>
        </div>
      </div>

      {/* Operator silhouette / sprite visual in center */}
      <div className={`operator-actor-zone ${operatorState}`}>
        <div className="operator-desk">
          <div className="terminal-glow" />
          <div className="operator-figure">
            <div className="operator-headphone-led" />
          </div>
        </div>
      </div>

      {/* JRPG Dialogue Box */}
      {!showTitleSplash && (
        <DialogueBox
          lines={SCENE1_DIALOGUE}
          currentLineIndex={dialogueIndex}
          onAdvance={() => setDialogueIndex(prev => prev + 1)}
          onComplete={handleDialogueComplete}
        />
      )}

      {/* Cinematic Title Card Splash */}
      {showTitleSplash && (
        <div className="title-splash-overlay">
          <div className="splash-card">
            <div className="splash-subtitle">ПРОЕКТ ИССЛЕДОВАНИЯ КОСМОСА</div>
            <h1 className="splash-title">АПОЛЛОН-11</h1>
            <div className="splash-divider" />
            <div className="splash-caption">ГЛАВА 1: В ПОИСКАХ СЕКРЕТНОГО РЕЦЕПТА</div>
          </div>
        </div>
      )}
    </div>
  );
};
