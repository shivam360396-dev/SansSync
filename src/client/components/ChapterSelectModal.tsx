import React from 'react';
import { CHAPTER_LIST } from '../game/chapters';
import type { ChapterId, ChapterProgress } from '../../shared/api';

type Props = {
  unlockedChapters: ChapterId[];
  chapterProgress: Record<ChapterId, ChapterProgress> | null;
  onSelectChapter: (chapterId: ChapterId) => void;
  onClose: () => void;
};

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  Medium: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  Hard: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'Very Hard': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export const ChapterSelectModal: React.FC<Props> = ({
  unlockedChapters,
  chapterProgress,
  onSelectChapter,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-5 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold tracking-wider text-cyan-400">SELECT CHAPTER</h2>
            <p className="text-xs text-slate-400">
              Complete each chapter to unlock the next timeline sector.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            CLOSE
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CHAPTER_LIST.map((ch) => {
            const isUnlocked = unlockedChapters.includes(ch.id);
            const prog = chapterProgress?.[ch.id];
            const isCompleted = Boolean(prog?.completed);

            return (
              <div
                key={ch.id}
                className={`rounded-xl border p-4 flex flex-col justify-between transition ${
                  isUnlocked
                    ? 'border-cyan-500/35 bg-slate-950/75 hover:border-cyan-400/70'
                    : 'border-slate-800 bg-slate-950/40 opacity-65'
                }`}
              >
                <div>
                  {/* Preview Header Strip */}
                  <div
                    className="h-2 w-full rounded-full mb-3"
                    style={{
                      background: isUnlocked
                        ? `linear-gradient(90deg, ${ch.accentColor}, #1e293b)`
                        : '#1e293b',
                    }}
                  />

                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-mono font-bold text-slate-400">
                      CHAPTER {ch.number}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        DIFFICULTY_STYLES[ch.difficulty] ?? ''
                      }`}
                    >
                      {ch.difficulty}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold tracking-wide text-white">{ch.title}</h3>
                  <div className="text-[11px] font-medium text-cyan-300/90 mb-2">{ch.subtitle}</div>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">{ch.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="text-[11px]">
                    {isCompleted ? (
                      <div className="text-emerald-300 font-semibold">
                        COMPLETED • {prog?.bestScore ?? 0} pts
                        {prog?.bestTimeMs ? ` (${(prog.bestTimeMs / 1000).toFixed(1)}s)` : ''}
                      </div>
                    ) : isUnlocked ? (
                      <span className="text-cyan-300 font-semibold">UNLOCKED</span>
                    ) : (
                      <span className="text-slate-500 font-semibold">LOCKED</span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => onSelectChapter(ch.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                      isUnlocked
                        ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isUnlocked ? 'PLAY' : 'LOCKED'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
