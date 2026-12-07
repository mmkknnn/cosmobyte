import React, { useState } from 'react';
import type { SceneProps } from '../types/scene';
import { HeaderUI } from '../components/HeaderUI';
import { DialogueBox } from '../components/DialogueBox';
import { CharacterCard } from '../components/CharacterCard';
import { SCENE2_INTRO_DIALOGUE, SCENE2_OUTRO_DIALOGUE } from '../config/dialogues';
import { CREW_MEMBERS_LIST } from '../config/characters';
import { ASSETS } from '../config/assets';
import { soundManager } from '../audio/soundManager';
import { Users, Award, ShieldAlert } from 'lucide-react';
import './Scene2ExpeditionHall.css';

export const Scene2ExpeditionHall: React.FC<SceneProps> = ({ onNextScene }) => {
  // Stages: 'intro_dialogue' -> 'crew_dossiers' -> 'outro_dialogue'
  const [phase, setPhase] = useState<'intro_dialogue' | 'crew_dossiers' | 'outro_dialogue'>('intro_dialogue');
  const [dialogueIndex, setDialogueIndex] = useState<number>(0);
  const [crewIndex, setCrewIndex] = useState<number>(0);

  // Transition from speech to dossier sequence
  const handleIntroComplete = () => {
    soundManager.playStageSeparation();
    setPhase('crew_dossiers');
    setCrewIndex(0);
  };

  // Next crew member card
  const handleNextCrewMember = () => {
    if (crewIndex < CREW_MEMBERS_LIST.length - 1) {
      setCrewIndex(prev => prev + 1);
    } else {
      // All 5 presented, transition to Boss outro speech
      soundManager.playVictory();
      setPhase('outro_dialogue');
      setDialogueIndex(0);
    }
  };

  // Transition to Scene 3 (Rocket Launch)
  const handleOutroComplete = () => {
    onNextScene('scene3_launch');
  };

  return (
    <div className="scene-container scene2-container">
      <HeaderUI />

      {/* Corporate Briefing Hall Background */}
      <div
        className="scene-bg"
        style={{ backgroundImage: `url(${ASSETS.backgrounds.company_hall.url})` }}
      >
        <div className="company-hall-ambient" />
      </div>

      {/* Holographic Projection Vista */}
      <div className="holo-briefing-podium">
        <div className="holo-globe">
          <div className="holo-rings" />
          <div className="holo-target-marker">
            <span className="marker-dot" />
            <span className="marker-label">АНДРОМЕДА // СЕКТОР ЧУДА</span>
          </div>
        </div>

        {/* Status Banners in Hall */}
        <div className="hall-telemetry">
          <div className="telemetry-badge">
            <Users size={14} color="#38bdf8" />
            <span>СТАТУС МИССИИ: ФОРМИРОВАНИЕ ЭКИПАЖА</span>
          </div>
          <div className="telemetry-badge">
            <Award size={14} color="#f59e0b" />
            <span>ДОБРОВОЛЬЦЫ: {phase === 'crew_dossiers' ? `${crewIndex + 1} / 5` : phase === 'outro_dialogue' ? '5 / 5 [УКОМПЛЕКТОВАН]' : 'ОТБОР'}</span>
          </div>
          <div className="telemetry-badge">
            <ShieldAlert size={14} color="#ec4899" />
            <span>УРОВЕНЬ ОПАСНОСТИ: ВЫСОКИЙ</span>
          </div>
        </div>
      </div>

      {/* Phase 1: Boss Intro Speech */}
      {phase === 'intro_dialogue' && (
        <DialogueBox
          lines={SCENE2_INTRO_DIALOGUE}
          currentLineIndex={dialogueIndex}
          onAdvance={() => setDialogueIndex(prev => prev + 1)}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Phase 2: Dedicated screens for each of the 5 volunteers */}
      {phase === 'crew_dossiers' && (
        <CharacterCard
          character={CREW_MEMBERS_LIST[crewIndex]}
          currentIndex={crewIndex}
          totalCount={CREW_MEMBERS_LIST.length}
          onNext={handleNextCrewMember}
        />
      )}

      {/* Phase 3: Boss Outro Speech */}
      {phase === 'outro_dialogue' && (
        <DialogueBox
          lines={SCENE2_OUTRO_DIALOGUE}
          currentLineIndex={dialogueIndex}
          onAdvance={() => setDialogueIndex(prev => prev + 1)}
          onComplete={handleOutroComplete}
        />
      )}
    </div>
  );
};
