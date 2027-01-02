import { useCallback, useEffect, useState } from 'react';
import { BRAND } from '../../data/brand';
import { useStorefront } from '../../state/storefront';

const SESSION_KEY = 'wisperia_preloader_seen';
const HOLD_MS = 1200;
const FADE_MS = 500;

type PreloaderPhase = 'visible' | 'fading' | 'hidden';

function getInitialPhase(): PreloaderPhase {
  if (typeof window === 'undefined') {
    return 'hidden';
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'hidden';
  }
  try {
    if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
      return 'hidden';
    }
  } catch {
    return 'visible';
  }
  return 'visible';
}

function markSeen() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    return;
  }
}

export function WisperiaPreloader() {
  const { config } = useStorefront();
  const [phase, setPhase] = useState<PreloaderPhase>(getInitialPhase);
  const preloaderAsset = config.preloaderAssetUrl.trim() || null;

  const startFadeOut = useCallback(() => {
    markSeen();
    setPhase((current) => (current === 'visible' ? 'fading' : current));
  }, []);

  useEffect(() => {
    if (phase === 'hidden') {
      return;
    }

    if (phase === 'visible') {
      markSeen();
      const holdTimer = window.setTimeout(() => {
        setPhase('fading');
      }, HOLD_MS);
      return () => window.clearTimeout(holdTimer);
    }

    const fadeTimer = window.setTimeout(() => {
      setPhase('hidden');
    }, FADE_MS);
    return () => window.clearTimeout(fadeTimer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'visible') {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        startFadeOut();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, startFadeOut]);

  if (phase === 'hidden') {
    return null;
  }

  const isFading = phase === 'fading';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading WISPERIA storefront"
      onClick={startFadeOut}
      className={`fixed inset-0 z-[100] flex cursor-pointer select-none flex-col items-center justify-center bg-[#1A2C5E] px-6 text-center transition-opacity duration-500 ease-in-out ${
        isFading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex w-full max-w-xs flex-col items-center gap-6">
        {preloaderAsset ? (
          <img
            src={preloaderAsset}
            alt="WISPERIA animated mark"
            width={180}
            height={180}
            className="h-44 w-44 object-contain"
          />
        ) : null}

        <div className="space-y-2">
          <p className="font-mono-meta text-xs font-medium text-[#B3B7E1]">
            LABSPROJECT 2027 · PO 1
          </p>
          <p className="text-3xl font-semibold uppercase tracking-[0.28em] text-[#FBE773] sm:text-4xl">
            {BRAND.wordmark}
          </p>
        </div>

        <div className="h-[2px] w-44 overflow-hidden bg-[#FFFFFF]/20">
          <div className="preloader-progress-bar h-full w-full bg-[#FBE773]" />
        </div>

        <p className="font-mono-meta text-xs text-[#FFFFFF]/70">
          Click anywhere to enter
        </p>
      </div>
    </div>
  );
}
