import React, { useEffect, useState } from 'react';
import type { LeaderboardResponse } from '../../shared/api';

type BoardTab = 'daily' | 'weekly' | 'global' | 'ch02' | 'ch03' | 'ch04';

const TAB_LABELS: { id: BoardTab; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'global', label: 'Ch 01' },
  { id: 'ch02', label: 'Ch 02' },
  { id: 'ch03', label: 'Ch 03' },
  { id: 'ch04', label: 'Ch 04' },
];

type Props = {
  onClose: () => void;
};

export const LeaderboardModal: React.FC<Props> = ({ onClose }) => {
  const [tab, setTab] = useState<BoardTab>('daily');
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchBoard = async () => {
      try {
        const endpoint =
          tab === 'ch02' || tab === 'ch03' || tab === 'ch04'
            ? `/api/score/leaderboard/chapter/${tab}?limit=15&offset=0`
            : `/api/score/leaderboard/${tab}?limit=15&offset=0`;
        const res = await fetch(endpoint);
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
    void fetchBoard();
    return () => {
      active = false;
    };
  }, [tab, refreshKey]);

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  };

  const handleTabChange = (nextTab: BoardTab) => {
    if (nextTab === tab) return;
    setLoading(true);
    setError(null);
    setTab(nextTab);
  };

  const rankBadge = (rank: number) => {
    if (rank === 1) return 'bg-amber-400/20 text-amber-300 border border-amber-400/50';
    if (rank === 2) return 'bg-slate-300/20 text-slate-200 border border-slate-300/40';
    if (rank === 3) return 'bg-orange-400/20 text-orange-300 border border-orange-400/40';
    return 'text-cyan-400';
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-lg rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-5 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold tracking-wider text-cyan-400">LEADERBOARD</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-cyan-300 cursor-pointer"
            >
              REFRESH
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
            >
              CLOSE
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mb-4">
          {TAB_LABELS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleTabChange(t.id)}
              className={`py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider cursor-pointer transition ${
                tab === t.id
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.label}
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
            {data.currentPlayerRank !== null ? (
              <div className="mb-3 flex items-center justify-between rounded-lg border border-cyan-500/40 bg-cyan-950/35 px-3 py-2 text-xs">
                <span className="text-cyan-300 font-semibold">YOUR POSITION</span>
                <span className="font-bold text-white">
                  #{data.currentPlayerRank} — {data.currentPlayerScore ?? 0} pts
                </span>
              </div>
            ) : (
              <div className="mb-3 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-xs text-slate-400 text-center">
                Complete a run to claim your spot on the {tab} leaderboard.
              </div>
            )}

            {data.entries.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No verified runs recorded yet for this board. Be the first!
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800">
                <div className="flex items-center justify-between py-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="w-8">Rank</span>
                    <span>Player</span>
                  </div>
                  <div className="flex items-center gap-5">
                    <span>Best Time</span>
                    <span className="w-14 text-right">Score</span>
                  </div>
                </div>
                {data.entries.map((entry) => (
                  <div
                    key={`${entry.rank}-${entry.username}`}
                    className={`flex items-center justify-between py-2.5 px-2 text-sm ${
                      entry.rank <= 3 ? 'bg-slate-800/35' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-8 text-center rounded px-1 py-0.5 text-xs font-bold ${rankBadge(
                          entry.rank
                        )}`}
                      >
                        #{entry.rank}
                      </span>
                      <span className="font-medium text-slate-100">u/{entry.username}</span>
                    </div>
                    <div className="flex items-center gap-5">
                      <span className="font-mono text-xs text-slate-300">
                        {entry.bestTimeMs ? `${(entry.bestTimeMs / 1000).toFixed(1)}s` : '—'}
                      </span>
                      <span className="w-14 text-right font-mono font-bold text-cyan-300">
                        {entry.score}
                      </span>
                    </div>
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
