import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BRIDGES, EXIT_PORTAL, GATES, PLATES } from '../game/levelData';

type Props = {
  activePlates: Set<string>;
  openGates: Set<string>;
  activeBridges: Set<string>;
  reducedMotion?: boolean;
};

type BuildingDef = {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  accentColor: string;
  hasAntenna: boolean;
};

const BUILDINGS: BuildingDef[] = [
  // Left skyline
  { x: -17, z: 24, w: 7, h: 16, d: 9, accentColor: '#00f0ff', hasAntenna: true },
  { x: -18, z: 12, w: 8, h: 22, d: 10, accentColor: '#38bdf8', hasAntenna: false },
  { x: -17, z: 0, w: 7, h: 14, d: 8, accentColor: '#a855f7', hasAntenna: true },
  { x: -18, z: -14, w: 8, h: 26, d: 11, accentColor: '#00f0ff', hasAntenna: true },
  { x: -17, z: -28, w: 7, h: 19, d: 9, accentColor: '#a855f7', hasAntenna: false },
  { x: -18, z: -42, w: 8, h: 24, d: 10, accentColor: '#00f0ff', hasAntenna: true },
  // Right skyline
  { x: 17, z: 22, w: 7, h: 19, d: 9, accentColor: '#a855f7', hasAntenna: false },
  { x: 18, z: 9, w: 8, h: 15, d: 9, accentColor: '#00f0ff', hasAntenna: true },
  { x: 17, z: -2, w: 7, h: 24, d: 10, accentColor: '#38bdf8', hasAntenna: true },
  { x: 18, z: -16, w: 8, h: 17, d: 9, accentColor: '#a855f7', hasAntenna: false },
  { x: 17, z: -30, w: 7, h: 23, d: 10, accentColor: '#00f0ff', hasAntenna: true },
  { x: 18, z: -44, w: 8, h: 20, d: 10, accentColor: '#a855f7', hasAntenna: false },
  // Distant background towers
  { x: -10, z: -64, w: 9, h: 34, d: 9, accentColor: '#a855f7', hasAntenna: true },
  { x: 10, z: -66, w: 10, h: 38, d: 10, accentColor: '#00f0ff', hasAntenna: true },
  { x: 0, z: -72, w: 14, h: 46, d: 10, accentColor: '#38bdf8', hasAntenna: true },
];

const STREET_LIGHT_Z = [24, 14, 7, -1, -15, -24, -31, -40];

const PILLARS = [
  { x: -7.8, z: 19 },
  { x: 7.8, z: 19 },
  { x: -8.8, z: -20 },
  { x: 8.8, z: -20 },
  { x: -6.0, z: -45 },
  { x: 6.0, z: -45 },
];

export const ChronoCity: React.FC<Props> = ({
  activePlates,
  openGates,
  activeBridges,
  reducedMotion = false,
}) => {
  const portalOuterRef = useRef<THREE.Mesh>(null);
  const portalInnerRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 37.719) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      arr[i * 3] = (r1 - 0.5) * 26;
      arr[i * 3 + 1] = 0.6 + r2 * 7.5;
      arr[i * 3 + 2] = 28 - r3 * 80;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (portalOuterRef.current) {
      portalOuterRef.current.rotation.z += delta * 0.9;
    }
    if (portalInnerRef.current) {
      portalInnerRef.current.rotation.z -= delta * 1.4;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <group>
      {/* Continuous Road & Plaza Ground (South of Chasm: Z = -4 to +32) */}
      <mesh receiveShadow position={[0, -0.1, 14]}>
        <boxGeometry args={[24, 0.2, 36]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} metalness={0.15} />
      </mesh>

      {/* Continuous Road & Plaza Ground (North of Chasm: Z = -55 to -12) */}
      <mesh receiveShadow position={[0, -0.1, -33.5]}>
        <boxGeometry args={[24, 0.2, 43]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} metalness={0.15} />
      </mesh>

      {/* Chasm Abyss Floor */}
      <mesh position={[0, -6.5, -8]}>
        <boxGeometry args={[26, 0.5, 9]} />
        <meshStandardMaterial color="#050814" emissive="#1e1b4b" emissiveIntensity={0.6} />
      </mesh>

      {/* Broken Road Edges at Chasm */}
      <mesh position={[0, -0.05, -3.9]} receiveShadow>
        <boxGeometry args={[24, 0.22, 0.35]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.05, -12.1]} receiveShadow>
        <boxGeometry args={[24, 0.22, 0.35]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Raised Sidewalks (Left & Right) */}
      <mesh receiveShadow position={[-10.6, 0.08, 14]}>
        <boxGeometry args={[2.8, 0.16, 36]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.2} />
      </mesh>
      <mesh receiveShadow position={[10.6, 0.08, 14]}>
        <boxGeometry args={[2.8, 0.16, 36]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.2} />
      </mesh>
      <mesh receiveShadow position={[-10.6, 0.08, -33.5]}>
        <boxGeometry args={[2.8, 0.16, 43]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.2} />
      </mesh>
      <mesh receiveShadow position={[10.6, 0.08, -33.5]}>
        <boxGeometry args={[2.8, 0.16, 43]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.2} />
      </mesh>

      {/* Glowing Cyan Road Edge Strips */}
      {[-9.1, 9.1].map((x) => (
        <React.Fragment key={`edge-${x}`}>
          <mesh position={[x, 0.02, 14]}>
            <boxGeometry args={[0.12, 0.04, 35.6]} />
            <meshStandardMaterial color="#00f0ff" emissive="#00d8ff" emissiveIntensity={1.1} />
          </mesh>
          <mesh position={[x, 0.02, -33.5]}>
            <boxGeometry args={[0.12, 0.04, 42.6]} />
            <meshStandardMaterial color="#00f0ff" emissive="#00d8ff" emissiveIntensity={1.1} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Road Center Markings */}
      {[26, 21, 16, 11, 0, -16, -21, -26, -30, -39].map((z) => (
        <mesh key={`dash-${z}`} position={[0, 0.01, z]}>
          <boxGeometry args={[0.25, 0.02, 2.4]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.5} />
        </mesh>
      ))}

      {/* Street Lights */}
      {STREET_LIGHT_Z.map((z) => (
        <React.Fragment key={`lamp-${z}`}>
          {[-9.6, 9.6].map((x) => {
            const inward = x < 0 ? 0.7 : -0.7;
            return (
              <group key={`lamp-${x}-${z}`} position={[x, 0.16, z]}>
                <mesh position={[0, 2.2, 0]} castShadow>
                  <cylinderGeometry args={[0.08, 0.11, 4.4, 8]} />
                  <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
                </mesh>
                <mesh position={[inward, 4.35, 0]}>
                  <boxGeometry args={[1.5, 0.1, 0.2]} />
                  <meshStandardMaterial color="#475569" metalness={0.6} />
                </mesh>
                <mesh position={[inward * 1.4, 4.25, 0]}>
                  <boxGeometry args={[0.5, 0.08, 0.24]} />
                  <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2} />
                </mesh>
              </group>
            );
          })}
        </React.Fragment>
      ))}

      {/* Architectural Pillars */}
      {PILLARS.map((p, idx) => (
        <group key={`pillar-${idx}`} position={[p.x, 0, p.z]}>
          <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 4.4, 1.6]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.35} />
          </mesh>
          <mesh position={[0, 3.6, 0]}>
            <boxGeometry args={[1.66, 0.18, 1.66]} />
            <meshStandardMaterial color="#00f0ff" emissive="#00d8ff" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}

      {/* Futuristic City Buildings */}
      {BUILDINGS.map((b, i) => (
        <group key={`bldg-${i}`} position={[b.x, 0, b.z]}>
          <mesh position={[0, b.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color="#0b1222" roughness={0.75} metalness={0.3} />
          </mesh>
          {/* Glowing horizontal accent bands */}
          <mesh position={[0, b.h * 0.45, 0]}>
            <boxGeometry args={[b.w + 0.12, 0.25, b.d + 0.12]} />
            <meshStandardMaterial
              color={b.accentColor}
              emissive={b.accentColor}
              emissiveIntensity={1.2}
            />
          </mesh>
          <mesh position={[0, b.h * 0.78, 0]}>
            <boxGeometry args={[b.w + 0.12, 0.2, b.d + 0.12]} />
            <meshStandardMaterial
              color={b.accentColor}
              emissive={b.accentColor}
              emissiveIntensity={1.0}
            />
          </mesh>
          {b.hasAntenna && (
            <group position={[0, b.h, 0]}>
              <mesh position={[0, 2, 0]}>
                <cylinderGeometry args={[0.06, 0.12, 4, 6]} />
                <meshStandardMaterial color="#475569" metalness={0.8} />
              </mesh>
              <mesh position={[0, 4.1, 0]}>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshStandardMaterial
                  color={b.accentColor}
                  emissive={b.accentColor}
                  emissiveIntensity={2.5}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Security Walls & Energy Gates */}
      {GATES.map((gate) => {
        const isOpen = openGates.has(gate.id);
        const sideWidth = (24 - gate.width) / 2;
        const leftX = -12 + sideWidth / 2;
        const rightX = 12 - sideWidth / 2;

        return (
          <group key={gate.id} position={[0, 0, gate.z]}>
            {/* Left & Right concrete/steel barrier walls */}
            <mesh position={[leftX, 2.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[sideWidth, 4.4, 1.3]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.4} />
            </mesh>
            <mesh position={[rightX, 2.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[sideWidth, 4.4, 1.3]} />
              <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.4} />
            </mesh>
            {/* Gate Arch Header */}
            <mesh position={[0, gate.height + 0.45, 0]} castShadow>
              <boxGeometry args={[gate.width + 1.4, 0.9, 1.4]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
            </mesh>
            {/* Status Indicator Strip on Arch */}
            <mesh position={[0, gate.height + 0.45, 0.72]}>
              <boxGeometry args={[gate.width * 0.7, 0.22, 0.08]} />
              <meshStandardMaterial
                color={isOpen ? '#22c55e' : '#ef4444'}
                emissive={isOpen ? '#22c55e' : '#ef4444'}
                emissiveIntensity={2}
              />
            </mesh>
            {/* Energy Barrier (slides up & fades when open) */}
            {!isOpen && (
              <mesh position={[0, gate.height / 2, 0]}>
                <boxGeometry args={[gate.width, gate.height, 0.24]} />
                <meshStandardMaterial
                  color="#ef4444"
                  emissive="#dc2626"
                  emissiveIntensity={1.3}
                  transparent
                  opacity={0.48}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Energy Bridge across Chasm */}
      {BRIDGES.map((bridge) => {
        const isActive = activeBridges.has(bridge.id);
        return (
          <group key={bridge.id}>
            {/* Emitter Pylons at South & North edges */}
            {[-4.1, -11.9].map((ez) => (
              <React.Fragment key={`em-${ez}`}>
                <mesh position={[-2.6, 0.5, ez]}>
                  <boxGeometry args={[0.5, 1.0, 0.5]} />
                  <meshStandardMaterial color="#334155" metalness={0.6} />
                </mesh>
                <mesh position={[2.6, 0.5, ez]}>
                  <boxGeometry args={[0.5, 1.0, 0.5]} />
                  <meshStandardMaterial color="#334155" metalness={0.6} />
                </mesh>
              </React.Fragment>
            ))}
            {isActive ? (
              <group position={[bridge.x, 0, bridge.z]}>
                <mesh receiveShadow>
                  <boxGeometry args={[bridge.width, 0.18, bridge.length]} />
                  <meshStandardMaterial
                    color="#00f0ff"
                    emissive="#0284c7"
                    emissiveIntensity={1.4}
                    transparent
                    opacity={0.72}
                  />
                </mesh>
                <mesh position={[-bridge.width / 2 + 0.1, 0.12, 0]}>
                  <boxGeometry args={[0.12, 0.1, bridge.length]} />
                  <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2} />
                </mesh>
                <mesh position={[bridge.width / 2 - 0.1, 0.12, 0]}>
                  <boxGeometry args={[0.12, 0.1, bridge.length]} />
                  <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2} />
                </mesh>
              </group>
            ) : (
              /* Faint holographic guide outline when inactive */
              <mesh position={[bridge.x, 0.02, bridge.z]}>
                <boxGeometry args={[bridge.width, 0.03, bridge.length]} />
                <meshBasicMaterial color="#0ea5e9" wireframe transparent opacity={0.18} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Pressure Plates & Floor Energy Conduits */}
      {PLATES.map((plate) => {
        const active = activePlates.has(plate.id);
        const glowColor = active ? '#22c55e' : plate.color;
        return (
          <group key={plate.id} position={[plate.x, 0, plate.z]}>
            {/* Outer Base */}
            <mesh position={[0, 0.04, 0]} receiveShadow>
              <cylinderGeometry args={[plate.radius, plate.radius + 0.15, 0.08, 24]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
            </mesh>
            {/* Glowing Pad */}
            <mesh position={[0, active ? 0.06 : 0.09, 0]}>
              <cylinderGeometry args={[plate.radius * 0.78, plate.radius * 0.78, 0.06, 24]} />
              <meshStandardMaterial
                color={glowColor}
                emissive={glowColor}
                emissiveIntensity={active ? 2.4 : 1.1}
              />
            </mesh>
            <pointLight
              color={glowColor}
              intensity={active ? 2.2 : 0.7}
              distance={5}
              position={[0, 0.8, 0]}
            />
          </group>
        );
      })}

      {/* Floor Conduits connecting Plates to Targets */}
      {/* Plate 1 -> Gate 1 */}
      <mesh position={[-2.75, 0.02, 9.5]}>
        <boxGeometry args={[5.5, 0.03, 0.16]} />
        <meshStandardMaterial
          color={activePlates.has('plate1') ? '#22c55e' : '#00f0ff'}
          emissive={activePlates.has('plate1') ? '#22c55e' : '#00f0ff'}
          emissiveIntensity={activePlates.has('plate1') ? 2 : 0.7}
        />
      </mesh>
      <mesh position={[0, 0.02, 6.75]}>
        <boxGeometry args={[0.16, 0.03, 5.5]} />
        <meshStandardMaterial
          color={activePlates.has('plate1') ? '#22c55e' : '#00f0ff'}
          emissive={activePlates.has('plate1') ? '#22c55e' : '#00f0ff'}
          emissiveIntensity={activePlates.has('plate1') ? 2 : 0.7}
        />
      </mesh>

      {/* Plate 2 -> Bridge 1 */}
      <mesh position={[2.75, 0.02, -0.5]}>
        <boxGeometry args={[5.5, 0.03, 0.16]} />
        <meshStandardMaterial
          color={activePlates.has('plate2') ? '#22c55e' : '#00f0ff'}
          emissive={activePlates.has('plate2') ? '#22c55e' : '#00f0ff'}
          emissiveIntensity={activePlates.has('plate2') ? 2 : 0.7}
        />
      </mesh>
      <mesh position={[0, 0.02, -2.25]}>
        <boxGeometry args={[0.16, 0.03, 3.5]} />
        <meshStandardMaterial
          color={activePlates.has('plate2') ? '#22c55e' : '#00f0ff'}
          emissive={activePlates.has('plate2') ? '#22c55e' : '#00f0ff'}
          emissiveIntensity={activePlates.has('plate2') ? 2 : 0.7}
        />
      </mesh>

      {/* Plate 3 & 4 -> Gate 2 */}
      <mesh position={[-3, 0.02, -24.5]}>
        <boxGeometry args={[6, 0.03, 0.16]} />
        <meshStandardMaterial
          color={activePlates.has('plate3') || openGates.has('gate2') ? '#22c55e' : '#a855f7'}
          emissive={activePlates.has('plate3') || openGates.has('gate2') ? '#22c55e' : '#a855f7'}
          emissiveIntensity={activePlates.has('plate3') || openGates.has('gate2') ? 2 : 0.7}
        />
      </mesh>
      <mesh position={[3, 0.02, -24.5]}>
        <boxGeometry args={[6, 0.03, 0.16]} />
        <meshStandardMaterial
          color={activePlates.has('plate4') || openGates.has('gate2') ? '#22c55e' : '#00f0ff'}
          emissive={activePlates.has('plate4') || openGates.has('gate2') ? '#22c55e' : '#00f0ff'}
          emissiveIntensity={activePlates.has('plate4') || openGates.has('gate2') ? 2 : 0.7}
        />
      </mesh>
      <mesh position={[0, 0.02, -29.25]}>
        <boxGeometry args={[0.18, 0.03, 9.5]} />
        <meshStandardMaterial
          color={openGates.has('gate2') ? '#22c55e' : '#38bdf8'}
          emissive={openGates.has('gate2') ? '#22c55e' : '#38bdf8'}
          emissiveIntensity={openGates.has('gate2') ? 2 : 0.7}
        />
      </mesh>

      {/* Area 5 — Central Gateway Exit Portal */}
      <group position={[EXIT_PORTAL.x, 0, EXIT_PORTAL.z]}>
        {/* Pedestal */}
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <cylinderGeometry args={[2.8, 3.2, 0.2, 32]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
        </mesh>
        {/* Outer Rotating Ring */}
        <mesh ref={portalOuterRef} position={[0, 2.3, 0]}>
          <torusGeometry args={[2.1, 0.14, 12, 48]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2} />
        </mesh>
        {/* Inner Rotating Ring */}
        <mesh ref={portalInnerRef} position={[0, 2.3, 0]}>
          <torusGeometry args={[1.55, 0.1, 10, 36]} />
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={2} />
        </mesh>
        {/* Vertical Signal Beam */}
        <mesh position={[0, 8, 0]}>
          <cylinderGeometry args={[0.35, 0.8, 16, 16, 1, true]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
        <pointLight color="#00f0ff" intensity={3.5} distance={14} position={[0, 2.5, 0]} />
      </group>

      {/* Subtle Atmospheric Floating Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial color="#67e8f9" size={0.14} transparent opacity={0.55} sizeAttenuation />
      </points>
    </group>
  );
};
