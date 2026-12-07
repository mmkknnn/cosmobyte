import type { CharacterId } from './character';

export interface DialogueLine {
  id: string;
  speakerId: CharacterId;
  speakerName?: string;
  text: string;
  emotion?: string;
  position?: 'left' | 'right';
  soundEffect?: string;
  voicePitch?: number;
  pauseAfter?: number; // ms
  customAction?: string;
}

export type DialogueSequence = DialogueLine[];
