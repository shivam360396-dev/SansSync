import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LevelConfig } from '../types';
import { getMovingPlatformPosition } from '../game/collision';

type Props = {
  level: LevelConfig;
  activePlates: Set<string>;
  activeBridges: Set<string>;
  reducedMotion?: boolean;
};

const DISTANT_MONOLITHS = [
  { x: -24, y: 4, z: 8, w: 5, h: 24, d: 5 },
  { x: 26, y: 2, z: -6, w: 6, h: 28, d: 6 },
  { x: -28, y: 6, z: -32, w: 6, h: 30, d: 6 },
  { x: 24, y: 5, z: -44, w: 5, h: 26, d: 5 },
  { x: 0, y: 8, z: -72, w: 10, h: 40, d: 8 },
];

export const FracturedSky: React.FC<Props> = ({
  level,
  activePlates,
  activeBridges,
  reducedMotion = false,
}) => {
  const portalRef = useRef<THREE.Mesh>(null);
  const platformRefs = useRef<(THREE.Group | null)[]>([]);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;

    if (portalRef.current && !reducedMotion) {
      portalRef.current.rotation.z += dt * 1.0;
    }

    level.movingPlatforms?.forEach((plat, idx) => {
      const grp = platformRefs.current[idx];
      if (!grp) return;
      const pos = getMovingPlatformPosition(plat, timeRef.current);
      grp.position.set(pos.x, pos.y, pos.z);
    });
  });

  return (
    <group>
      <color attach="background" args={['#0b1d3a']} />
      <fog attach="fog" args={['#0b1d3a', 26, 85]} />

      {/* Lower Cloud Sea Plane */}
      <mesh position={[0, -14, -15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 180]} />
        <meshBasicMaterial color="#16325c" transparent opacity={0.65} />
      </mesh>

      {/* Distant Floating Monoliths */}
      {DISTANT_MONOLITHS.map((m, idx) => (
        <group key={`mono-${idx}`} position={[m.x, m.y, m.z]}>
          <mesh>
            <boxGeometry args={[m.w, m.h, m.d]} />
            <meshStandardMaterial color="#132a4f" roughness={0.7} />
          </mesh>
          <mesh position={[0, m.h * 0.25, 0]}>
            <boxGeometry args={[m.w + 0.15, 0.35, m.d + 0.15]} />
            <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.3} />
          </mesh>
        </group>
      ))}

      {/* Floating Islands */}
      {level.islands?.map((isl) => {
        const w = isl.maxX - isl.minX;
        const d = isl.maxZ - isl.minZ;
        const cx = (isl.minX + isl.maxX) / 2;
        const cz = (isl.minZ + isl.maxZ) / 2;
        return (
          <group key={isl.id} position={[cx, isl.y, cz]}>
            {/* Walkable Deck */}
            <mesh position={[0, -0.25, 0]} receiveShadow>
              <boxGeometry args={[w, 0.5, d]} />
              <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.35} />
            </mesh>
            {/* Glowing Trim */}
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[w + 0.12, 0.08, d + 0.12]} />
              <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.85} />
            </mesh>
            {/* Floating Tapered Rock Underside */}
            <mesh position={[0, -1.6, 0]}>
              <boxGeometry args={[w * 0.72, 2.2, d * 0.72]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
          </group>
        );
      })}

      {/* Island 3 Decorative Pillars (Matching Static Colliders) */}
      {[-5.5, 5.5].map((x) => (
        <group key={`sky-pil-${x}`} position={[x, 0, -15.5]}>
          <mesh position={[0, 2.0, 0]} castShadow>
            <boxGeometry args={[1.4, 4.0, 1.4]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} />
          </mesh>
          <mesh position={[0, 3.3, 0]}>
            <boxGeometry args={[1.46, 0.2, 1.46]} />
            <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Moving Floating Platforms */}
      {level.movingPlatforms?.map((plat, idx) => (
        <group
          key={plat.id}
          ref={(el) => {
            platformRefs.current[idx] = el;
          }}
          position={[plat.baseX, plat.baseY, plat.baseZ]}
        >
          <mesh position={[0, -0.2, 0]} receiveShadow>
            <boxGeometry args={[plat.width, 0.4, plat.depth]} />
            <meshStandardMaterial color="#0f766e" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[plat.width + 0.1, 0.08, plat.depth + 0.1]} />
            <meshStandardMaterial color="#2dd4bf" emissive="#14b8a6" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}

      {/* Energy Bridges */}
      {level.bridges.map((bridge) => {
        const isActive = activeBridges.has(bridge.id);
        return (
          <group key={bridge.id} position={[bridge.x, 0, bridge.z]}>
            {isActive ? (
              <mesh receiveShadow>
                <boxGeometry args={[bridge.width, 0.18, bridge.length]} />
                <meshStandardMaterial
                  color="#34d399"
                  emissive="#10b981"
                  emissiveIntensity={1.5}
                  transparent
                  opacity={0.75}
                />
              </mesh>
            ) : (
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[bridge.width, 0.03, bridge.length]} />
                <meshBasicMaterial color="#34d399" wireframe transparent opacity={0.22} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Pressure Plates */}
      {level.plates.map((plate) => {
        const active = activePlates.has(plate.id);
        const glowColor = active ? '#22c55e' : plate.color;
        return (
          <group key={plate.id} position={[plate.x, 0, plate.z]}>
            <mesh position={[0, 0.04, 0]} receiveShadow>
              <cylinderGeometry args={[plate.radius, plate.radius + 0.15, 0.08, 24]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} />
            </mesh>
            <mesh position={[0, active ? 0.06 : 0.09, 0]}>
              <cylinderGeometry args={[plate.radius * 0.78, plate.radius * 0.78, 0.06, 24]} />
              <meshStandardMaterial
                color={glowColor}
                emissive={glowColor}
                emissiveIntensity={active ? 2.4 : 1.2}
              />
            </mesh>
            <pointLight color={glowColor} intensity={active ? 2.2 : 0.8} distance={5} position={[0, 0.8, 0]} />
          </group>
        );
      })}

      {/* Sky Citadel Exit Portal */}
      <group position={[level.exitPortal.x, 0, level.exitPortal.z]}>
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <cylinderGeometry args={[2.6, 3.0, 0.2, 32]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} />
        </mesh>
        <mesh ref={portalRef} position={[0, 2.3, 0]}>
          <torusGeometry args={[2.0, 0.15, 12, 40]} />
          <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={2.2} />
        </mesh>
        <pointLight color="#34d399" intensity={3.2} distance={12} position={[0, 2.5, 0]} />
      </group>
    </group>
  );
};
