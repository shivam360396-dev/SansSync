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

const CEILING_BEAMS_Z = [20, 14, 6, -2, -8, -16, -24, -30, -38];

export const ForgottenLab: React.FC<Props> = ({
  level,
  activePlates,
  openGates,
  reducedMotion = false,
}) => {
  const portalRef = useRef<THREE.Mesh>(null);
  const laserRefs = useRef<(THREE.Mesh | null)[]>([]);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;

    if (portalRef.current && !reducedMotion) {
      portalRef.current.rotation.z += dt * 1.1;
    }

    level.lasers?.forEach((laser, idx) => {
      const mesh = laserRefs.current[idx];
      if (!mesh) return;
      mesh.visible = isLaserActiveAtTime(laser, timeRef.current);
    });
  });

  return (
    <group>
      <color attach="background" args={['#040c1a']} />
      <fog attach="fog" args={['#040c1a', 18, 60]} />

      {/* Lab Metallic Floor */}
      <mesh receiveShadow position={[0, -0.1, -10]}>
        <boxGeometry args={[22, 0.2, 76]} />
        <meshStandardMaterial color="#132238" roughness={0.55} metalness={0.45} />
      </mesh>

      {/* Center Lab Walkway Strip */}
      <mesh receiveShadow position={[0, 0.01, -10]}>
        <boxGeometry args={[4.4, 0.02, 74]} />
        <meshStandardMaterial color="#1e3a5f" roughness={0.4} metalness={0.5} />
      </mesh>

      {/* Glowing Cyan Floor Trim */}
      {[-2.25, 2.25].map((x) => (
        <mesh key={`trim-${x}`} position={[x, 0.02, -10]}>
          <boxGeometry args={[0.1, 0.03, 74]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.2} />
        </mesh>
      ))}

      {/* Left & Right Underground Containment Walls */}
      {[-10.6, 10.6].map((x) => (
        <group key={`lab-wall-${x}`} position={[x, 0, -10]}>
          <mesh position={[0, 3.2, 0]} receiveShadow>
            <boxGeometry args={[1.2, 6.4, 76]} />
            <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.4} />
          </mesh>
          <mesh position={[x < 0 ? 0.62 : -0.62, 2.2, 0]}>
            <boxGeometry args={[0.08, 0.18, 74]} />
            <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}

      {/* Overhead Lab Ribs & Light Strips */}
      {CEILING_BEAMS_Z.map((z) => (
        <group key={`rib-${z}`} position={[0, 6.2, z]}>
          <mesh>
            <boxGeometry args={[21, 0.5, 0.7]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.28, 0]}>
            <boxGeometry args={[8, 0.08, 0.3]} />
            <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={2.0} />
          </mesh>
        </group>
      ))}

      {/* Cryo Glass Chambers (Decorative Props + Matching Colliders) */}
      {[
        { x: -6.7, z: -2.0 },
        { x: 6.7, z: 16.0 },
      ].map((pod, idx) => (
        <group key={`pod-${idx}`} position={[pod.x, 0, pod.z]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.85, 0.95, 0.6, 16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.9, 0]}>
            <cylinderGeometry args={[0.72, 0.72, 2.6, 16]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={0.8}
              transparent
              opacity={0.35}
            />
          </mesh>
          <mesh position={[0, 3.4, 0]}>
            <cylinderGeometry args={[0.9, 0.85, 0.4, 16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Timed Laser Barriers */}
      {level.lasers?.map((laser, idx) => (
        <group key={laser.id} position={[laser.x, 0, laser.z]}>
          {/* Emitter Posts */}
          <mesh position={[-laser.width / 2, 1.4, 0]}>
            <boxGeometry args={[0.5, 2.8, 0.5]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          <mesh position={[laser.width / 2, 1.4, 0]}>
            <boxGeometry args={[0.5, 2.8, 0.5]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          {/* Active Laser Beams */}
          <mesh
            ref={(el) => {
              laserRefs.current[idx] = el;
            }}
            position={[0, 1.1, 0]}
          >
            <boxGeometry args={[laser.width, 1.8, 0.16]} />
            <meshStandardMaterial
              color="#f43f5e"
              emissive="#e11d48"
              emissiveIntensity={2.5}
              transparent
              opacity={0.72}
            />
          </mesh>
        </group>
      ))}

      {/* Containment Gates */}
      {level.gates.map((gate) => {
        const isOpen = openGates.has(gate.id);
        const sideWidth = (20 - gate.width) / 2;
        const leftX = -10 + sideWidth / 2;
        const rightX = 10 - sideWidth / 2;

        return (
          <group key={gate.id} position={[0, 0, gate.z]}>
            <mesh position={[leftX, 2.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[sideWidth, 4.4, 1.3]} />
              <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
            </mesh>
            <mesh position={[rightX, 2.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[sideWidth, 4.4, 1.3]} />
              <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
            </mesh>
            <mesh position={[0, gate.height + 0.45, 0]}>
              <boxGeometry args={[gate.width + 1.2, 0.9, 1.4]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} />
            </mesh>
            <mesh position={[0, gate.height + 0.45, 0.72]}>
              <boxGeometry args={[gate.width * 0.7, 0.22, 0.08]} />
              <meshStandardMaterial
                color={isOpen ? '#22c55e' : '#ef4444'}
                emissive={isOpen ? '#22c55e' : '#ef4444'}
                emissiveIntensity={2}
              />
            </mesh>
            {!isOpen && (
              <mesh position={[0, gate.height / 2, 0]}>
                <boxGeometry args={[gate.width, gate.height, 0.22]} />
                <meshStandardMaterial
                  color="#38bdf8"
                  emissive="#0284c7"
                  emissiveIntensity={1.4}
                  transparent
                  opacity={0.45}
                />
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

      {/* Extraction Portal */}
      <group position={[level.exitPortal.x, 0, level.exitPortal.z]}>
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <cylinderGeometry args={[2.6, 3.0, 0.2, 32]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} />
        </mesh>
        <mesh ref={portalRef} position={[0, 2.3, 0]}>
          <torusGeometry args={[2.0, 0.15, 12, 40]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.2} />
        </mesh>
        <pointLight color="#38bdf8" intensity={3.2} distance={12} position={[0, 2.5, 0]} />
      </group>
    </group>
  );
};
