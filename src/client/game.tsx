import './index.css';
import React, { StrictMode, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MainMenu } from './components/MainMenu';
import { ChapterIntroModal, GameHud, PauseModal, VictoryModal } from './components/GameHud';
import { TouchControls } from './components/TouchControls';
import { soundManager } from './audio/soundManager';
import { CHAPTERS } from './game/chapters';
import type { HudSnapshot, JoystickInput } from './ThreeScene';
import type { ChapterId, GameScreen } from './types';
import type {
  DailyChallengeResponse,
  PlayerStatsResponse,
  ScoreSubmissionResponse,
} from '../shared/api';

const LazyThreeScene = lazy(() =>
  import('./ThreeScene').then((mod) => ({ default: mod.ThreeScene }))
);

const CHAPTER_ORDER: ChapterId[] = ['ch01', 'ch02', 'ch03', 'ch04'];

const makeInitialHud = (chapterId: ChapterId): HudSnapshot => {
  const level = CHAPTERS[chapterId];
  return {
    loopPhase: 'idle',
    recordElapsed: 0,
    maxRecordSec: 18,
    hasEcho: false,
    activeEchoCount: 0,
    maxEchoes: level.maxEchoes,
    echoRemainingSec: 0,
    objective: level.objectives[0]!,
    activePlatesCount: 0,
    gate1Open: false,
    bridge1Active: false,
    gate2Open: false,
    elapsedMs: 0,
    echoCount: 0,
    projectedScore: 10000,
  };
};

const createRunToken = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const App: React.FC = () => {
  const [chapterId, setChapterId] = useState<ChapterId>('ch01');
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [isDaily, setIsDaily] = useState(false);
  const [runId, setRunId] = useState(1);
  const [attempts, setAttempts] = useState(1);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [hud, setHud] = useState<HudSnapshot>(() => makeInitialHud('ch01'));
  const [winStats, setWinStats] = useState<{ elapsedMs: number; echoCount: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<ScoreSubmissionResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [dailyChallenge, setDailyChallenge] = useState<DailyChallengeResponse | null>(null);
  const [playerStats, setPlayerStats] = useState<PlayerStatsResponse | null>(null);

  const runTokenRef = useRef<string>(createRunToken());
  const joystickRef = useRef<JoystickInput>({ x: 0, y: 0, run: false, jump: false });
  const recordTriggerRef = useRef<(() => void) | null>(null);
  const resetCheckpointTriggerRef = useRef<(() => void) | null>(null);

  const loadBackendMeta = useCallback(async () => {
    try {
      const [dailyRes, statsRes] = await Promise.all([
        fetch('/api/score/challenge/today'),
        fetch('/api/score/stats'),
      ]);
      if (dailyRes.ok) {
        setDailyChallenge((await dailyRes.json()) as DailyChallengeResponse);
      }
      if (statsRes.ok) {
        setPlayerStats((await statsRes.json()) as PlayerStatsResponse);
      }
    } catch (err) {
      console.error('Failed to load initial backend metadata:', err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const [dailyRes, statsRes] = await Promise.all([
          fetch('/api/score/challenge/today'),
          fetch('/api/score/stats'),
        ]);
        if (!active) return;
        if (dailyRes.ok) {
          setDailyChallenge((await dailyRes.json()) as DailyChallengeResponse);
        }
        if (statsRes.ok) {
          setPlayerStats((await statsRes.json()) as PlayerStatsResponse);
        }
      } catch (err) {
        console.error('Failed to load initial backend metadata:', err);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    soundManager.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setScreen((prev) => (prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const launchChapter = (targetChapter: ChapterId, dailyMode: boolean) => {
    soundManager.playUiClick();
    setChapterId(targetChapter);
    setIsDaily(dailyMode);
    setAttempts(1);
    runTokenRef.current = createRunToken();
    setRunId((id) => id + 1);
    setWinStats(null);
    setSubmitResult(null);
    setSubmitError(null);
    setHud(makeInitialHud(targetChapter));
    setScreen('intro');
  };

  const restartLevel = () => {
    soundManager.playUiClick();
    setAttempts((a) => a + 1);
    runTokenRef.current = createRunToken();
    setRunId((id) => id + 1);
    setWinStats(null);
    setSubmitResult(null);
    setSubmitError(null);
    setHud(makeInitialHud(chapterId));
    setScreen('playing');
  };

  const handleWin = useCallback(
    (elapsedMs: number, echoCount: number) => {
      setWinStats({ elapsedMs, echoCount });
      setScreen('won');

      const submit = async () => {
        setSubmitting(true);
        setSubmitError(null);
        try {
          const challengeDate =
            dailyChallenge?.date ?? new Date().toISOString().slice(0, 10);
          const res = await fetch('/api/score/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              runId: runTokenRef.current,
              chapterId,
              timeMs: Math.max(3000, elapsedMs),
              attempts,
              echoCount,
              isDaily,
              challengeDate,
            }),
          });
          if (!res.ok) {
            const errJson = (await res.json().catch(() => ({}))) as { message?: string };
            throw new Error(errJson.message || `HTTP ${res.status}`);
          }
          const data = (await res.json()) as ScoreSubmissionResponse;
          setSubmitResult(data);
          void loadBackendMeta();
        } catch (err) {
          setSubmitError(
            err instanceof Error ? `Score not saved: ${err.message}` : 'Unable to save score'
          );
        } finally {
          setSubmitting(false);
        }
      };

      void submit();
    },
    [attempts, chapterId, dailyChallenge, isDaily, loadBackendMeta]
  );

  const nextIdx = CHAPTER_ORDER.indexOf(chapterId) + 1;
  const candidateNext = nextIdx < CHAPTER_ORDER.length ? CHAPTER_ORDER[nextIdx] : null;
  const unlockedSet = new Set(
    submitResult?.unlockedChapters ?? playerStats?.unlockedChapters ?? ['ch01']
  );
  const nextChapterId =
    candidateNext && unlockedSet.has(candidateNext) ? candidateNext : null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#050a18] select-none">
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center w-full h-full bg-[#050a18] text-cyan-300">
            <div className="h-10 w-10 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin mb-3" />
            <div className="text-xs font-bold tracking-widest uppercase">
              Initializing {CHAPTERS[chapterId].title}...
            </div>
          </div>
        }
      >
        <LazyThreeScene
          chapterId={chapterId}
          screen={screen}
          reducedMotion={reducedMotion}
          runId={runId}
          attempts={attempts}
          joystickRef={joystickRef}
          recordTriggerRef={recordTriggerRef}
          resetCheckpointTriggerRef={resetCheckpointTriggerRef}
          onHudUpdate={setHud}
          onWin={handleWin}
        />
      </Suspense>

      {screen === 'menu' && (
        <MainMenu
          dailyChallenge={dailyChallenge}
          playerStats={playerStats}
          soundEnabled={soundEnabled}
          reducedMotion={reducedMotion}
          onPlayChapter={(id) => launchChapter(id, false)}
          onPlayDaily={() => launchChapter('ch01', true)}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onToggleReducedMotion={() => setReducedMotion((r) => !r)}
        />
      )}

      {screen === 'intro' && (
        <ChapterIntroModal
          chapterId={chapterId}
          isDaily={isDaily}
          onBegin={() => {
            soundManager.playUiClick();
            setScreen('playing');
          }}
          onBack={() => {
            soundManager.playUiClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'playing' && (
        <>
          <GameHud
            chapterId={chapterId}
            hud={hud}
            isDaily={isDaily}
            soundEnabled={soundEnabled}
            onRecordToggle={() => recordTriggerRef.current?.()}
            onResetAnchor={() => resetCheckpointTriggerRef.current?.()}
            onPause={() => {
              soundManager.playUiClick();
              setScreen('paused');
            }}
            onToggleSound={() => setSoundEnabled((s) => !s)}
          />
          <TouchControls
            joystickRef={joystickRef}
            loopPhase={hud.loopPhase}
            onRecordToggle={() => recordTriggerRef.current?.()}
            onResetAnchor={() => resetCheckpointTriggerRef.current?.()}
          />
        </>
      )}

      {screen === 'paused' && (
        <PauseModal
          soundEnabled={soundEnabled}
          reducedMotion={reducedMotion}
          onResume={() => {
            soundManager.playUiClick();
            setScreen('playing');
          }}
          onRestartLevel={restartLevel}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onToggleReducedMotion={() => setReducedMotion((r) => !r)}
          onMainMenu={() => {
            soundManager.playUiClick();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'won' && winStats && (
        <VictoryModal
          chapterId={chapterId}
          elapsedMs={winStats.elapsedMs}
          echoCount={winStats.echoCount}
          attempts={attempts}
          isDaily={isDaily}
          submitting={submitting}
          submitResult={submitResult}
          submitError={submitError}
          nextChapterId={nextChapterId}
          onContinueNext={(nextId) => launchChapter(nextId, false)}
          onReplay={restartLevel}
          onMainMenu={() => {
            soundManager.playUiClick();
            setScreen('menu');
          }}
        />
      )}
    </div>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}
