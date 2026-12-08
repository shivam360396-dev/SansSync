import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  ChapterId,
  ChapterProgress,
  DailyChallengeResponse,
  LeaderboardEntry,
  LeaderboardResponse,
  PlayerStatsResponse,
  ScoreSubmissionRequest,
  ScoreSubmissionResponse,
} from '../../shared/api';

const CHAPTER_ORDER: ChapterId[] = ['ch01', 'ch02', 'ch03', 'ch04'];

const isValidChapterId = (val: unknown): val is ChapterId =>
  val === 'ch01' || val === 'ch02' || val === 'ch03' || val === 'ch04';

const todayString = (): string => new Date().toISOString().slice(0, 10);

const weekString = (): string => {
  const d = new Date();
  const oneJan = new Date(d.getFullYear(), 0, 1);
  const days = Math.floor((d.getTime() - oneJan.getTime()) / 86400000);
  const week = Math.ceil((d.getDay() + 1 + days) / 7);
  return `${d.getFullYear()}-W${week.toString().padStart(2, '0')}`;
};

const computeDeterministicSeed = (dateStr: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const DAILY_MODIFIERS = [
  {
    name: 'CHRONO SURGE',
    description: 'Standard energy network calibration. Par time: 90s.',
    timeLimitSec: 180,
    parTimeSec: 90,
  },
  {
    name: 'SIGNAL OVERLOAD',
    description: 'High-efficiency run required. Minimize Echoes for bonus points.',
    timeLimitSec: 150,
    parTimeSec: 75,
  },
  {
    name: 'PHASE DRIFT',
    description: 'Extended loop window. Focus on clean single-attempt execution.',
    timeLimitSec: 210,
    parTimeSec: 100,
  },
] as const;

export const calculateAuthoritativeScore = (
  timeMs: number,
  attempts: number,
  echoCount: number
): number => {
  const seconds = timeMs / 1000;
  const timePenalty = Math.floor(seconds * 25);
  const attemptPenalty = Math.max(0, attempts - 1) * 350;
  const echoPenalty = Math.max(0, echoCount - 2) * 150;
  return Math.max(500, Math.min(10000, 10000 - timePenalty - attemptPenalty - echoPenalty));
};

const extractChapterProgress = (
  existing: Record<string, string> | undefined
): {
  unlockedChapters: ChapterId[];
  chapterProgress: Record<ChapterId, ChapterProgress>;
} => {
  const ch01Score = existing?.bestScore ? parseInt(existing.bestScore, 10) : 0;
  const ch01TimeRaw = existing?.bestTime ? parseInt(existing.bestTime, 10) : NaN;
  const ch01Completed =
    existing?.ch01_completed === '1' ||
    (Number.isFinite(ch01Score) && ch01Score > 0);

  const readChapter = (id: ChapterId): ChapterProgress => {
    if (id === 'ch01') {
      return {
        completed: ch01Completed,
        bestScore: Number.isFinite(ch01Score) ? ch01Score : 0,
        bestTimeMs:
          Number.isFinite(ch01TimeRaw) && ch01TimeRaw < Number.MAX_SAFE_INTEGER
            ? ch01TimeRaw
            : null,
      };
    }
    const completed = existing?.[`${id}_completed`] === '1';
    const score = existing?.[`${id}_bestScore`]
      ? parseInt(existing[`${id}_bestScore`]!, 10)
      : 0;
    const timeRaw = existing?.[`${id}_bestTime`]
      ? parseInt(existing[`${id}_bestTime`]!, 10)
      : NaN;
    return {
      completed,
      bestScore: Number.isFinite(score) ? score : 0,
      bestTimeMs:
        Number.isFinite(timeRaw) && timeRaw < Number.MAX_SAFE_INTEGER ? timeRaw : null,
    };
  };

  const chapterProgress: Record<ChapterId, ChapterProgress> = {
    ch01: readChapter('ch01'),
    ch02: readChapter('ch02'),
    ch03: readChapter('ch03'),
    ch04: readChapter('ch04'),
  };

  const unlockedChapters: ChapterId[] = ['ch01'];
  if (chapterProgress.ch01.completed) unlockedChapters.push('ch02');
  if (chapterProgress.ch02.completed) unlockedChapters.push('ch03');
  if (chapterProgress.ch03.completed) unlockedChapters.push('ch04');

  return { unlockedChapters, chapterProgress };
};

export const score = new Hono();

score.post('/submit', async (c) => {
  try {
    const username = await reddit.getCurrentUsername();
    const userId = context.userId;
    const playerIdentity = username ?? userId;
    if (!playerIdentity) {
      return c.json({ status: 'error', message: 'Unauthenticated Reddit user' }, 401);
    }

    const body = (await c.req.json()) as Partial<ScoreSubmissionRequest>;
    const { runId, timeMs, attempts, echoCount, isDaily, challengeDate } = body;
    const chapterId: ChapterId = isValidChapterId(body.chapterId) ? body.chapterId : 'ch01';

    if (typeof runId !== 'string' || runId.trim().length < 6 || runId.length > 80) {
      return c.json({ status: 'error', message: 'Invalid run identifier' }, 400);
    }
    if (
      typeof timeMs !== 'number' ||
      !Number.isFinite(timeMs) ||
      timeMs < 3000 ||
      timeMs > 3600000
    ) {
      return c.json({ status: 'error', message: 'Invalid completion time' }, 400);
    }
    if (
      typeof attempts !== 'number' ||
      !Number.isInteger(attempts) ||
      attempts < 1 ||
      attempts > 500
    ) {
      return c.json({ status: 'error', message: 'Invalid attempts count' }, 400);
    }
    if (
      typeof echoCount !== 'number' ||
      !Number.isInteger(echoCount) ||
      echoCount < 0 ||
      echoCount > 500
    ) {
      return c.json({ status: 'error', message: 'Invalid echo count' }, 400);
    }

    const today = todayString();
    if (isDaily && challengeDate !== today) {
      return c.json({ status: 'error', message: 'Stale challenge date' }, 400);
    }

    const runLockKey = `run:${playerIdentity}:${runId}`;
    const alreadyProcessed = await redis.get(runLockKey);

    const computedScore = calculateAuthoritativeScore(timeMs, attempts, echoCount);

    const playerKey = `player:${playerIdentity}`;
    const dailyKey = `leaderboard:daily:${today}`;
    const globalKey = 'leaderboard:global';
    const weeklyKey = `leaderboard:weekly:${weekString()}`;
    const chapterKey = `leaderboard:chapter:${chapterId}`;

    const existing = await redis.hGetAll(playerKey);
    const { unlockedChapters: prevUnlocked, chapterProgress } = extractChapterProgress(existing);

    const lastDaily = existing?.lastDailyDate ?? '';
    const totalGames = existing?.totalGames ? parseInt(existing.totalGames, 10) : 0;
    const streak = existing?.streak ? parseInt(existing.streak, 10) : 0;
    const totalCompleted = existing?.totalCompleted ? parseInt(existing.totalCompleted, 10) : 0;

    const currentChapterStats = chapterProgress[chapterId];
    const prevChapterBest = currentChapterStats.bestScore;
    const prevChapterBestTime = currentChapterStats.bestTimeMs ?? Number.MAX_SAFE_INTEGER;

    if (alreadyProcessed) {
      return c.json<ScoreSubmissionResponse>({
        status: 'ok',
        player: playerIdentity,
        chapterId,
        score: computedScore,
        newBestScore: prevChapterBest,
        newBestTime: prevChapterBestTime === Number.MAX_SAFE_INTEGER ? timeMs : prevChapterBestTime,
        totalGames,
        streak,
        totalCompleted,
        unlockedChapters: prevUnlocked,
        message: 'Run score already recorded.',
      });
    }

    if (isDaily && lastDaily === today) {
      return c.json<ScoreSubmissionResponse>(
        {
          status: 'ok',
          player: playerIdentity,
          chapterId,
          score: computedScore,
          newBestScore: prevChapterBest,
          newBestTime: prevChapterBestTime === Number.MAX_SAFE_INTEGER ? timeMs : prevChapterBestTime,
          totalGames,
          streak,
          totalCompleted,
          unlockedChapters: prevUnlocked,
          alreadySubmittedDaily: true,
          message: 'Daily challenge already recorded for today.',
        },
        200
      );
    }

    let newChapterBestScore = prevChapterBest;
    let newChapterBestTime = prevChapterBestTime;
    if (
      computedScore > prevChapterBest ||
      (computedScore === prevChapterBest && timeMs < prevChapterBestTime)
    ) {
      newChapterBestScore = computedScore;
      newChapterBestTime = timeMs;
    }

    let newStreak = streak;
    let updatedLastDaily = lastDaily;
    if (isDaily) {
      const yesterdayDate = new Date(today);
      yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
      const yesterdayStr = yesterdayDate.toISOString().slice(0, 10);
      newStreak = lastDaily === yesterdayStr ? streak + 1 : 1;
      updatedLastDaily = today;
    }

    const updatedHash: Record<string, string> = {
      username: playerIdentity,
      userId: userId ?? '',
      totalCompleted: (totalCompleted + 1).toString(),
      streak: newStreak.toString(),
      lastDailyDate: updatedLastDaily,
      totalGames: (totalGames + 1).toString(),
      updatedAt: new Date().toISOString(),
      [`${chapterId}_completed`]: '1',
      [`${chapterId}_bestScore`]: newChapterBestScore.toString(),
      [`${chapterId}_bestTime`]: newChapterBestTime.toString(),
    };

    // Preserve Chapter 01 fields as primary bestScore/bestTime without overwriting from Ch02-04
    if (chapterId === 'ch01') {
      updatedHash.bestScore = newChapterBestScore.toString();
      updatedHash.bestTime = newChapterBestTime.toString();
    }

    await Promise.all([
      redis.set(runLockKey, '1', { expiration: new Date(Date.now() + 86400000) }),
      redis.hSet(playerKey, updatedHash),
    ]);

    const leaderboardUpdates: Promise<number>[] = [
      redis.zAdd(chapterKey, { member: playerIdentity, score: newChapterBestScore }),
    ];

    if (chapterId === 'ch01') {
      leaderboardUpdates.push(
        redis.zAdd(globalKey, { member: playerIdentity, score: newChapterBestScore }),
        redis.zAdd(weeklyKey, {
          member: playerIdentity,
          score: Math.max(computedScore, prevChapterBest),
        })
      );
    }
    if (isDaily) {
      leaderboardUpdates.push(
        redis.zAdd(dailyKey, { member: playerIdentity, score: computedScore })
      );
    }
    await Promise.all(leaderboardUpdates);

    const nextIdx = CHAPTER_ORDER.indexOf(chapterId) + 1;
    const candidateUnlock = nextIdx < CHAPTER_ORDER.length ? CHAPTER_ORDER[nextIdx] : undefined;
    const newlyUnlockedChapter =
      candidateUnlock && !prevUnlocked.includes(candidateUnlock) ? candidateUnlock : undefined;
    const unlockedChapters =
      newlyUnlockedChapter && !prevUnlocked.includes(newlyUnlockedChapter)
        ? [...prevUnlocked, newlyUnlockedChapter]
        : prevUnlocked;

    const response: ScoreSubmissionResponse = {
      status: 'ok',
      player: playerIdentity,
      chapterId,
      score: computedScore,
      newBestScore: newChapterBestScore,
      newBestTime: newChapterBestTime,
      totalGames: totalGames + 1,
      streak: newStreak,
      totalCompleted: totalCompleted + 1,
      unlockedChapters,
      newlyUnlockedChapter,
    };
    return c.json(response);
  } catch (err) {
    console.error('Score submit error:', err);
    return c.json({ status: 'error', message: 'Failed to save score' }, 500);
  }
});

score.get('/stats', async (c) => {
  try {
    const username = await reddit.getCurrentUsername();
    const playerIdentity = username ?? context.userId;
    if (!playerIdentity) {
      return c.json<PlayerStatsResponse>({
        username: null,
        bestScore: 0,
        bestTimeMs: null,
        totalCompleted: 0,
        streak: 0,
        lastDailyDate: null,
        totalGames: 0,
        unlockedChapters: ['ch01'],
        chapterProgress: {
          ch01: { completed: false, bestScore: 0, bestTimeMs: null },
          ch02: { completed: false, bestScore: 0, bestTimeMs: null },
          ch03: { completed: false, bestScore: 0, bestTimeMs: null },
          ch04: { completed: false, bestScore: 0, bestTimeMs: null },
        },
      });
    }

    const existing = await redis.hGetAll(`player:${playerIdentity}`);
    const { unlockedChapters, chapterProgress } = extractChapterProgress(existing);
    return c.json<PlayerStatsResponse>({
      username: playerIdentity,
      bestScore: chapterProgress.ch01.bestScore,
      bestTimeMs: chapterProgress.ch01.bestTimeMs,
      totalCompleted: existing?.totalCompleted ? parseInt(existing.totalCompleted, 10) : 0,
      streak: existing?.streak ? parseInt(existing.streak, 10) : 0,
      lastDailyDate: existing?.lastDailyDate || null,
      totalGames: existing?.totalGames ? parseInt(existing.totalGames, 10) : 0,
      unlockedChapters,
      chapterProgress,
    });
  } catch (err) {
    console.error('Stats fetch error:', err);
    return c.json({ status: 'error', message: 'Failed to load player stats' }, 500);
  }
});

function parsePagination(query: (name: string) => string | undefined) {
  const limitRaw = parseInt(query('limit') ?? '20', 10);
  const offsetRaw = parseInt(query('offset') ?? '0', 10);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 100) : 20;
  const offset = Number.isFinite(offsetRaw) ? Math.max(offsetRaw, 0) : 0;
  return { limit, offset };
}

async function fetchLeaderboard(
  setKey: string,
  limit: number,
  offset: number,
  timeField = 'bestTime'
): Promise<LeaderboardResponse> {
  const [items, total, username] = await Promise.all([
    redis.zRange(setKey, offset, offset + limit - 1, { by: 'rank', reverse: true }),
    redis.zCard(setKey),
    reddit.getCurrentUsername(),
  ]);

  const playerIdentity = username ?? context.userId;

  const playerHashes = await Promise.all(
    items.map((item) =>
      redis.hGetAll(`player:${item.member}`).catch(() => ({} as Record<string, string>))
    )
  );

  const entries: LeaderboardEntry[] = items.map((item, idx) => {
    const rawStr = playerHashes[idx]?.[timeField] ?? playerHashes[idx]?.bestTime;
    const rawTime = rawStr ? parseInt(rawStr, 10) : NaN;
    return {
      rank: offset + idx + 1,
      username: item.member,
      score: item.score,
      bestTimeMs: Number.isFinite(rawTime) && rawTime < Number.MAX_SAFE_INTEGER ? rawTime : null,
    };
  });

  let currentPlayerRank: number | null = null;
  let currentPlayerScore: number | null = null;

  if (playerIdentity) {
    const [ascRank, playerScore] = await Promise.all([
      redis.zRank(setKey, playerIdentity),
      redis.zScore(setKey, playerIdentity),
    ]);
    if (ascRank !== undefined && total > 0) {
      currentPlayerRank = total - ascRank;
    }
    if (playerScore !== undefined) {
      currentPlayerScore = playerScore;
    }
  }

  return {
    entries,
    offset,
    limit,
    total,
    currentPlayerRank,
    currentPlayerScore,
  };
}

score.get('/leaderboard/global', async (c) => {
  try {
    const { limit, offset } = parsePagination((k) => c.req.query(k));
    const data = await fetchLeaderboard('leaderboard:global', limit, offset);
    return c.json(data);
  } catch (err) {
    console.error('Global leaderboard error:', err);
    return c.json({ status: 'error', message: 'Failed to load global leaderboard' }, 500);
  }
});

score.get('/leaderboard/daily', async (c) => {
  try {
    const { limit, offset } = parsePagination((k) => c.req.query(k));
    const data = await fetchLeaderboard(`leaderboard:daily:${todayString()}`, limit, offset);
    return c.json(data);
  } catch (err) {
    console.error('Daily leaderboard error:', err);
    return c.json({ status: 'error', message: 'Failed to load daily leaderboard' }, 500);
  }
});

score.get('/leaderboard/weekly', async (c) => {
  try {
    const { limit, offset } = parsePagination((k) => c.req.query(k));
    const data = await fetchLeaderboard(`leaderboard:weekly:${weekString()}`, limit, offset);
    return c.json(data);
  } catch (err) {
    console.error('Weekly leaderboard error:', err);
    return c.json({ status: 'error', message: 'Failed to load weekly leaderboard' }, 500);
  }
});

score.get('/leaderboard/chapter/:chapterId', async (c) => {
  try {
    const rawId = c.req.param('chapterId');
    const chapterId: ChapterId = isValidChapterId(rawId) ? rawId : 'ch01';
    const { limit, offset } = parsePagination((k) => c.req.query(k));
    const timeField = chapterId === 'ch01' ? 'bestTime' : `${chapterId}_bestTime`;
    const data = await fetchLeaderboard(
      `leaderboard:chapter:${chapterId}`,
      limit,
      offset,
      timeField
    );
    return c.json(data);
  } catch (err) {
    console.error('Chapter leaderboard error:', err);
    return c.json({ status: 'error', message: 'Failed to load chapter leaderboard' }, 500);
  }
});

score.get('/challenge/today', async (c) => {
  const today = todayString();
  const seed = computeDeterministicSeed(today);
  const modifier = DAILY_MODIFIERS[seed % DAILY_MODIFIERS.length]!;
  const response: DailyChallengeResponse = {
    date: today,
    seed,
    modifierName: modifier.name,
    modifierDescription: modifier.description,
    timeLimitSec: modifier.timeLimitSec,
    parTimeSec: modifier.parTimeSec,
  };
  return c.json(response);
});
