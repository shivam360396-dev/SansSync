import React from 'react';
import * as THREE from 'three';

type GridPos = { x: number; y: number };

/**
 * Lost Temple – ancient mysterious temple theme (future expansion world).
 */
export const LostTemple: React.FC<{ platePos: GridPos; exitPos: GridPos }> = ({
  platePos,
  exitPos,
}) => {
  const gridToWorld = (pos: GridPos) => new THREE.Vector3((pos.x - 3) * 2, 0, (pos.y - 3) * 2);
  const plateWorld = gridToWorld(platePos);
  const exitWorld = gridToWorld(exitPos);

  const pillars: { pos: THREE.Vector3; size: [number, number, number] }[] = Array.from(
    { length: 8 },
    (_, i) => {
      const x = (i % 4) - 2;
      const z = Math.floor(i / 4) - 1;
      const height = 3 + ((i * 7) % 3);
      return { pos: new THREE.Vector3(x * 4, height / 2, z * 4), size: [2, height, 2] };
    }
  );

  return (
    <group>
      {/* Stone floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#2b2b2b" />
      </mesh>

      {/* Pillars */}
      {pillars.map((p, i) => (
        <mesh key={i} position={p.pos} castShadow receiveShadow>
          <boxGeometry args={p.size} />
          <meshStandardMaterial color="#4a4a4a" />
        </mesh>
      ))}

      {/* Glowing rune (plate) */}
      <mesh position={plateWorld} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.2, 32]} />
        <meshStandardMaterial color="#ffcc00" emissive="#ffcc00" emissiveIntensity={1.5} />
      </mesh>

      {/* Exit portal – violet torus */}
      <mesh position={exitWorld} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.9, 0.2, 16, 100]} />
        <meshStandardMaterial color="#aa00ff" emissive="#aa00ff" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
};
