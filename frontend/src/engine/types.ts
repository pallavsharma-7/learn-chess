export type GameMode = 'ai' | 'local';

export type DifficultyPreset =
  | 'beginner'
  | 'easy'
  | 'intermediate'
  | 'advanced'
  | 'expert';

export interface DifficultyConfig {
  id: DifficultyPreset;
  label: string;
  skillLevel: number;
  depth: number;
  moveTimeMs: number;
}

export const DIFFICULTY_PRESETS: ReadonlyArray<DifficultyConfig> = [
  {
    id: 'beginner',
    label: 'Beginner',
    skillLevel: 1,
    depth: 2,
    moveTimeMs: 200,
  },
  {
    id: 'easy',
    label: 'Easy',
    skillLevel: 5,
    depth: 4,
    moveTimeMs: 350,
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    skillLevel: 10,
    depth: 8,
    moveTimeMs: 550,
  },
  {
    id: 'advanced',
    label: 'Advanced',
    skillLevel: 15,
    depth: 12,
    moveTimeMs: 800,
  },
  {
    id: 'expert',
    label: 'Expert',
    skillLevel: 20,
    depth: 16,
    moveTimeMs: 1200,
  },
] as const;

export function getDifficultyConfig(preset: DifficultyPreset): DifficultyConfig {
  const found = DIFFICULTY_PRESETS.find((item) => item.id === preset);
  if (!found) {
    throw new Error(`Unknown difficulty preset: "${preset}"`);
  }
  return found;
}

export type EngineStatus = 'idle' | 'initializing' | 'ready' | 'thinking' | 'error';

export interface UciTransport {
  postMessage(command: string): void;
  onMessage(handler: (line: string) => void): void;
  onError(handler: (error: Error) => void): void;
  terminate(): void;
}

