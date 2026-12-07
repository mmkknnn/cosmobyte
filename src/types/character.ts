export type CharacterId =
  | 'operator'
  | 'boss'
  | 'crew_01'
  | 'crew_02'
  | 'crew_03'
  | 'crew_04'
  | 'crew_05'
  | 'narrator'
  | 'system';

export interface CharacterStats {
  intelligence: number; // 0 - 100
  bravery: number;      // 0 - 100
  endurance: number;    // 0 - 100
  specialty: string;
}

export interface Character {
  id: CharacterId;
  name: string;
  title: string;
  role: string;
  bio: string;
  quote: string;
  stats: CharacterStats;
  themeColor: string;
  accentColor: string;
  portraitFolder: string;
  defaultEmotion: string;
  emotions: string[];
}
