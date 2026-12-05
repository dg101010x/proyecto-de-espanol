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

export interface Option {
  text: string;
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
  prompt: string;
  options: Option[];
  feedback: { healthy: string; unhealthy: string };
}

export interface Content {
  meta: { title: string; startHappiness: number; step: number };
  stops: Stop[];
}
