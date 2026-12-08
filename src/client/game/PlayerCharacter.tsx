import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AnimState } from '../types';

export type CharacterTransformRef = {
  x: number;
  y: number;
  z: number;
  rotY: number;
  anim: AnimState;
  visible: boolean;
};

type Props = {
  transformRef: React.RefObject<CharacterTransformRef>;
  isEcho?: boolean;
  reducedMotion?: boolean;
};

// Shared geometries to minimize GPU memory allocations
const HEAD_GEO = new THREE.BoxGeometry(0.38, 0.38, 0.38);
const VISOR_GEO = new THREE.BoxGeometry(0.32, 0.12, 0.08);
const NECK_GEO = new THREE.CylinderGeometry(0.09, 0.1, 0.12, 8);
const TORSO_GEO = new THREE.BoxGeometry(0.56, 0.62, 0.32);
const CORE_GEO = new THREE.OctahedronGeometry(0.11, 0);
const WAIST_GEO = new THREE.BoxGeometry(0.46, 0.16, 0.28);
const UPPER_ARM_GEO = new THREE.BoxGeometry(0.15, 0.32, 0.15);
const LOWER_ARM_GEO = new THREE.BoxGeometry(0.13, 0.28, 0.13);
const HAND_GEO = new THREE.BoxGeometry(0.12, 0.12, 0.12);
const THIGH_GEO = new THREE.BoxGeometry(0.18, 0.36, 0.18);
const SHIN_GEO = new THREE.BoxGeometry(0.15, 0.36, 0.15);
const FOOT_GEO = new THREE.BoxGeometry(0.17, 0.1, 0.28);
const AURA_RING_GEO = new THREE.RingGeometry(0.42, 0.58, 24);

export const PlayerCharacter: React.FC<Props> = ({
  transformRef,
  isEcho = false,
  reducedMotion = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const auraRef = useRef<THREE.Mesh>(null);

  const animTimeRef = useRef(0);
  const blendSpeedRef = useRef(0);

  const materials = useMemo(() => {
    if (isEcho) {
      return {
        suit: new THREE.MeshStandardMaterial({
          color: '#22d3ee',
          emissive: '#06b6d4',
          emissiveIntensity: 0.85,
          transparent: true,
          opacity: 0.56,
          roughness: 0.25,
          metalness: 0.35,
        }),
        armor: new THREE.MeshStandardMaterial({
          color: '#0891b2',
          emissive: '#0284c7',
          emissiveIntensity: 0.65,
          transparent: true,
          opacity: 0.64,
          roughness: 0.3,
          metalness: 0.45,
        }),
        accent: new THREE.MeshStandardMaterial({
          color: '#cffafe',
          emissive: '#67e8f9',
          emissiveIntensity: 2.2,
          transparent: true,
          opacity: 0.9,
        }),
        aura: new THREE.MeshBasicMaterial({
          color: '#22d3ee',
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
        }),
      };
    }

    return {
      suit: new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        emissive: '#334155',
        emissiveIntensity: 0.28,
        roughness: 0.38,
        metalness: 0.3,
      }),
      armor: new THREE.MeshStandardMaterial({
        color: '#94a3b8',
        emissive: '#1e293b',
        emissiveIntensity: 0.22,
        roughness: 0.3,
        metalness: 0.55,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: '#00f0ff',
        emissive: '#00e5ff',
        emissiveIntensity: 2.0,
        roughness: 0.2,
      }),
      aura: new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
      }),
    };
  }, [isEcho]);

  useFrame((_, delta) => {
    const t = transformRef.current;
    const root = rootRef.current;
    if (!t || !root) return;

    root.visible = t.visible;
    if (!t.visible) return;

    root.position.set(t.x, t.y, t.z);

    // Smooth shortest-angle rotation
    let diff = t.rotY - root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    root.rotation.y += diff * Math.min(1, delta * 14);

    const dt = Math.min(delta, 0.05);
    animTimeRef.current += dt;
    const time = animTimeRef.current;

    const targetBlend =
      t.anim === 'run' ? 1.6 : t.anim === 'walk' ? 1.0 : 0.0;
    blendSpeedRef.current += (targetBlend - blendSpeedRef.current) * Math.min(1, dt * 10);
    const moveAmp = reducedMotion ? blendSpeedRef.current * 0.4 : blendSpeedRef.current;

    const freq = t.anim === 'run' ? 11.5 : 7.5;
    const stride = Math.sin(time * freq) * 0.55 * moveAmp;
    const absStride = Math.abs(Math.sin(time * freq));

    if (bodyRef.current) {
      const idleBob = reducedMotion ? 0 : Math.sin(time * 2.2) * 0.018;
      const moveBob = absStride * 0.055 * Math.min(1, moveAmp);
      bodyRef.current.position.y = idleBob + moveBob;
      bodyRef.current.rotation.x = t.anim === 'run' ? 0.14 : t.anim === 'walk' ? 0.05 : 0;
    }

    if (headRef.current) {
      headRef.current.rotation.y = t.anim === 'idle' && !reducedMotion ? Math.sin(time * 1.1) * 0.08 : 0;
    }

    if (t.anim === 'victory') {
      if (leftArmRef.current) leftArmRef.current.rotation.x = -2.6;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -2.6;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
    } else if (t.anim === 'jump') {
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.85;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.85;
      if (leftLegRef.current) leftLegRef.current.rotation.x = -0.35;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0.25;
      if (leftShinRef.current) leftShinRef.current.rotation.x = 0.6;
      if (rightShinRef.current) rightShinRef.current.rotation.x = 0.35;
    } else if (t.anim === 'interact') {
      if (leftArmRef.current) leftArmRef.current.rotation.x = -1.1;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -1.1;
    } else {
      // Arms swing opposite to legs
      if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.85;
      if (rightArmRef.current) rightArmRef.current.rotation.x = stride * 0.85;
      if (leftForearmRef.current) {
        leftForearmRef.current.rotation.x = -0.25 - Math.max(0, -stride) * 0.4;
      }
      if (rightForearmRef.current) {
        rightForearmRef.current.rotation.x = -0.25 - Math.max(0, stride) * 0.4;
      }

      // Legs alternate
      if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
      if (leftShinRef.current) {
        leftShinRef.current.rotation.x = Math.max(0, -stride) * 0.75;
      }
      if (rightShinRef.current) {
        rightShinRef.current.rotation.x = Math.max(0, stride) * 0.75;
      }
    }

    if (auraRef.current && !reducedMotion) {
      auraRef.current.rotation.z = time * (isEcho ? 1.8 : 0.7);
      const pulse = 1 + Math.sin(time * 3.5) * 0.07;
      auraRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group ref={rootRef}>
      {/* Ground energy ring */}
      <mesh
        ref={auraRef}
        geometry={AURA_RING_GEO}
        material={materials.aura}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
      />

      {/* Character illumination so Player & Echo always stand out cleanly */}
      <pointLight
        color={isEcho ? '#22d3ee' : '#e0f2fe'}
        intensity={isEcho ? 1.8 : 1.5}
        distance={5.5}
        position={[0, 1.35, 0.3]}
      />

      {/* Articulated humanoid hierarchy */}
      <group ref={bodyRef}>
        {/* Waist */}
        <mesh
          geometry={WAIST_GEO}
          material={materials.armor}
          position={[0, 0.88, 0]}
          castShadow={!isEcho}
        />

        {/* Torso */}
        <mesh
          geometry={TORSO_GEO}
          material={materials.suit}
          position={[0, 1.26, 0]}
          castShadow={!isEcho}
        />

        {/* Chest energy core */}
        <mesh
          geometry={CORE_GEO}
          material={materials.accent}
          position={[0, 1.32, 0.17]}
        />

        {/* Neck */}
        <mesh
          geometry={NECK_GEO}
          material={materials.armor}
          position={[0, 1.62, 0]}
        />

        {/* Head + Visor */}
        <group ref={headRef} position={[0, 1.84, 0]}>
          <mesh geometry={HEAD_GEO} material={materials.suit} castShadow={!isEcho} />
          <mesh geometry={VISOR_GEO} material={materials.accent} position={[0, 0.03, 0.18]} />
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.37, 1.5, 0]}>
          <mesh
            geometry={UPPER_ARM_GEO}
            material={materials.armor}
            position={[0, -0.14, 0]}
            castShadow={!isEcho}
          />
          <group ref={leftForearmRef} position={[0, -0.3, 0]}>
            <mesh
              geometry={LOWER_ARM_GEO}
              material={materials.suit}
              position={[0, -0.14, 0]}
              castShadow={!isEcho}
            />
            <mesh
              geometry={HAND_GEO}
              material={materials.accent}
              position={[0, -0.31, 0]}
            />
          </group>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.37, 1.5, 0]}>
          <mesh
            geometry={UPPER_ARM_GEO}
            material={materials.armor}
            position={[0, -0.14, 0]}
            castShadow={!isEcho}
          />
          <group ref={rightForearmRef} position={[0, -0.3, 0]}>
            <mesh
              geometry={LOWER_ARM_GEO}
              material={materials.suit}
              position={[0, -0.14, 0]}
              castShadow={!isEcho}
            />
            <mesh
              geometry={HAND_GEO}
              material={materials.accent}
              position={[0, -0.31, 0]}
            />
          </group>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.15, 0.8, 0]}>
          <mesh
            geometry={THIGH_GEO}
            material={materials.suit}
            position={[0, -0.18, 0]}
            castShadow={!isEcho}
          />
          <group ref={leftShinRef} position={[0, -0.36, 0]}>
            <mesh
              geometry={SHIN_GEO}
              material={materials.armor}
              position={[0, -0.18, 0]}
              castShadow={!isEcho}
            />
            <mesh
              geometry={FOOT_GEO}
              material={materials.armor}
              position={[0, -0.39, 0.05]}
              castShadow={!isEcho}
            />
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.15, 0.8, 0]}>
          <mesh
            geometry={THIGH_GEO}
            material={materials.suit}
            position={[0, -0.18, 0]}
            castShadow={!isEcho}
          />
          <group ref={rightShinRef} position={[0, -0.36, 0]}>
            <mesh
              geometry={SHIN_GEO}
              material={materials.armor}
              position={[0, -0.18, 0]}
              castShadow={!isEcho}
            />
            <mesh
              geometry={FOOT_GEO}
              material={materials.armor}
              position={[0, -0.39, 0.05]}
              castShadow={!isEcho}
            />
          </group>
        </group>
      </group>
    </group>
  );
};
