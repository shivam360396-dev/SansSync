import React, { useEffect, useState } from 'react';
import type { LeaderboardResponse } from '../../shared/api';

type BoardTab = 'daily' | 'weekly' | 'global';

type Props = {
  onClose: () => void;
};

export const LeaderboardModal: React.FC<Props> = ({ onClose }) => {
  const [tab, setTab] = useState<BoardTab>('daily');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/score/leaderboard/${tab}?limit=15&offset=0`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as LeaderboardResponse;
        if (active) setData(json);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load leaderboard');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [tab]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-lg rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-5 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold tracking-wider text-cyan-400">LEADERBOARD</h2>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            CLOSE
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {(['daily', 'weekly', 'global'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer transition ${
                tab === t
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading && (
          <div className="py-10 text-center text-sm text-slate-400">Loading rankings...</div>
        )}

        {!loading && error && (
          <div className="py-8 text-center text-sm text-rose-400">
            Could not load leaderboard ({error}).
          </div>
        )}

        {!loading && !error && data && (
          <>
            {data.currentPlayerRank !== null && (
              <div className="mb-3 flex items-center justify-between rounded-lg border border-violet-500/40 bg-violet-950/40 px-3 py-2 text-xs">
                <span className="text-violet-300 font-semibold">YOUR RANK</span>
                <span className="font-bold text-white">
                  #{data.currentPlayerRank} — {data.currentPlayerScore ?? 0} pts
                </span>
              </div>
            )}

            {data.entries.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No verified runs recorded yet for this board. Be the first!
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800">
                {data.entries.map((entry) => (
                  <div
                    key={`${entry.rank}-${entry.username}`}
                    className="flex items-center justify-between py-2.5 px-2 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 text-xs font-bold text-cyan-400">#{entry.rank}</span>
                      <span className="font-medium text-slate-100">u/{entry.username}</span>
                    </div>
                    <span className="font-mono font-bold text-violet-300">{entry.score}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
