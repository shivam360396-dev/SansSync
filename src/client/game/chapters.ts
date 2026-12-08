import type { ChapterId, LevelConfig, LevelObjective } from '../types';
import {
  BRIDGES as CH01_BRIDGES,
  EXIT_PORTAL as CH01_EXIT,
  GATES as CH01_GATES,
  LEVEL_BOUNDS as CH01_BOUNDS,
  OBJECTIVES as CH01_OBJECTIVES,
  PLATES as CH01_PLATES,
  PLAYER_SPAWN as CH01_SPAWN,
  STATIC_COLLIDERS as CH01_COLLIDERS,
} from './levelData';

export const CHAPTERS: Record<ChapterId, LevelConfig> = {
  ch01: {
    id: 'ch01',
    number: '01',
    title: 'CHRONO CITY',
    subtitle: 'The Last Signal',
    difficulty: 'Easy',
    description:
      'Explore the abandoned neon avenue and learn to cooperate with your Echo to restore city power.',
    introText:
      'Chrono City has lost its connection to the central power grid. Use your experimental time-recorder [E] to leave an Echo behind and unlock the Sector Gateways.',
    accentColor: '#00f0ff',
    spawn: CH01_SPAWN,
    bounds: CH01_BOUNDS,
    exitPortal: CH01_EXIT,
    maxEchoes: 1,
    plates: CH01_PLATES,
    gates: CH01_GATES,
    bridges: CH01_BRIDGES,
    staticColliders: CH01_COLLIDERS,
    objectives: CH01_OBJECTIVES,
  },

  ch02: {
    id: 'ch02',
    number: '02',
    title: 'THE FORGOTTEN LAB',
    subtitle: 'Sub-Zero Containment',
    difficulty: 'Medium',
    description:
      'Infiltrate the underground research facility, dodge timed laser barriers, and sync cryo-locks.',
    introText:
      'Beneath Chrono City lies the Forgotten Lab where the Echo device was built. Time your movement past active laser grids—contact resets you to your anchor.',
    accentColor: '#38bdf8',
    spawn: { x: 0, y: 0, z: 22 },
    bounds: { minX: -10, maxX: 10, minZ: -46, maxZ: 26 },
    exitPortal: { x: 0, y: 0, z: -41, radius: 2.2 },
    maxEchoes: 1,
    plates: [
      { id: 'lab-p1', label: 'LAB NODE 01', x: -5.2, z: 15, radius: 1.5, color: '#38bdf8' },
      { id: 'lab-p2', label: 'LAB NODE 02', x: 5.5, z: -4, radius: 1.5, color: '#38bdf8' },
      { id: 'lab-p3', label: 'CRYO LOCK A', x: -5.5, z: -26, radius: 1.5, color: '#22d3ee' },
      { id: 'lab-p4', label: 'CRYO LOCK B', x: 5.5, z: -26, radius: 1.5, color: '#38bdf8' },
    ],
    gates: [
      {
        id: 'lab-gate1',
        x: 0,
        z: 10,
        width: 4.8,
        height: 4.4,
        requiredPlateIds: ['lab-p1'],
        latchOpen: false,
      },
      {
        id: 'lab-gate2',
        x: 0,
        z: -12,
        width: 4.8,
        height: 4.4,
        requiredPlateIds: ['lab-p2'],
        latchOpen: false,
      },
      {
        id: 'lab-gate3',
        x: 0,
        z: -34,
        width: 5.2,
        height: 4.6,
        requiredPlateIds: ['lab-p3', 'lab-p4'],
        latchOpen: true,
      },
    ],
    bridges: [],
    lasers: [
      { id: 'laser-1', x: 0, z: 3, width: 19, periodSec: 4.0, dutyCycle: 0.48, phaseOffsetSec: 0 },
      { id: 'laser-2', x: 0, z: -20, width: 19, periodSec: 3.6, dutyCycle: 0.45, phaseOffsetSec: 1.5 },
    ],
    staticColliders: [
      // Wall 1 (Z = 10)
      { id: 'lab-w1-l', minX: -10.5, maxX: -2.4, minZ: 9.3, maxZ: 10.7 },
      { id: 'lab-w1-r', minX: 2.4, maxX: 10.5, minZ: 9.3, maxZ: 10.7 },
      { id: 'lab-g1-b', minX: -2.4, maxX: 2.4, minZ: 9.4, maxZ: 10.6, openWhenGateId: 'lab-gate1' },
      // Wall 2 (Z = -12)
      { id: 'lab-w2-l', minX: -10.5, maxX: -2.4, minZ: -12.7, maxZ: -11.3 },
      { id: 'lab-w2-r', minX: 2.4, maxX: 10.5, minZ: -12.7, maxZ: -11.3 },
      { id: 'lab-g2-b', minX: -2.4, maxX: 2.4, minZ: -12.6, maxZ: -11.4, openWhenGateId: 'lab-gate2' },
      // Wall 3 (Z = -34)
      { id: 'lab-w3-l', minX: -10.5, maxX: -2.6, minZ: -34.7, maxZ: -33.3 },
      { id: 'lab-w3-r', minX: 2.6, maxX: 10.5, minZ: -34.7, maxZ: -33.3 },
      { id: 'lab-g3-b', minX: -2.6, maxX: 2.6, minZ: -34.6, maxZ: -33.4, openWhenGateId: 'lab-gate3' },
      // Lab cryo pods / pillars
      { id: 'lab-pod-1', minX: -7.5, maxX: -5.9, minZ: -2.8, maxZ: -1.2 },
      { id: 'lab-pod-2', minX: 5.9, maxX: 7.5, minZ: 15.2, maxZ: 16.8 },
    ],
    objectives: [
      {
        id: 'lab-1',
        minZ: 10,
        maxZ: 28,
        title: 'CHAMBER 01 — CONTAINMENT ENTRY',
        hint: 'Record an Echo [E] on Lab Node 01 to hold Containment Gate 01 open.',
      },
      {
        id: 'lab-2',
        minZ: -12,
        maxZ: 10,
        title: 'CHAMBER 02 — LASER CORRIDOR',
        hint: 'Wait for the laser to cycle off, sprint past, and record an Echo on Lab Node 02.',
      },
      {
        id: 'lab-3',
        minZ: -34,
        maxZ: -12,
        title: 'CHAMBER 03 — CRYO SYNC VAULT',
        hint: 'Have your Echo hold Cryo Lock A while you cross the second laser to Cryo Lock B.',
      },
      {
        id: 'lab-4',
        minZ: -48,
        maxZ: -34,
        title: 'CHAMBER 04 — LAB EXTRACTION',
        hint: 'Step into the Extraction Portal to ascend toward the sky spires!',
      },
    ],
  },

  ch03: {
    id: 'ch03',
    number: '03',
    title: 'FRACTURED SKY',
    subtitle: 'Above the Cloudline',
    difficulty: 'Hard',
    description:
      'Leap across floating islands, ride moving platforms, and project energy bridges over the abyss.',
    introText:
      'High above the ruins, the sky array floats in fragments. Use [Space] to leap between islands, ride moving platforms, and project energy bridges with your Echo.',
    accentColor: '#34d399',
    spawn: { x: 0, y: 0, z: 22 },
    bounds: { minX: -11, maxX: 11, minZ: -56, maxZ: 27 },
    exitPortal: { x: 0, y: 0, z: -51, radius: 2.2 },
    maxEchoes: 1,
    hasVoidFall: true,
    plates: [
      { id: 'sky-p1', label: 'SKY EMITTER 01', x: -4.5, z: 3.5, radius: 1.5, color: '#34d399' },
      { id: 'sky-p2', label: 'SKY EMITTER 02', x: 5.0, z: -33.5, radius: 1.5, color: '#00f0ff' },
    ],
    gates: [],
    bridges: [
      { id: 'sky-b1', x: 0, z: -5.75, width: 4.4, length: 9.8, requiredPlateId: 'sky-p1' },
      { id: 'sky-b2', x: 0, z: -42.75, width: 4.4, length: 7.8, requiredPlateId: 'sky-p2' },
    ],
    islands: [
      { id: 'isl-1', minX: -6, maxX: 6, minZ: 16, maxZ: 26, y: 0 },
      { id: 'isl-step1', minX: -2.6, maxX: 2.6, minZ: 10, maxZ: 14, y: 0 },
      { id: 'isl-2', minX: -7, maxX: 7, minZ: -1, maxZ: 8, y: 0 },
      { id: 'isl-3', minX: -7, maxX: 7, minZ: -20, maxZ: -10.5, y: 0 },
      { id: 'isl-4', minX: -8, maxX: 8, minZ: -39, maxZ: -29, y: 0 },
      { id: 'isl-5', minX: -6, maxX: 6, minZ: -55, maxZ: -46.5, y: 0 },
    ],
    movingPlatforms: [
      {
        id: 'sky-plat1',
        baseX: 0,
        baseY: 0,
        baseZ: -24.5,
        width: 4.6,
        depth: 4.6,
        ampX: 0,
        ampZ: 2.3,
        speed: 1.15,
        phaseOffset: 0,
      },
    ],
    staticColliders: [
      { id: 'sky-p-l', minX: -6.2, maxX: -4.8, minZ: -16.2, maxZ: -14.8 },
      { id: 'sky-p-r', minX: 4.8, maxX: 6.2, minZ: -16.2, maxZ: -14.8 },
    ],
    objectives: [
      {
        id: 'sky-1',
        minZ: 9,
        maxZ: 27,
        title: 'ISLAND 01 — CLOUD APPROACH',
        hint: 'Use [Space] to jump across the floating stepping stone onto Island 02.',
      },
      {
        id: 'sky-2',
        minZ: -10.5,
        maxZ: 9,
        title: 'ISLAND 02 — BRIDGE PROJECTOR',
        hint: 'Record an Echo [E] on Sky Emitter 01, then sprint across the Energy Bridge.',
      },
      {
        id: 'sky-3',
        minZ: -29,
        maxZ: -10.5,
        title: 'ISLAND 03 — DRIFTING PLATFORM',
        hint: 'Hop onto the moving sky platform when it docks, then jump onto Island 04.',
      },
      {
        id: 'sky-4',
        minZ: -56,
        maxZ: -29,
        title: 'ISLAND 04 — SKY CITADEL',
        hint: 'Record an Echo on Sky Emitter 02, cross the final Energy Bridge, and enter the Portal!',
      },
    ],
  },

  ch04: {
    id: 'ch04',
    number: '04',
    title: 'THE FINAL LOOP',
    subtitle: 'Origin of the Signal',
    difficulty: 'Very Hard',
    description:
      'Command up to TWO simultaneous Echoes inside the Central Reactor to end the time loop forever.',
    introText:
      'You have reached the Origin Reactor. Here your device supports TWO active Echoes at once—each [E] recording adds a new Echo so three timelines can synchronize.',
    accentColor: '#f43f5e',
    spawn: { x: 0, y: 0, z: 24 },
    bounds: { minX: -12.5, maxX: 12.5, minZ: -52, maxZ: 28 },
    exitPortal: { x: 0, y: 0, z: -44, radius: 2.4 },
    maxEchoes: 2,
    plates: [
      { id: 'fin-p1', label: 'OUTER LOCK W', x: -6.5, z: 13, radius: 1.5, color: '#f43f5e' },
      { id: 'fin-p2', label: 'OUTER LOCK E', x: 6.5, z: 13, radius: 1.5, color: '#00f0ff' },
      { id: 'fin-core-w', label: 'CORE NODE W', x: -8.5, z: -15, radius: 1.5, color: '#f43f5e' },
      { id: 'fin-core-e', label: 'CORE NODE E', x: 8.5, z: -15, radius: 1.5, color: '#00f0ff' },
      { id: 'fin-core-n', label: 'MASTER OVERRIDE', x: 0, z: -29, radius: 1.6, color: '#f59e0b' },
    ],
    gates: [
      {
        id: 'fin-gate1',
        x: 0,
        z: 4,
        width: 5.4,
        height: 4.6,
        requiredPlateIds: ['fin-p1', 'fin-p2'],
        latchOpen: true,
      },
      {
        id: 'fin-gate2',
        x: 0,
        z: -34,
        width: 5.8,
        height: 4.8,
        requiredPlateIds: ['fin-core-w', 'fin-core-e', 'fin-core-n'],
        latchOpen: true,
      },
    ],
    bridges: [],
    lasers: [
      { id: 'fin-laser-1', x: 0, z: -6, width: 24, periodSec: 4.2, dutyCycle: 0.42, phaseOffsetSec: 0 },
      { id: 'fin-laser-2', x: 0, z: -24, width: 24, periodSec: 3.8, dutyCycle: 0.42, phaseOffsetSec: 1.8 },
    ],
    staticColliders: [
      // Wall 1 (Z = 4)
      { id: 'fin-w1-l', minX: -13, maxX: -2.7, minZ: 3.3, maxZ: 4.7 },
      { id: 'fin-w1-r', minX: 2.7, maxX: 13, minZ: 3.3, maxZ: 4.7 },
      { id: 'fin-g1-b', minX: -2.7, maxX: 2.7, minZ: 3.4, maxZ: 4.6, openWhenGateId: 'fin-gate1' },
      // Central Reactor Core Housing
      { id: 'fin-reactor-core', minX: -3.2, maxX: 3.2, minZ: -18.2, maxZ: -11.8 },
      // Wall 2 (Z = -34)
      { id: 'fin-w2-l', minX: -13, maxX: -2.9, minZ: -34.7, maxZ: -33.3 },
      { id: 'fin-w2-r', minX: 2.9, maxX: 13, minZ: -34.7, maxZ: -33.3 },
      { id: 'fin-g2-b', minX: -2.9, maxX: 2.9, minZ: -34.6, maxZ: -33.4, openWhenGateId: 'fin-gate2' },
    ],
    objectives: [
      {
        id: 'fin-1',
        minZ: 4,
        maxZ: 28,
        title: 'SECTOR 01 — OUTER REACTOR',
        hint: 'Record Echo 1 on Outer Lock W, then step onto Outer Lock E to unlock Reactor Gate 01.',
      },
      {
        id: 'fin-2',
        minZ: -34,
        maxZ: 4,
        title: 'SECTOR 02 — DUAL ECHO CORE',
        hint: 'Place Echo 1 on Core Node W, Echo 2 on Core Node E, then sprint to Master Override!',
      },
      {
        id: 'fin-3',
        minZ: -54,
        maxZ: -34,
        title: 'SECTOR 03 — THE FINAL GATEWAY',
        hint: 'Enter the Origin Portal to break the time loop and complete SansSync!',
      },
    ],
  },
};

export const CHAPTER_LIST: LevelConfig[] = [
  CHAPTERS.ch01,
  CHAPTERS.ch02,
  CHAPTERS.ch03,
  CHAPTERS.ch04,
];

export const getChapterObjectiveForZ = (level: LevelConfig, z: number): LevelObjective => {
  for (const obj of level.objectives) {
    if (z >= obj.minZ && z <= obj.maxZ) return obj;
  }
  return level.objectives[0]!;
};
