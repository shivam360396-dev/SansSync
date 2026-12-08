import type { ChapterId } from '../shared/api';

export type { ChapterId };

export type WorldThemeId = 'chrono' | 'temple' | 'void';

export type GameScreen = 'menu' | 'intro' | 'playing' | 'paused' | 'won';

export type LoopPhase = 'idle' | 'recording' | 'replaying';

export type AnimState = 'idle' | 'walk' | 'run' | 'jump' | 'interact' | 'victory';

export type Vec3 = {
  x: number;
  y: number;
  z: number;
};

export type AABBCollider = {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional dynamic gate/chasm id that disables this blocker when open */
  openWhenGateId?: string;
  openWhenBridgeId?: string;
};

export type PlateDef = {
  id: string;
  label: string;
  x: number;
  z: number;
  y?: number;
  radius: number;
  color: string;
};

export type GateDef = {
  id: string;
  x: number;
  z: number;
  width: number;
  height: number;
  requiredPlateIds: string[];
  /** If true, once all required plates are active simultaneously, the gate stays open */
  latchOpen?: boolean;
};

export type BridgeDef = {
  id: string;
  x: number;
  z: number;
  width: number;
  length: number;
  requiredPlateId: string;
};

export type LaserBarrierDef = {
  id: string;
  x: number;
  z: number;
  width: number;
  /** Cycle period in seconds */
  periodSec: number;
  /** Fraction of cycle [0..1] when laser is active */
  dutyCycle: number;
  /** Phase offset in seconds */
  phaseOffsetSec?: number;
};

export type MovingPlatformDef = {
  id: string;
  baseX: number;
  baseY: number;
  baseZ: number;
  width: number;
  depth: number;
  ampX: number;
  ampZ: number;
  speed: number;
  phaseOffset?: number;
};

export type WalkableIslandDef = {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y: number;
};

export type RecordedFrame = {
  t: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
  anim: AnimState;
};

export type EchoPlaybackState = {
  id: number;
  frames: RecordedFrame[];
  startAnchor: Vec3;
  duration: number;
  lingerDuration: number;
  elapsed: number;
};

export type LevelObjective = {
  id: string;
  minZ: number;
  maxZ: number;
  title: string;
  hint: string;
};

export type ChapterDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Very Hard';

export type LevelConfig = {
  id: ChapterId;
  number: string;
  title: string;
  subtitle: string;
  difficulty: ChapterDifficulty;
  description: string;
  introText: string;
  accentColor: string;
  spawn: Vec3;
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  exitPortal: {
    x: number;
    y?: number;
    z: number;
    radius: number;
  };
  maxEchoes: number;
  hasVoidFall?: boolean;
  plates: PlateDef[];
  gates: GateDef[];
  bridges: BridgeDef[];
  staticColliders: AABBCollider[];
  lasers?: LaserBarrierDef[];
  islands?: WalkableIslandDef[];
  movingPlatforms?: MovingPlatformDef[];
  objectives: LevelObjective[];
};
