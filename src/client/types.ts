export type WorldThemeId = 'chrono' | 'temple' | 'void';

export type GameScreen = 'menu' | 'playing' | 'paused' | 'won';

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

export type RecordedFrame = {
  t: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
  anim: AnimState;
};

export type EchoPlaybackState = {
  frames: RecordedFrame[];
  startAnchor: Vec3;
  duration: number;
  lingerDuration: number;
};

export type LevelObjective = {
  id: string;
  minZ: number;
  maxZ: number;
  title: string;
  hint: string;
};
