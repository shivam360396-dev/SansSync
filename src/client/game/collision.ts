import type { AABBCollider, Vec3 } from '../types';
import { LEVEL_BOUNDS, PLAYER_RADIUS } from './levelData';

export const resolveCircleAABBCollision = (
  x: number,
  z: number,
  radius: number,
  colliders: AABBCollider[],
  openGates: Set<string>,
  activeBridges: Set<string>
): { x: number; z: number } => {
  let nx = Math.max(LEVEL_BOUNDS.minX + radius, Math.min(LEVEL_BOUNDS.maxX - radius, x));
  let nz = Math.max(LEVEL_BOUNDS.minZ + radius, Math.min(LEVEL_BOUNDS.maxZ - radius, z));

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
        // Center is inside box: push out along shortest axis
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
  activeBridges: Set<string>
): Vec3 => {
  const resolved = resolveCircleAABBCollision(
    current.x + dx,
    current.z + dz,
    PLAYER_RADIUS,
    colliders,
    openGates,
    activeBridges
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
