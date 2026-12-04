export type Outfit = 'pajamas' | 'casual' | 'school' | 'sport';
export type Mood = 'neutral' | 'happy' | 'sad';
export type Lighting =
  | 'dawn'
  | 'morning'
  | 'bright'
  | 'midday'
  | 'golden'
  | 'late-afternoon'
  | 'evening'
  | 'night';

export interface Bilingual {
  es: string;
  en: string;
}

export interface Option extends Bilingual {
  healthy: boolean;
}

export interface Stop {
  id: string;
  time: string;
  label: string;
  unit: string;
  topic?: string;
  scene: string;
  outfit: Outfit;
  /** Optional outfit the avatar switches to after a healthy answer (e.g. sport at free time). */
  outfitOnHealthy?: Outfit;
  lighting: Lighting;
  prompt: Bilingual;
  options: Option[];
  feedback: { healthy: Bilingual; unhealthy: Bilingual };
}

export interface Content {
  meta: { title: string; startHappiness: number; step: number };
  stops: Stop[];
}
