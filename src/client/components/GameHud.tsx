import React from 'react';
import type { HudSnapshot } from '../ThreeScene';
import type { ChapterId, ScoreSubmissionResponse } from '../../shared/api';
import { CHAPTERS } from '../game/chapters';

type HudProps = {
  chapterId: ChapterId;
  hud: HudSnapshot;
  isDaily: boolean;
  soundEnabled: boolean;
  onRecordToggle: () => void;
  onResetAnchor: () => void;
  onPause: () => void;
  onToggleSound: () => void;
};

export const GameHud: React.FC<HudProps> = ({
  chapterId,
  hud,
  isDaily,
  soundEnabled,
  onRecordToggle,
  onResetAnchor,
  onPause,
  onToggleSound,
}) => {
  const sec = (hud.elapsedMs / 1000).toFixed(1);
  const chapter = CHAPTERS[chapterId];

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-3">
        {/* Objective Card */}
        <div className="pointer-events-auto max-w-sm rounded-xl border border-cyan-500/30 bg-slate-950/75 backdrop-blur-md px-3.5 py-2.5 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[11px] font-bold tracking-wider text-cyan-300">
              CH {chapter.number} • {hud.objective.title}
            </span>
            {isDaily && (
              <span className="rounded bg-violet-500/30 px-1.5 py-0.5 text-[10px] font-bold text-violet-200">
                DAILY
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-200 leading-snug">{hud.objective.hint}</p>
        </div>

        {/* Status & Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="rounded-xl border border-slate-700/80 bg-slate-950/75 backdrop-blur-md px-3 py-2 text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">SCORE</div>
            <div className="font-mono text-sm font-bold text-cyan-300">{hud.projectedScore}</div>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-slate-950/75 backdrop-blur-md px-3 py-2 text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">TIME</div>
            <div className="font-mono text-sm font-bold text-white">{sec}s</div>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="rounded-xl border border-slate-700/80 bg-slate-950/75 hover:bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            {soundEnabled ? 'SFX ON' : 'SFX OFF'}
          </button>

          <button
            type="button"
            onClick={onPause}
            className="rounded-xl border border-cyan-500/40 bg-slate-950/75 hover:bg-slate-800 px-3 py-2.5 text-xs font-bold text-cyan-300 cursor-pointer"
          >
            PAUSE
          </button>
        </div>
      </div>

      {/* Bottom Desktop Action Bar */}
      <div className="hidden sm:flex items-center justify-center gap-3 pb-1">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-950/80 backdrop-blur-md px-4 py-2.5 shadow-xl">
          {hud.loopPhase === 'recording' ? (
            <span className="flex items-center gap-2 text-xs font-bold text-rose-400">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping" />
              RECORDING {hud.recordElapsed.toFixed(1)}s / {hud.maxRecordSec}s
            </span>
          ) : hud.hasEcho ? (
            <span className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
              ECHO {hud.activeEchoCount}/{hud.maxEchoes} ACTIVE ({hud.echoRemainingSec.toFixed(1)}s)
            </span>
          ) : (
            <span className="text-xs font-semibold text-slate-300">
              WASD Move • Shift Sprint • Space Jump
            </span>
          )}

          <button
            type="button"
            onClick={onRecordToggle}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
              hud.loopPhase === 'recording'
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
            }`}
          >
            {hud.loopPhase === 'recording' ? '[E] STOP & SPAWN ECHO' : '[E] RECORD ECHO'}
          </button>

          <button
            type="button"
            onClick={onResetAnchor}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            [R] RESET ANCHOR
          </button>
        </div>
      </div>
    </div>
  );
};

type PauseProps = {
  soundEnabled: boolean;
  reducedMotion: boolean;
  onResume: () => void;
  onRestartLevel: () => void;
  onToggleSound: () => void;
  onToggleReducedMotion: () => void;
  onMainMenu: () => void;
};

export const PauseModal: React.FC<PauseProps> = ({
  soundEnabled,
  reducedMotion,
  onResume,
  onRestartLevel,
  onToggleSound,
  onToggleReducedMotion,
  onMainMenu,
}) => (
  <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
    <div className="w-full max-w-sm rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-6 text-slate-100 shadow-2xl">
      <h2 className="text-xl font-bold tracking-widest text-center text-cyan-400 mb-5">PAUSED</h2>
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm cursor-pointer"
        >
          RESUME
        </button>
        <button
          type="button"
          onClick={onRestartLevel}
          className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm cursor-pointer"
        >
          RESTART LEVEL
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          className="py-2 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-xs font-semibold text-slate-200 cursor-pointer"
        >
          SOUND: {soundEnabled ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={onToggleReducedMotion}
          className="py-2 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-xs font-semibold text-slate-200 cursor-pointer"
        >
          REDUCED MOTION: {reducedMotion ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={onMainMenu}
          className="py-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/50 text-rose-200 font-semibold text-sm cursor-pointer mt-1"
        >
          MAIN MENU
        </button>
      </div>
    </div>
  </div>
);

type IntroProps = {
  chapterId: ChapterId;
  isDaily: boolean;
  onBegin: () => void;
  onBack: () => void;
};

export const ChapterIntroModal: React.FC<IntroProps> = ({
  chapterId,
  isDaily,
  onBegin,
  onBack,
}) => {
  const ch = CHAPTERS[chapterId];
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-md rounded-2xl border border-cyan-500/35 bg-slate-900/95 p-6 text-slate-100 shadow-2xl">
        <div className="text-xs font-mono font-bold tracking-widest text-cyan-300 mb-1">
          CHAPTER {ch.number} {isDaily ? '• DAILY CHALLENGE' : `• ${ch.difficulty.toUpperCase()}`}
        </div>
        <h2 className="text-2xl font-black tracking-wider text-white mb-1">{ch.title}</h2>
        <div className="text-xs font-semibold text-violet-300 mb-4">{ch.subtitle}</div>
        <p className="text-sm text-slate-300 leading-relaxed mb-5">{ch.introText}</p>
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 mb-5 text-xs text-slate-300 space-y-1">
          <div>
            <strong className="text-cyan-300">Move:</strong> WASD / Arrow Keys •{' '}
            <strong className="text-cyan-300">Sprint:</strong> Shift •{' '}
            <strong className="text-cyan-300">Jump:</strong> Space
          </div>
          <div>
            <strong className="text-cyan-300">Record Echo:</strong> E •{' '}
            <strong className="text-cyan-300">Reset Anchor:</strong> R
            {ch.maxEchoes > 1 ? ' • Max 2 Active Echoes' : ''}
          </div>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBegin}
            className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm cursor-pointer"
          >
            BEGIN CHAPTER
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm cursor-pointer"
          >
            BACK
          </button>
        </div>
      </div>
    </div>
  );
};

type WinProps = {
  chapterId: ChapterId;
  elapsedMs: number;
  echoCount: number;
  attempts: number;
  isDaily: boolean;
  submitting: boolean;
  submitResult: ScoreSubmissionResponse | null;
  submitError: string | null;
  nextChapterId: ChapterId | null;
  onContinueNext: (nextId: ChapterId) => void;
  onReplay: () => void;
  onMainMenu: () => void;
};

export const VictoryModal: React.FC<WinProps> = ({
  chapterId,
  elapsedMs,
  echoCount,
  attempts,
  isDaily,
  submitting,
  submitResult,
  submitError,
  nextChapterId,
  onContinueNext,
  onReplay,
  onMainMenu,
}) => {
  const ch = CHAPTERS[chapterId];
  const nextCh = nextChapterId ? CHAPTERS[nextChapterId] : null;
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4">
      <div className="w-full max-w-md rounded-2xl border border-cyan-400/40 bg-slate-900/95 p-6 text-slate-100 shadow-2xl">
        <div className="text-center mb-5">
          <div className="text-xs font-bold tracking-widest text-violet-300 mb-1">
            {isDaily
              ? 'DAILY CHALLENGE COMPLETE'
              : `CHAPTER ${ch.number} — ${ch.title} COMPLETE`}
          </div>
          <h2 className="text-2xl font-black tracking-wider text-cyan-300">
            {chapterId === 'ch04' ? 'FINAL LOOP BROKEN' : 'TIMELINE RESTORED'}
          </h2>
        </div>

        {submitResult?.newlyUnlockedChapter && (
          <div className="mb-4 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-center text-xs font-bold text-emerald-300">
            UNLOCKED CHAPTER {CHAPTERS[submitResult.newlyUnlockedChapter].number}:{' '}
            {CHAPTERS[submitResult.newlyUnlockedChapter].title}!
          </div>
        )}

        <div className="space-y-2 rounded-xl bg-slate-950/70 border border-slate-800 p-4 mb-5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Completion Time</span>
            <span className="font-mono font-bold text-white">{(elapsedMs / 1000).toFixed(2)}s</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Echoes Spawned</span>
            <span className="font-mono font-bold text-cyan-300">{echoCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Attempts</span>
            <span className="font-mono font-bold">{attempts}</span>
          </div>
          {submitting && (
            <div className="pt-2 text-center text-xs text-cyan-300">Verifying score on Reddit...</div>
          )}
          {submitResult && (
            <>
              <div className="flex justify-between pt-2 border-t border-slate-800">
                <span className="text-slate-400">Verified Score</span>
                <span className="font-mono font-black text-cyan-300">{submitResult.score}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Chapter Best</span>
                <span className="font-mono font-bold text-emerald-400">
                  {submitResult.newBestScore}
                </span>
              </div>
              {submitResult.alreadySubmittedDaily && (
                <div className="text-xs text-amber-300 text-center pt-1">
                  Daily score was already recorded earlier today.
                </div>
              )}
            </>
          )}
          {submitError && (
            <div className="pt-2 text-center text-xs text-amber-300">{submitError}</div>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          {nextCh && (
            <button
              type="button"
              onClick={() => onContinueNext(nextCh.id)}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
            >
              CONTINUE TO CHAPTER {nextCh.number}: {nextCh.title}
            </button>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onReplay}
              className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm cursor-pointer"
            >
              PLAY AGAIN
            </button>
            <button
              type="button"
              onClick={onMainMenu}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm cursor-pointer"
            >
              MAIN MENU
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
