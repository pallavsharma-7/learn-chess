import { useEffect, useState } from 'react';
import type { HealthCheckResponse } from '@learn-chess/shared';
import { fetchHealthCheck } from './api/health.ts';
import { ChessWorkspace } from './components/chess/ChessWorkspace.tsx';
import { LearnWorkspace } from './components/learn/LearnWorkspace.tsx';

type AppSection = 'play' | 'learn';

export default function App() {
  const [section, setSection] = useState<AppSection>('play');
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchHealthCheck(controller.signal)
      .then((res: HealthCheckResponse) => {
        setApiOnline(res.status === 'ok' || res.status === 'degraded');
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setApiOnline(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#18181B]">
      <header className="border-b border-[#E4E2DC] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-6">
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

            <nav aria-label="Primary" className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSection('play')}
                className={`px-3 py-1.5 text-xs font-medium ${
                  section === 'play'
                    ? 'bg-[#18181B] text-[#FAF9F6]'
                    : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]'
                }`}
              >
                Play
              </button>
              <button
                type="button"
                onClick={() => setSection('learn')}
                className={`px-3 py-1.5 text-xs font-medium ${
                  section === 'learn'
                    ? 'bg-[#18181B] text-[#FAF9F6]'
                    : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]'
                }`}
              >
                Learn
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-[#71717A]">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                apiOnline === null
                  ? 'bg-[#A1A1AA]'
                  : apiOnline
                    ? 'bg-[#3F6212]'
                    : 'bg-[#991B1B]'
              }`}
            />
            <span className="hidden sm:inline">
              {apiOnline === null ? 'API checking' : apiOnline ? 'API online' : 'API offline'}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {section === 'play' ? <ChessWorkspace /> : <LearnWorkspace />}
      </main>
    </div>
  );
}
