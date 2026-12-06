import React from 'react';
import * as THREE from 'three';

type GridPos = { x: number; y: number };

/**
 * VoidStation – abandoned space station theme (future expansion world).
 */
export const VoidStation: React.FC<{ platePos: GridPos; exitPos: GridPos }> = ({
  platePos,
  exitPos,
}) => {
  const gridToWorld = (pos: GridPos) =>
    new THREE.Vector3((pos.x - 3) * 2, 0, (pos.y - 3) * 2);
  const plateWorld = gridToWorld(platePos);
  const exitWorld = gridToWorld(exitPos);

  const wallLength = 40;
  const wallHeight = 8;
  const wallThickness = 2;
  const walls: { pos: THREE.Vector3; size: [number, number, number] }[] = [
    {
      pos: new THREE.Vector3(-wallLength / 2, wallHeight / 2, 0),
      size: [wallThickness, wallHeight, wallLength],
    },
    {
      pos: new THREE.Vector3(wallLength / 2, wallHeight / 2, 0),
      size: [wallThickness, wallHeight, wallLength],
    },
  ];

  const panels: { pos: THREE.Vector3; size: [number, number, number] }[] = Array.from(
    { length: 3 },
    (_, i) => ({
      pos: new THREE.Vector3(-8 + i * 8, 2, 0),
      size: [0.2, 4, 4],
    })
  );

  return (
    <group>
      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[wallLength, wallLength]} />
        <meshStandardMaterial color="#111111" />
      </mesh>

      {/* Walls */}
      {walls.map((w, i) => (
        <mesh key={i} position={w.pos} castShadow receiveShadow>
          <boxGeometry args={w.size} />
          <meshStandardMaterial color="#222222" />
        </mesh>
      ))}

      {/* Holographic panels */}
      {panels.map((p, i) => (
        <mesh key={i} position={p.pos} castShadow receiveShadow>
          <boxGeometry args={p.size} />
          <meshStandardMaterial
            color="#33ccff"
            transparent
            opacity={0.2}
            emissive="#33ccff"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}

      {/* Plate – cyan glowing cylinder */}
      <mesh position={plateWorld} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.2, 32]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={2}
        />
      </mesh>

      {/* Exit – violet torus portal */}
      <mesh position={exitWorld} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.9, 0.2, 16, 100]} />
        <meshStandardMaterial
          color="#aa00ff"
          emissive="#aa00ff"
          emissiveIntensity={1.5}
        />
      </mesh>
    </group>
  );
};
