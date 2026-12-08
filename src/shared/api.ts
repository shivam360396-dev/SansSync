export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export type ScoreSubmissionRequest = {
  runId: string;
  timeMs: number;
  attempts: number;
  echoCount: number;
  isDaily: boolean;
  challengeDate: string; // YYYY-MM-DD
};

export type ScoreSubmissionResponse = {
  status: 'ok' | 'error';
  player: string;
  score: number;
  newBestScore: number;
  newBestTime: number;
  totalGames: number;
  streak: number;
  totalCompleted: number;
  alreadySubmittedDaily?: boolean;
  message?: string;
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
  bestTimeMs: number | null;
};

export type LeaderboardResponse = {
  entries: LeaderboardEntry[];
  offset: number;
  limit: number;
  total: number;
  currentPlayerRank: number | null;
  currentPlayerScore: number | null;
};

export type PlayerStatsResponse = {
  username: string | null;
  bestScore: number;
  bestTimeMs: number | null;
  totalCompleted: number;
  streak: number;
  lastDailyDate: string | null;
  totalGames: number;
};

export type DailyChallengeResponse = {
  date: string;
  seed: number;
  modifierName: string;
  modifierDescription: string;
  timeLimitSec: number;
  parTimeSec: number;
};
