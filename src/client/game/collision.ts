import type {
  AABBCollider,
  LaserBarrierDef,
  MovingPlatformDef,
  Vec3,
  WalkableIslandDef,
} from '../types';
import { LEVEL_BOUNDS, PLAYER_RADIUS } from './levelData';

export type Bounds2D = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

export const resolveCircleAABBCollision = (
  x: number,
  z: number,
  radius: number,
  colliders: AABBCollider[],
  openGates: Set<string>,
  activeBridges: Set<string>,
  bounds: Bounds2D = LEVEL_BOUNDS
): { x: number; z: number } => {
  let nx = Math.max(bounds.minX + radius, Math.min(bounds.maxX - radius, x));
  let nz = Math.max(bounds.minZ + radius, Math.min(bounds.maxZ - radius, z));

  for (const box of colliders) {
    if (box.openWhenGateId && openGates.has(box.openWhenGateId)) continue;
    if (box.openWhenBridgeId && activeBridges.has(box.openWhenBridgeId)) continue;

    const closestX = Math.max(box.minX, Math.min(nx, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(nz, box.maxZ));

    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      if (distSq > 0.000001) {
        const dist = Math.sqrt(distSq);
        const overlap = radius - dist;
        nx += (dx / dist) * overlap;
        nz += (dz / dist) * overlap;
      } else {
        const penLeft = Math.abs(nx - box.minX);
        const penRight = Math.abs(box.maxX - nx);
        const penTop = Math.abs(nz - box.minZ);
        const penBottom = Math.abs(box.maxZ - nz);
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);

        if (minPen === penLeft) nx = box.minX - radius;
        else if (minPen === penRight) nx = box.maxX + radius;
        else if (minPen === penTop) nz = box.minZ - radius;
        else nz = box.maxZ + radius;
      }
    }
  }

  return { x: nx, z: nz };
};

export const movePlayerWithCollision = (
  current: Vec3,
  dx: number,
  dz: number,
  colliders: AABBCollider[],
  openGates: Set<string>,
  activeBridges: Set<string>,
  bounds: Bounds2D = LEVEL_BOUNDS
): Vec3 => {
  const resolved = resolveCircleAABBCollision(
    current.x + dx,
    current.z + dz,
    PLAYER_RADIUS,
    colliders,
    openGates,
    activeBridges,
    bounds
  );
  return { x: resolved.x, y: current.y, z: resolved.z };
};

export const isPointInCircle = (
  px: number,
  pz: number,
  cx: number,
  cz: number,
  radius: number
): boolean => {
  const dx = px - cx;
  const dz = pz - cz;
  return dx * dx + dz * dz <= radius * radius;
};

export const isLaserActiveAtTime = (laser: LaserBarrierDef, timeSec: number): boolean => {
  const phase = ((timeSec + (laser.phaseOffsetSec ?? 0)) % laser.periodSec) / laser.periodSec;
  return phase < laser.dutyCycle;
};

export const getMovingPlatformPosition = (
  plat: MovingPlatformDef,
  timeSec: number
): { x: number; y: number; z: number } => {
  const angle = timeSec * plat.speed + (plat.phaseOffset ?? 0);
  return {
    x: plat.baseX + Math.sin(angle) * plat.ampX,
    y: plat.baseY,
    z: plat.baseZ + Math.sin(angle) * plat.ampZ,
  };
};

export const getSupportGroundHeight = (
  x: number,
  z: number,
  islands: WalkableIslandDef[] | undefined,
  movingPlatforms: MovingPlatformDef[] | undefined,
  bridges: { x: number; z: number; width: number; length: number; id: string }[],
  activeBridges: Set<string>,
  timeSec: number
): { groundY: number | null; platformDeltaX: number; platformDeltaZ: number } => {
  // If no island list is defined, the chapter has a continuous floor at y=0
  if (!islands) {
    return { groundY: 0, platformDeltaX: 0, platformDeltaZ: 0 };
  }

  for (const isl of islands) {
    if (x >= isl.minX - 0.25 && x <= isl.maxX + 0.25 && z >= isl.minZ - 0.25 && z <= isl.maxZ + 0.25) {
      return { groundY: isl.y, platformDeltaX: 0, platformDeltaZ: 0 };
    }
  }

  for (const b of bridges) {
    if (!activeBridges.has(b.id)) continue;
    if (
      x >= b.x - b.width / 2 - 0.2 &&
      x <= b.x + b.width / 2 + 0.2 &&
      z >= b.z - b.length / 2 - 0.2 &&
      z <= b.z + b.length / 2 + 0.2
    ) {
      return { groundY: 0, platformDeltaX: 0, platformDeltaZ: 0 };
    }
  }

  if (movingPlatforms) {
    for (const plat of movingPlatforms) {
      const pos = getMovingPlatformPosition(plat, timeSec);
      if (
        x >= pos.x - plat.width / 2 - 0.2 &&
        x <= pos.x + plat.width / 2 + 0.2 &&
        z >= pos.z - plat.depth / 2 - 0.2 &&
        z <= pos.z + plat.depth / 2 + 0.2
      ) {
        return { groundY: pos.y, platformDeltaX: 0, platformDeltaZ: 0 };
      }
    }
  }

  return { groundY: null, platformDeltaX: 0, platformDeltaZ: 0 };
};
