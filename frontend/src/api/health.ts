import type { HealthCheckResponse } from '@learn-chess/shared';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export async function fetchHealthCheck(signal?: AbortSignal): Promise<HealthCheckResponse> {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  const data = (await response.json()) as HealthCheckResponse;
  if (!response.ok && response.status !== 503) {
    throw new Error(`Health check failed with HTTP ${response.status}`);
  }
  return data;
}

