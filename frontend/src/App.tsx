import { useCallback, useEffect, useState } from 'react';
import type { HealthCheckResponse, ServiceStatus } from '@learn-chess/shared';
import { fetchHealthCheck } from './api/health.ts';

function statusLabel(status: ServiceStatus): string {
  switch (status) {
    case 'ok':
      return 'Operational';
    case 'degraded':
      return 'Degraded';
    case 'unconfigured':
      return 'Not configured';
    case 'down':
      return 'Unavailable';
  }
}

function statusDotClass(status: ServiceStatus): string {
  switch (status) {
    case 'ok':
      return 'bg-[#3F6212]';
    case 'degraded':
    case 'unconfigured':
      return 'bg-[#A16207]';
    case 'down':
      return 'bg-[#991B1B]';
  }
}

export default function App() {
  const [health, setHealth] = useState<HealthCheckResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadHealth = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHealthCheck(signal);
      setHealth(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setHealth(null);
      setError(err instanceof Error ? err.message : 'Unable to reach backend API');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadHealth(controller.signal);
    return () => controller.abort();
  }, [loadHealth]);

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#18181B]">
      <header className="border-b border-[#E4E2DC] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <svg
              aria-hidden="true"
              className="h-6 w-6 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
            >
              <rect x="2" y="2" width="9" height="9" fill="#18181B" />
              <rect x="13" y="2" width="9" height="9" fill="#D6D3CD" />
              <rect x="2" y="13" width="9" height="9" fill="#D6D3CD" />
              <rect x="13" y="13" width="9" height="9" fill="#18181B" />
            </svg>
            <span className="text-base font-semibold tracking-tight text-[#18181B]">
              Learn Chess
            </span>
          </div>
          <span className="font-mono text-xs uppercase tracking-wider text-[#52525B]">
            Foundation
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <section className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B] sm:text-3xl">
            Platform Foundation
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52525B]">
            Monorepo workspace for the Chess Learning Platform. This view verifies connectivity
            between the React frontend, Express API, and PostgreSQL database layer.
          </p>
        </section>

        <section className="border border-[#E4E2DC] bg-[#FFFFFF]">
          <div className="flex items-center justify-between border-b border-[#E4E2DC] px-6 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[#18181B]">System Health</h2>
              <p className="text-xs text-[#71717A]">
                Live status from <code className="font-mono">GET /api/health</code>
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadHealth()}
              disabled={loading}
              className="border border-[#D4D4D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Refresh'}
            </button>
          </div>

          <div className="divide-y divide-[#E4E2DC]">
            <div className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="text-sm font-medium text-[#18181B]">Frontend Client</p>
                <p className="text-xs text-[#71717A]">React, TypeScript, Vite, Tailwind CSS</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#3F6212]" />
                <span className="text-xs font-medium text-[#18181B]">Operational</span>
              </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="text-sm font-medium text-[#18181B]">Backend API</p>
                <p className="text-xs text-[#71717A]">
                  {health
                    ? `${health.service} (${health.environment}) · uptime ${health.uptimeSeconds}s`
                    : 'Node.js, Express, TypeScript'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {error ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-[#991B1B]" />
                    <span className="text-xs font-medium text-[#991B1B]">Unreachable</span>
                  </>
                ) : health ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-[#3F6212]" />
                    <span className="text-xs font-medium text-[#18181B]">Operational</span>
                  </>
                ) : (
                  <span className="text-xs text-[#71717A]">Checking...</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="text-sm font-medium text-[#18181B]">PostgreSQL Database</p>
                <p className="text-xs text-[#71717A]">
                  {health?.database.message
                    ? health.database.message
                    : health?.database.latencyMs !== undefined
                      ? `Query latency ${health.database.latencyMs} ms`
                      : 'Database pool health'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {error ? (
                  <span className="text-xs text-[#71717A]">Unknown</span>
                ) : health ? (
                  <>
                    <span className={`h-2 w-2 rounded-full ${statusDotClass(health.database.status)}`} />
                    <span className="text-xs font-medium text-[#18181B]">
                      {statusLabel(health.database.status)}
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-[#71717A]">Checking...</span>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="border-t border-[#E4E2DC] bg-[#FEF2F2] px-6 py-3 text-xs text-[#991B1B]">
              API check error: {error}
            </div>
          )}

          {health && (
            <div className="border-t border-[#E4E2DC] bg-[#FAFAF9] px-6 py-3 font-mono text-[11px] text-[#71717A]">
              Last checked: {health.timestamp}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

