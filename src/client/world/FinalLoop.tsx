import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LevelConfig } from '../types';
import { isLaserActiveAtTime } from '../game/collision';

type Props = {
  level: LevelConfig;
  activePlates: Set<string>;
  openGates: Set<string>;
  reducedMotion?: boolean;
};

export const FinalLoop: React.FC<Props> = ({
  level,
  activePlates,
  openGates,
  reducedMotion = false,
}) => {
  const reactorRing1Ref = useRef<THREE.Mesh>(null);
  const reactorRing2Ref = useRef<THREE.Mesh>(null);
  const portalOuterRef = useRef<THREE.Mesh>(null);
  const laserRefs = useRef<(THREE.Mesh | null)[]>([]);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;

    if (!reducedMotion) {
      if (reactorRing1Ref.current) {
        reactorRing1Ref.current.rotation.y += dt * 0.9;
        reactorRing1Ref.current.rotation.x += dt * 0.35;
      }
      if (reactorRing2Ref.current) {
        reactorRing2Ref.current.rotation.y -= dt * 1.2;
        reactorRing2Ref.current.rotation.z += dt * 0.4;
      }
      if (portalOuterRef.current) {
        portalOuterRef.current.rotation.z += dt * 1.3;
      }
    }

    level.lasers?.forEach((laser, idx) => {
      const mesh = laserRefs.current[idx];
      if (!mesh) return;
      mesh.visible = isLaserActiveAtTime(laser, timeRef.current);
    });
  });

  const coreUnlocked = openGates.has('fin-gate2');

  return (
    <group>
      <color attach="background" args={['#090510']} />
      <fog attach="fog" args={['#090510', 22, 72]} />

      {/* Reactor Chamber Floor */}
      <mesh receiveShadow position={[0, -0.1, -12]}>
        <boxGeometry args={[26, 0.2, 84]} />
        <meshStandardMaterial color="#141022" roughness={0.65} metalness={0.4} />
      </mesh>

      {/* Red & Cyan Energy Floor Rails */}
      {[-10.5, 10.5].map((x) => (
        <mesh key={`rail-${x}`} position={[x, 0.02, -12]}>
          <boxGeometry args={[0.16, 0.04, 80]} />
          <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={1.4} />
        </mesh>
      ))}
      {[-3.0, 3.0].map((x) => (
        <mesh key={`crail-${x}`} position={[x, 0.02, -12]}>
          <boxGeometry args={[0.12, 0.03, 80]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.1} />
        </mesh>
      ))}

      {/* Outer Dark Metallic Reactor Walls */}
      {[-13.1, 13.1].map((x) => (
        <mesh key={`fwall-${x}`} position={[x, 4, -12]} receiveShadow>
          <boxGeometry args={[1.2, 8, 84]} />
          <meshStandardMaterial color="#0f0b1a" roughness={0.6} metalness={0.5} />
        </mesh>
      ))}

      {/* Massive Central Reactor Core (at X: 0, Z: -15) */}
      <group position={[0, 0, -15]}>
        <mesh position={[0, 3.0, 0]} castShadow>
          <boxGeometry args={[6.4, 6.0, 6.4]} />
          <meshStandardMaterial color="#18122b" roughness={0.4} metalness={0.65} />
        </mesh>
        {/* Glowing Core Sphere */}
        <mesh position={[0, 7.6, 0]}>
          <sphereGeometry args={[2.1, 20, 20]} />
          <meshStandardMaterial
            color={coreUnlocked ? '#00f0ff' : '#f43f5e'}
            emissive={coreUnlocked ? '#00f0ff' : '#e11d48'}
            emissiveIntensity={2.4}
          />
        </mesh>
        <mesh ref={reactorRing1Ref} position={[0, 7.6, 0]}>
          <torusGeometry args={[3.4, 0.18, 10, 36]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.8} />
        </mesh>
        <mesh ref={reactorRing2Ref} position={[0, 7.6, 0]}>
          <torusGeometry args={[4.1, 0.14, 10, 36]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.8} />
        </mesh>
        <pointLight
          color={coreUnlocked ? '#00f0ff' : '#f43f5e'}
          intensity={4.0}
          distance={20}
          position={[0, 7.6, 0]}
        />
      </group>

      {/* Timed Laser Grids */}
      {level.lasers?.map((laser, idx) => (
        <group key={laser.id} position={[laser.x, 0, laser.z]}>
          <mesh position={[-laser.width / 2, 1.4, 0]}>
            <boxGeometry args={[0.5, 2.8, 0.5]} />
            <meshStandardMaterial color="#27272a" metalness={0.7} />
          </mesh>
          <mesh position={[laser.width / 2, 1.4, 0]}>
            <boxGeometry args={[0.5, 2.8, 0.5]} />
            <meshStandardMaterial color="#27272a" metalness={0.7} />
          </mesh>
          <mesh
            ref={(el) => {
              laserRefs.current[idx] = el;
            }}
            position={[0, 1.1, 0]}
          >
            <boxGeometry args={[laser.width, 1.8, 0.18]} />
            <meshStandardMaterial
              color="#f43f5e"
              emissive="#e11d48"
              emissiveIntensity={2.6}
              transparent
              opacity={0.74}
            />
          </mesh>
        </group>
      ))}

      {/* Reactor Gates */}
      {level.gates.map((gate) => {
        const isOpen = openGates.has(gate.id);
        const sideWidth = (25 - gate.width) / 2;
        const leftX = -12.5 + sideWidth / 2;
        const rightX = 12.5 - sideWidth / 2;

        return (
          <group key={gate.id} position={[0, 0, gate.z]}>
            <mesh position={[leftX, 2.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[sideWidth, 4.6, 1.3]} />
              <meshStandardMaterial color="#18122b" roughness={0.5} metalness={0.5} />
            </mesh>
            <mesh position={[rightX, 2.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[sideWidth, 4.6, 1.3]} />
              <meshStandardMaterial color="#18122b" roughness={0.5} metalness={0.5} />
            </mesh>
            <mesh position={[0, gate.height + 0.45, 0]}>
              <boxGeometry args={[gate.width + 1.4, 0.9, 1.4]} />
              <meshStandardMaterial color="#0f0b1a" metalness={0.6} />
            </mesh>
            <mesh position={[0, gate.height + 0.45, 0.72]}>
              <boxGeometry args={[gate.width * 0.7, 0.24, 0.08]} />
              <meshStandardMaterial
                color={isOpen ? '#22c55e' : '#f43f5e'}
                emissive={isOpen ? '#22c55e' : '#f43f5e'}
                emissiveIntensity={2.2}
              />
            </mesh>
            {!isOpen && (
              <mesh position={[0, gate.height / 2, 0]}>
                <boxGeometry args={[gate.width, gate.height, 0.24]} />
                <meshStandardMaterial
                  color="#f43f5e"
                  emissive="#e11d48"
                  emissiveIntensity={1.5}
                  transparent
                  opacity={0.48}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Reactor Pressure Plates */}
      {level.plates.map((plate) => {
        const active = activePlates.has(plate.id);
        const glowColor = active ? '#22c55e' : plate.color;
        return (
          <group key={plate.id} position={[plate.x, 0, plate.z]}>
            <mesh position={[0, 0.04, 0]} receiveShadow>
              <cylinderGeometry args={[plate.radius, plate.radius + 0.15, 0.08, 24]} />
              <meshStandardMaterial color="#1f1733" metalness={0.6} />
            </mesh>
            <mesh position={[0, active ? 0.06 : 0.09, 0]}>
              <cylinderGeometry args={[plate.radius * 0.78, plate.radius * 0.78, 0.06, 24]} />
              <meshStandardMaterial
                color={glowColor}
                emissive={glowColor}
                emissiveIntensity={active ? 2.5 : 1.2}
              />
            </mesh>
            <pointLight color={glowColor} intensity={active ? 2.4 : 0.8} distance={5.5} position={[0, 0.8, 0]} />
          </group>
        );
      })}

      {/* Final Gateway Portal */}
      <group position={[level.exitPortal.x, 0, level.exitPortal.z]}>
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <cylinderGeometry args={[3.0, 3.5, 0.24, 32]} />
          <meshStandardMaterial color="#18122b" metalness={0.6} />
        </mesh>
        <mesh ref={portalOuterRef} position={[0, 2.6, 0]}>
          <torusGeometry args={[2.4, 0.16, 12, 48]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.4} />
        </mesh>
        <mesh position={[0, 2.6, 0]}>
          <torusGeometry args={[1.7, 0.12, 10, 36]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[0, 9, 0]}>
          <cylinderGeometry args={[0.45, 0.9, 18, 16, 1, true]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
        <pointLight color="#00f0ff" intensity={4.0} distance={16} position={[0, 2.8, 0]} />
      </group>
    </group>
  );
};
