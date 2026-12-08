import React, { useState } from 'react';
import type { ChapterId, DailyChallengeResponse, PlayerStatsResponse } from '../../shared/api';
import { LeaderboardModal } from './LeaderboardModal';
import { ChapterSelectModal } from './ChapterSelectModal';

type Props = {
  dailyChallenge: DailyChallengeResponse | null;
  playerStats: PlayerStatsResponse | null;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onPlayChapter: (chapterId: ChapterId) => void;
  onPlayDaily: () => void;
  onToggleSound: () => void;
  onToggleReducedMotion: () => void;
};

export const MainMenu: React.FC<Props> = ({
  dailyChallenge,
  playerStats,
  soundEnabled,
  reducedMotion,
  onPlayChapter,
  onPlayDaily,
  onToggleSound,
  onToggleReducedMotion,
}) => {
  const [modal, setModal] = useState<'none' | 'chapters' | 'controls' | 'leaderboard' | 'stats'>(
    'none'
  );

  const unlockedChapters: ChapterId[] = playerStats?.unlockedChapters ?? ['ch01'];
  const latestChapter: ChapterId = unlockedChapters[unlockedChapters.length - 1] ?? 'ch01';
  const latestNumber = latestChapter.replace('ch', '');

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-gradient-to-b from-slate-950/75 via-slate-950/55 to-slate-950/85 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl border border-cyan-500/30 bg-slate-900/85 p-6 shadow-2xl text-slate-100">
        <div className="text-center mb-6">
          <div className="inline-block rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-0.5 text-[11px] font-semibold tracking-widest text-violet-300 mb-2">
            CHAPTER 01 — THE LAST SIGNAL
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-[0.22em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400">
            SANSSYNC
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300">
            Your past self becomes your teammate. Record your timeline, spawn an Echo, and restore Chrono City.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onPlayChapter(latestChapter)}
            className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold tracking-wider text-sm cursor-pointer transition shadow-[0_0_20px_rgba(0,240,255,0.28)]"
          >
            PLAY CHAPTER {latestNumber}
          </button>

          <button
            type="button"
            onClick={() => setModal('chapters')}
            className="w-full py-2.5 px-4 rounded-xl border border-cyan-400/40 bg-slate-800/80 hover:bg-slate-800 text-cyan-100 font-semibold text-sm cursor-pointer transition flex items-center justify-between"
          >
            <span>SELECT CHAPTER</span>
            <span className="text-[11px] font-mono text-cyan-300">
              {unlockedChapters.length} / 4 UNLOCKED
            </span>
          </button>

          <button
            type="button"
            onClick={onPlayDaily}
            className="w-full py-2.5 px-4 rounded-xl border border-violet-400/50 bg-violet-600/25 hover:bg-violet-600/40 text-violet-100 font-semibold text-sm cursor-pointer transition flex items-center justify-between"
          >
            <span>DAILY CHALLENGE</span>
            <span className="text-[11px] font-mono text-violet-300">
              {dailyChallenge ? dailyChallenge.modifierName : 'LOADING...'}
            </span>
          </button>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setModal('controls')}
              className="py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer transition"
            >
              HOW TO PLAY
            </button>
            <button
              type="button"
              onClick={() => setModal('leaderboard')}
              className="py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-xs font-semibold text-cyan-300 cursor-pointer transition"
            >
              RANKINGS
            </button>
            <button
              type="button"
              onClick={() => setModal('stats')}
              className="py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-xs font-semibold text-violet-300 cursor-pointer transition"
            >
              MY STATS
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-800 cursor-pointer"
          >
            <span className={soundEnabled ? 'text-cyan-400' : 'text-slate-500'}>
              {soundEnabled ? 'SOUND: ON' : 'SOUND: OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleReducedMotion}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-800 cursor-pointer"
          >
            <span className={reducedMotion ? 'text-violet-400' : 'text-slate-400'}>
              {reducedMotion ? 'REDUCED MOTION: ON' : 'MOTION: FULL'}
            </span>
          </button>
        </div>
      </div>

      {modal === 'controls' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold tracking-wider text-cyan-400">HOW TO PLAY</h2>
              <button
                type="button"
                onClick={() => setModal('none')}
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
              >
                CLOSE
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-slate-300">
              <p>
                <strong className="text-white">1. Move:</strong> Use <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">WASD</kbd> or{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">Arrow Keys</kbd>. Hold{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">Shift</kbd> to sprint and press{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">Space</kbd> to jump.
              </p>
              <p>
                <strong className="text-white">2. Record Echo [E]:</strong> Press{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">E</kbd> to start recording your path, step onto a pressure plate, then press{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">E</kbd> again.
              </p>
              <p>
                <strong className="text-white">3. Cooperate:</strong> You return to your recording anchor while your translucent cyan <span className="text-cyan-300 font-semibold">Echo</span> repeats your path and holds switches down for you!
              </p>
              <p>
                <strong className="text-white">4. Scoring:</strong> Base 10,000 pts minus time (-25/s), restarts (-350), and extra Echoes (-150 after 2).
              </p>
            </div>
          </div>
        </div>
      )}

      {modal === 'stats' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="w-full max-w-sm rounded-2xl border border-violet-500/30 bg-slate-900 p-5 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold tracking-wider text-violet-400">PLAYER STATS</h2>
              <button
                type="button"
                onClick={() => setModal('none')}
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
              >
                CLOSE
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Player</span>
                <span className="font-semibold text-cyan-300">
                  {playerStats?.username ? `u/${playerStats.username}` : 'Guest'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Best Score</span>
                <span className="font-mono font-bold">{playerStats?.bestScore ?? 0}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Best Time</span>
                <span className="font-mono font-bold">
                  {playerStats?.bestTimeMs ? `${(playerStats.bestTimeMs / 1000).toFixed(1)}s` : '—'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Daily Streak</span>
                <span className="font-mono font-bold text-violet-300">{playerStats?.streak ?? 0}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Completed Runs</span>
                <span className="font-mono font-bold">{playerStats?.totalCompleted ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {modal === 'chapters' && (
        <ChapterSelectModal
          unlockedChapters={unlockedChapters}
          chapterProgress={playerStats?.chapterProgress ?? null}
          onSelectChapter={(chId) => {
            setModal('none');
            onPlayChapter(chId);
          }}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'leaderboard' && <LeaderboardModal onClose={() => setModal('none')} />}
    </div>
  );
};
