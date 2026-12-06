import type {
  AABBCollider,
  BridgeDef,
  GateDef,
  LevelObjective,
  PlateDef,
  Vec3,
} from '../types';

export const PLAYER_SPAWN: Vec3 = { x: 0, y: 0, z: 24 };
export const PLAYER_RADIUS = 0.45;
export const EXIT_PORTAL = { x: 0, z: -45, radius: 2.2 };

export const LEVEL_BOUNDS = {
  minX: -11.5,
  maxX: 11.5,
  minZ: -51.5,
  maxZ: 28.5,
};

export const PLATES: PlateDef[] = [
  {
    id: 'plate1',
    label: 'NODE A-01',
    x: -5.5,
    z: 9.5,
    radius: 1.5,
    color: '#00f0ff',
  },
  {
    id: 'plate2',
    label: 'BRIDGE EMITTER',
    x: 5.5,
    z: -0.5,
    radius: 1.5,
    color: '#00f0ff',
  },
  {
    id: 'plate3',
    label: 'SYNC NODE L',
    x: -6.0,
    z: -24.5,
    radius: 1.5,
    color: '#a855f7',
  },
  {
    id: 'plate4',
    label: 'SYNC NODE R',
    x: 6.0,
    z: -24.5,
    radius: 1.5,
    color: '#00f0ff',
  },
];

export const GATES: GateDef[] = [
  {
    id: 'gate1',
    x: 0,
    z: 4,
    width: 5.2,
    height: 4.5,
    requiredPlateIds: ['plate1'],
    latchOpen: false,
  },
  {
    id: 'gate2',
    x: 0,
    z: -34,
    width: 5.6,
    height: 4.8,
    requiredPlateIds: ['plate3', 'plate4'],
    latchOpen: true,
  },
];

export const BRIDGES: BridgeDef[] = [
  {
    id: 'bridge1',
    x: 0,
    z: -8,
    width: 4.8,
    length: 8.2,
    requiredPlateId: 'plate2',
  },
];

export const STATIC_COLLIDERS: AABBCollider[] = [
  // Security Wall 1 (Z = 4)
  { id: 'wall1-left', minX: -12, maxX: -2.6, minZ: 3.3, maxZ: 4.7 },
  { id: 'wall1-right', minX: 2.6, maxX: 12, minZ: 3.3, maxZ: 4.7 },
  { id: 'gate1-blocker', minX: -2.6, maxX: 2.6, minZ: 3.4, maxZ: 4.6, openWhenGateId: 'gate1' },

  // Chasm / Broken Bridge (Z = -12 to -4)
  { id: 'chasm-left', minX: -12, maxX: -2.4, minZ: -12.1, maxZ: -3.9 },
  { id: 'chasm-right', minX: 2.4, maxX: 12, minZ: -12.1, maxZ: -3.9 },
  {
    id: 'bridge1-blocker',
    minX: -2.4,
    maxX: 2.4,
    minZ: -12.1,
    maxZ: -3.9,
    openWhenBridgeId: 'bridge1',
  },

  // Security Wall 2 (Z = -34)
  { id: 'wall2-left', minX: -12, maxX: -2.8, minZ: -34.7, maxZ: -33.3 },
  { id: 'wall2-right', minX: 2.8, maxX: 12, minZ: -34.7, maxZ: -33.3 },
  { id: 'gate2-blocker', minX: -2.8, maxX: 2.8, minZ: -34.6, maxZ: -33.4, openWhenGateId: 'gate2' },

  // Architectural pillars for depth & cover
  { id: 'pillar-a1-l', minX: -8.6, maxX: -7.0, minZ: 18.2, maxZ: 19.8 },
  { id: 'pillar-a1-r', minX: 7.0, maxX: 8.6, minZ: 18.2, maxZ: 19.8 },
  { id: 'pillar-a4-l', minX: -9.6, maxX: -8.0, minZ: -20.8, maxZ: -19.2 },
  { id: 'pillar-a4-r', minX: 8.0, maxX: 9.6, minZ: -20.8, maxZ: -19.2 },
  { id: 'pillar-exit-l', minX: -6.8, maxX: -5.2, minZ: -45.8, maxZ: -44.2 },
  { id: 'pillar-exit-r', minX: 5.2, maxX: 6.8, minZ: -45.8, maxZ: -44.2 },
];

export const OBJECTIVES: LevelObjective[] = [
  {
    id: 'area1',
    minZ: 15,
    maxZ: 30,
    title: 'AREA 1 — ARRIVAL PLAZA',
    hint: 'Use WASD or Arrow Keys to move North along the avenue toward Sector Gate 01.',
  },
  {
    id: 'area2',
    minZ: 4,
    maxZ: 15,
    title: 'AREA 2 — THE FIRST SWITCH',
    hint: 'Press [E] to Record, step onto Node A-01, then press [E] again so your Echo holds Gate 01 open.',
  },
  {
    id: 'area3',
    minZ: -14,
    maxZ: 4,
    title: 'AREA 3 — THE BROKEN BRIDGE',
    hint: 'Record yourself holding the Bridge Emitter, then sprint [Shift] across the Energy Bridge before it fades.',
  },
  {
    id: 'area4',
    minZ: -34,
    maxZ: -14,
    title: 'AREA 4 — THE ENERGY GATE',
    hint: 'Have your Echo hold Sync Node L while you stand on Sync Node R to permanently unlock the Central Gateway.',
  },
  {
    id: 'area5',
    minZ: -55,
    maxZ: -34,
    title: 'AREA 5 — CENTRAL GATEWAY',
    hint: 'Enter the Central Gateway Portal to restore the city signal!',
  },
];

export const getObjectiveForZ = (z: number): LevelObjective => {
  for (const obj of OBJECTIVES) {
    if (z >= obj.minZ && z <= obj.maxZ) return obj;
  }
  return OBJECTIVES[0]!;
};
