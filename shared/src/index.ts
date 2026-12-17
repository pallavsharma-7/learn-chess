/**
 * Shared API and system health types used across frontend and backend.
 */

export type ServiceStatus = 'ok' | 'degraded' | 'down' | 'unconfigured';

export interface DatabaseHealth {
  status: ServiceStatus;
  latencyMs?: number;
  message?: string;
}

export interface HealthCheckResponse {
  status: 'ok' | 'degraded';
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  database: DatabaseHealth;
}

export type LessonCategoryId =
  | 'fundamentals'
  | 'special-rules'
  | 'openings'
  | 'tactics'
  | 'checkmates'
  | 'endgames';

export type LessonDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface LessonProgressRecord {
  lessonId: string;
  completed: boolean;
  completedAt: string | null;
  attempts: number;
}

