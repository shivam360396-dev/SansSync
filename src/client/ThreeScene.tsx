import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChronoCity } from './world/ChronoCity';
import { ForgottenLab } from './world/ForgottenLab';
import { FracturedSky } from './world/FracturedSky';
import { FinalLoop } from './world/FinalLoop';
import { PlayerCharacter, type CharacterTransformRef } from './game/PlayerCharacter';
import { CHAPTERS, getChapterObjectiveForZ } from './game/chapters';
import {
  getMovingPlatformPosition,
  getSupportGroundHeight,
  isLaserActiveAtTime,
  isPointInCircle,
  movePlayerWithCollision,
} from './game/collision';
import { soundManager } from './audio/soundManager';
import type {
  ChapterId,
  EchoPlaybackState,
  GameScreen,
  LevelObjective,
  LoopPhase,
  RecordedFrame,
} from './types';

export type JoystickInput = {
  x: number;
  y: number;
  run: boolean;
  jump: boolean;
};

export type HudSnapshot = {
  loopPhase: LoopPhase;
  recordElapsed: number;
  maxRecordSec: number;
  hasEcho: boolean;
  activeEchoCount: number;
  maxEchoes: number;
  echoRemainingSec: number;
  objective: LevelObjective;
  activePlatesCount: number;
  gate1Open: boolean;
  bridge1Active: boolean;
  gate2Open: boolean;
  elapsedMs: number;
  echoCount: number;
  projectedScore: number;
};

type Props = {
  chapterId: ChapterId;
  screen: GameScreen;
  reducedMotion: boolean;
  runId: number;
  attempts: number;
  joystickRef: React.RefObject<JoystickInput>;
  recordTriggerRef: React.MutableRefObject<(() => void) | null>;
  resetCheckpointTriggerRef: React.MutableRefObject<(() => void) | null>;
  onHudUpdate: (hud: HudSnapshot) => void;
  onWin: (elapsedMs: number, echoCount: number) => void;
};

const MAX_RECORD_SEC = 18;
const ECHO_LINGER_SEC = 5.0;
const SAMPLE_INTERVAL = 1 / 30;

const checkWebGLAvailable = (): boolean => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
};

const GameSimulation: React.FC<Props> = ({
  chapterId,
  screen,
  reducedMotion,
  attempts,
  joystickRef,
  recordTriggerRef,
  resetCheckpointTriggerRef,
  onHudUpdate,
  onWin,
}) => {
  const level = CHAPTERS[chapterId];
  const { camera } = useThree();

  const playerRef = useRef<CharacterTransformRef>({
    x: level.spawn.x,
    y: level.spawn.y,
    z: level.spawn.z,
    rotY: Math.PI,
    anim: 'idle',
    visible: true,
  });

  const echoRef0 = useRef<CharacterTransformRef>({
    x: level.spawn.x,
    y: level.spawn.y,
    z: level.spawn.z,
    rotY: Math.PI,
    anim: 'idle',
    visible: false,
  });

  const echoRef1 = useRef<CharacterTransformRef>({
    x: level.spawn.x,
    y: level.spawn.y,
    z: level.spawn.z,
    rotY: Math.PI,
    anim: 'idle',
    visible: false,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const velocityRef = useRef({ vx: 0, vy: 0, vz: 0 });
  const loopPhaseRef = useRef<LoopPhase>('idle');
  const recordedFramesRef = useRef<RecordedFrame[]>([]);
  const recordStartAnchorRef = useRef({ ...level.spawn });
  const recordElapsedRef = useRef(0);
  const sampleAccumRef = useRef(0);

  const echoPlaybacksRef = useRef<EchoPlaybackState[]>([]);
  const echoTimesRef = useRef<[number, number]>([0, 0]);
  const nextEchoSlotRef = useRef(0);

  const activePlatesRef = useRef<Set<string>>(new Set());
  const openGatesRef = useRef<Set<string>>(new Set());
  const latchedGatesRef = useRef<Set<string>>(new Set());
  const activeBridgesRef = useRef<Set<string>>(new Set());

  const [activePlates, setActivePlates] = useState<Set<string>>(new Set());
  const [openGates, setOpenGates] = useState<Set<string>>(new Set());
  const [activeBridges, setActiveBridges] = useState<Set<string>>(new Set());

  const elapsedMsRef = useRef(0);
  const worldTimeRef = useRef(0);
  const echoCountRef = useRef(0);
  const wonRef = useRef(false);
  const hudAccumRef = useRef(0);

  const cameraLookRef = useRef(new THREE.Vector3(level.spawn.x, 1.2, level.spawn.z - 2.5));

  useEffect(() => {
    camera.position.set(level.spawn.x, 5.4, level.spawn.z + 7.8);
    cameraLookRef.current.set(level.spawn.x, 1.2, level.spawn.z - 2.5);
    camera.lookAt(cameraLookRef.current);
  }, [camera, level.spawn.x, level.spawn.z]);

  const finishRecording = () => {
    const frames = recordedFramesRef.current;
    if (frames.length < 2) {
      loopPhaseRef.current = echoPlaybacksRef.current.length > 0 ? 'replaying' : 'idle';
      recordElapsedRef.current = 0;
      return;
    }

    const duration = recordElapsedRef.current;
    const anchor = { ...recordStartAnchorRef.current };
    const slot = nextEchoSlotRef.current % level.maxEchoes;
    nextEchoSlotRef.current += 1;

    const newEcho: EchoPlaybackState = {
      id: slot,
      frames: [...frames],
      startAnchor: anchor,
      duration,
      lingerDuration: ECHO_LINGER_SEC,
      elapsed: 0,
    };

    const nextList = echoPlaybacksRef.current.filter((e) => e.id !== slot);
    nextList.push(newEcho);
    echoPlaybacksRef.current = nextList;
    echoTimesRef.current[slot] = 0;
    echoCountRef.current += 1;

    // Reset player to recording anchor
    playerRef.current.x = anchor.x;
    playerRef.current.y = anchor.y;
    playerRef.current.z = anchor.z;
    velocityRef.current = { vx: 0, vy: 0, vz: 0 };

    const targetRef = slot === 0 ? echoRef0 : echoRef1;
    targetRef.current.x = frames[0]!.x;
    targetRef.current.y = frames[0]!.y;
    targetRef.current.z = frames[0]!.z;
    targetRef.current.rotY = frames[0]!.rotY;
    targetRef.current.anim = frames[0]!.anim;
    targetRef.current.visible = true;

    loopPhaseRef.current = 'replaying';
    recordElapsedRef.current = 0;
    soundManager.playRecordStop();
    soundManager.playEchoSpawn();
  };

  const toggleRecording = () => {
    if (screen !== 'playing' || wonRef.current) return;

    if (loopPhaseRef.current === 'recording') {
      finishRecording();
    } else {
      const p = playerRef.current;
      recordStartAnchorRef.current = { x: p.x, y: Math.max(0, p.y), z: p.z };
      recordedFramesRef.current = [
        { t: 0, x: p.x, y: p.y, z: p.z, rotY: p.rotY, anim: p.anim },
      ];
      recordElapsedRef.current = 0;
      sampleAccumRef.current = 0;
      loopPhaseRef.current = 'recording';
      soundManager.playRecordStart();
    }
  };

  const resetToLastAnchor = () => {
    if (screen !== 'playing' || wonRef.current) return;
    const anchor = recordStartAnchorRef.current;
    playerRef.current.x = anchor.x;
    playerRef.current.y = anchor.y;
    playerRef.current.z = anchor.z;
    velocityRef.current = { vx: 0, vy: 0, vz: 0 };
    echoTimesRef.current = [0, 0];
    loopPhaseRef.current = echoPlaybacksRef.current.length > 0 ? 'replaying' : 'idle';
    soundManager.playUiClick();
  };

  useEffect(() => {
    recordTriggerRef.current = toggleRecording;
    resetCheckpointTriggerRef.current = resetToLastAnchor;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const gameCodes = [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'ShiftLeft',
        'ShiftRight',
        'Space',
      ];
      if (gameCodes.includes(code)) {
        e.preventDefault();
        keysRef.current[code] = true;
      }
      if (code === 'KeyE' && !e.repeat) {
        e.preventDefault();
        toggleRecording();
      }
      if (code === 'KeyR' && !e.repeat) {
        e.preventDefault();
        resetToLastAnchor();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const prevWorldTime = worldTimeRef.current;
    worldTimeRef.current += dt;

    if (screen === 'playing' && !wonRef.current) {
      elapsedMsRef.current += dt * 1000;

      // 1. Gather movement input
      const k = keysRef.current;
      let inputX = 0;
      let inputZ = 0;

      if (k.KeyW || k.ArrowUp) inputZ -= 1;
      if (k.KeyS || k.ArrowDown) inputZ += 1;
      if (k.KeyA || k.ArrowLeft) inputX -= 1;
      if (k.KeyD || k.ArrowRight) inputX += 1;

      const joy = joystickRef.current;
      if (joy && (Math.abs(joy.x) > 0.08 || Math.abs(joy.y) > 0.08)) {
        inputX += joy.x;
        inputZ += joy.y;
      }

      const len = Math.hypot(inputX, inputZ);
      if (len > 1) {
        inputX /= len;
        inputZ /= len;
      }

      const isRunning = Boolean(k.ShiftLeft || k.ShiftRight || joy?.run);
      const maxSpeed = isRunning ? 8.8 : 5.4;

      const targetVx = inputX * maxSpeed;
      const targetVz = inputZ * maxSpeed;

      const accel = len > 0.05 ? 14 : 16;
      velocityRef.current.vx += (targetVx - velocityRef.current.vx) * Math.min(1, dt * accel);
      velocityRef.current.vz += (targetVz - velocityRef.current.vz) * Math.min(1, dt * accel);

      // Carry player on moving platform if standing on one
      if (level.movingPlatforms && playerRef.current.y <= 0.12) {
        for (const plat of level.movingPlatforms) {
          const prevP = getMovingPlatformPosition(plat, prevWorldTime);
          const nextP = getMovingPlatformPosition(plat, worldTimeRef.current);
          if (
            playerRef.current.x >= prevP.x - plat.width / 2 - 0.25 &&
            playerRef.current.x <= prevP.x + plat.width / 2 + 0.25 &&
            playerRef.current.z >= prevP.z - plat.depth / 2 - 0.25 &&
            playerRef.current.z <= prevP.z + plat.depth / 2 + 0.25
          ) {
            playerRef.current.x += nextP.x - prevP.x;
            playerRef.current.z += nextP.z - prevP.z;
          }
        }
      }

      // Ground check (supports continuous ground OR floating islands/moving platforms)
      const support = getSupportGroundHeight(
        playerRef.current.x,
        playerRef.current.z,
        level.islands,
        level.movingPlatforms,
        level.bridges,
        activeBridgesRef.current,
        worldTimeRef.current
      );

      const isGrounded =
        support.groundY !== null &&
        playerRef.current.y <= support.groundY + 0.05 &&
        velocityRef.current.vy <= 0;

      if ((k.Space || joy?.jump) && isGrounded) {
        velocityRef.current.vy = 8.4;
        playerRef.current.y = (support.groundY ?? 0) + 0.02;
        if (joy) joy.jump = false;
      }

      if (!isGrounded || velocityRef.current.vy > 0) {
        velocityRef.current.vy -= 22 * dt;
        playerRef.current.y += velocityRef.current.vy * dt;
        if (
          support.groundY !== null &&
          playerRef.current.y <= support.groundY &&
          velocityRef.current.vy <= 0
        ) {
          playerRef.current.y = support.groundY;
          velocityRef.current.vy = 0;
        }
      }

      // Void fall respawn for Fractured Sky
      if (level.hasVoidFall && playerRef.current.y < -4.5) {
        const anchor = recordStartAnchorRef.current;
        playerRef.current.x = anchor.x;
        playerRef.current.y = anchor.y;
        playerRef.current.z = anchor.z;
        velocityRef.current = { vx: 0, vy: 0, vz: 0 };
        soundManager.playPlateDeactivate();
      }

      const speed = Math.hypot(velocityRef.current.vx, velocityRef.current.vz);
      if (speed > 0.08) {
        const nextPos = movePlayerWithCollision(
          { x: playerRef.current.x, y: playerRef.current.y, z: playerRef.current.z },
          velocityRef.current.vx * dt,
          velocityRef.current.vz * dt,
          level.staticColliders,
          openGatesRef.current,
          activeBridgesRef.current,
          level.bounds
        );
        playerRef.current.x = nextPos.x;
        playerRef.current.z = nextPos.z;
        playerRef.current.rotY = Math.atan2(velocityRef.current.vx, velocityRef.current.vz);
        if (!isGrounded) {
          playerRef.current.anim = 'jump';
        } else {
          playerRef.current.anim = isRunning && speed > 5.8 ? 'run' : 'walk';
          soundManager.playFootstep(isRunning && speed > 5.8);
        }
      } else {
        playerRef.current.anim = !isGrounded ? 'jump' : 'idle';
      }

      // Laser barrier hazard check (Chapters 02 & 04)
      if (level.lasers) {
        for (const laser of level.lasers) {
          if (
            isLaserActiveAtTime(laser, worldTimeRef.current) &&
            Math.abs(playerRef.current.z - laser.z) < 0.45 &&
            Math.abs(playerRef.current.x - laser.x) < laser.width / 2 &&
            playerRef.current.y < 1.9
          ) {
            const anchor = recordStartAnchorRef.current;
            playerRef.current.x = anchor.x;
            playerRef.current.y = anchor.y;
            playerRef.current.z = anchor.z;
            velocityRef.current = { vx: 0, vy: 0, vz: 0 };
            soundManager.playPlateDeactivate();
            break;
          }
        }
      }

      // 2. Recording sampling
      if (loopPhaseRef.current === 'recording') {
        recordElapsedRef.current += dt;
        sampleAccumRef.current += dt;
        if (sampleAccumRef.current >= SAMPLE_INTERVAL) {
          sampleAccumRef.current -= SAMPLE_INTERVAL;
          recordedFramesRef.current.push({
            t: recordElapsedRef.current,
            x: playerRef.current.x,
            y: playerRef.current.y,
            z: playerRef.current.z,
            rotY: playerRef.current.rotY,
            anim: playerRef.current.anim,
          });
        }
        if (recordElapsedRef.current >= MAX_RECORD_SEC) {
          finishRecording();
        }
      }

      // 3. Echo playback for all active Echo slots (1 or 2)
      echoRef0.current.visible = false;
      echoRef1.current.visible = false;
      let maxEchoRemaining = 0;

      for (const pb of echoPlaybacksRef.current) {
        if (pb.frames.length === 0) continue;
        const totalCycle = pb.duration + pb.lingerDuration;
        const slotIdx = pb.id === 0 ? 0 : 1;
        let t = echoTimesRef.current[slotIdx] + dt;
        if (t > totalCycle) {
          t = t % totalCycle;
        }
        echoTimesRef.current[slotIdx] = t;
        maxEchoRemaining = Math.max(maxEchoRemaining, Math.max(0, totalCycle - t));

        const targetRef = pb.id === 0 ? echoRef0 : echoRef1;
        const frames = pb.frames;

        if (t >= pb.duration) {
          const last = frames[frames.length - 1]!;
          targetRef.current.x = last.x;
          targetRef.current.y = last.y;
          targetRef.current.z = last.z;
          targetRef.current.rotY = last.rotY;
          targetRef.current.anim = 'idle';
          targetRef.current.visible = true;
        } else {
          let idx = 0;
          while (idx < frames.length - 2 && frames[idx + 1]!.t < t) {
            idx++;
          }
          const f0 = frames[idx]!;
          const f1 = frames[Math.min(idx + 1, frames.length - 1)]!;
          const span = Math.max(0.0001, f1.t - f0.t);
          const alpha = Math.max(0, Math.min(1, (t - f0.t) / span));

          targetRef.current.x = f0.x + (f1.x - f0.x) * alpha;
          targetRef.current.y = f0.y + (f1.y - f0.y) * alpha;
          targetRef.current.z = f0.z + (f1.z - f0.z) * alpha;
          targetRef.current.rotY = f1.rotY;
          targetRef.current.anim = f0.anim;
          targetRef.current.visible = true;
        }
      }

      // 4. Evaluate pressure plates, gates, and bridges
      const nextPlates = new Set<string>();
      for (const plate of level.plates) {
        const playerOn = isPointInCircle(
          playerRef.current.x,
          playerRef.current.z,
          plate.x,
          plate.z,
          plate.radius
        );
        const echo0On =
          echoRef0.current.visible &&
          isPointInCircle(echoRef0.current.x, echoRef0.current.z, plate.x, plate.z, plate.radius);
        const echo1On =
          echoRef1.current.visible &&
          isPointInCircle(echoRef1.current.x, echoRef1.current.z, plate.x, plate.z, plate.radius);

        if (playerOn || echo0On || echo1On) {
          nextPlates.add(plate.id);
        }
      }

      let platesChanged = nextPlates.size !== activePlatesRef.current.size;
      if (!platesChanged) {
        for (const id of nextPlates) {
          if (!activePlatesRef.current.has(id)) {
            platesChanged = true;
            break;
          }
        }
      }
      if (platesChanged) {
        for (const id of nextPlates) {
          if (!activePlatesRef.current.has(id)) soundManager.playPlateActivate();
        }
        for (const id of activePlatesRef.current) {
          if (!nextPlates.has(id)) soundManager.playPlateDeactivate();
        }
        activePlatesRef.current = nextPlates;
        setActivePlates(new Set(nextPlates));
      }

      const nextGates = new Set<string>();
      for (const gate of level.gates) {
        if (gate.latchOpen && latchedGatesRef.current.has(gate.id)) {
          nextGates.add(gate.id);
          continue;
        }
        const allPressed = gate.requiredPlateIds.every((pid) => nextPlates.has(pid));
        if (allPressed) {
          nextGates.add(gate.id);
          if (gate.latchOpen) latchedGatesRef.current.add(gate.id);
        }
      }

      if (
        nextGates.size !== openGatesRef.current.size ||
        Array.from(nextGates).some((id) => !openGatesRef.current.has(id))
      ) {
        for (const id of nextGates) {
          if (!openGatesRef.current.has(id)) soundManager.playGateOpen();
        }
        openGatesRef.current = nextGates;
        setOpenGates(new Set(nextGates));
      }

      const nextBridges = new Set<string>();
      for (const bridge of level.bridges) {
        if (nextPlates.has(bridge.requiredPlateId)) {
          nextBridges.add(bridge.id);
        }
      }
      if (
        nextBridges.size !== activeBridgesRef.current.size ||
        Array.from(nextBridges).some((id) => !activeBridgesRef.current.has(id))
      ) {
        for (const id of nextBridges) {
          if (!activeBridgesRef.current.has(id)) soundManager.playBridgeActivate();
        }
        activeBridgesRef.current = nextBridges;
        setActiveBridges(new Set(nextBridges));
      }

      // 5. Win condition
      if (
        isPointInCircle(
          playerRef.current.x,
          playerRef.current.z,
          level.exitPortal.x,
          level.exitPortal.z,
          level.exitPortal.radius
        )
      ) {
        wonRef.current = true;
        playerRef.current.anim = 'victory';
        soundManager.playVictory();
        onWin(Math.round(elapsedMsRef.current), echoCountRef.current);
      }

      // 6. Throttled HUD updates (~10Hz)
      hudAccumRef.current += dt;
      if (hudAccumRef.current >= 0.1) {
        hudAccumRef.current = 0;
        const sec = elapsedMsRef.current / 1000;
        const projectedScore = Math.max(
          500,
          Math.min(
            10000,
            10000 -
              Math.floor(sec * 25) -
              Math.max(0, attempts - 1) * 350 -
              Math.max(0, echoCountRef.current - 2) * 150
          )
        );
        onHudUpdate({
          loopPhase: loopPhaseRef.current,
          recordElapsed: recordElapsedRef.current,
          maxRecordSec: MAX_RECORD_SEC,
          hasEcho: echoPlaybacksRef.current.length > 0,
          activeEchoCount: echoPlaybacksRef.current.length,
          maxEchoes: level.maxEchoes,
          echoRemainingSec: maxEchoRemaining,
          objective: getChapterObjectiveForZ(level, playerRef.current.z),
          activePlatesCount: nextPlates.size,
          gate1Open: nextGates.size > 0,
          bridge1Active: nextBridges.size > 0,
          gate2Open: nextGates.size > 1,
          elapsedMs: elapsedMsRef.current,
          echoCount: echoCountRef.current,
          projectedScore,
        });
      }
    }

    // 7. Smooth Third-Person Follow Camera
    const targetX = Math.max(
      level.bounds.minX + 2.5,
      Math.min(level.bounds.maxX - 2.5, playerRef.current.x)
    );
    const targetZ = playerRef.current.z;

    const desiredCamX = Math.max(-10.2, Math.min(10.2, targetX * 0.85));
    let desiredCamY =
      screen === 'menu' || screen === 'intro' ? 6.5 : 5.4 + Math.max(0, playerRef.current.y) * 0.45;
    let desiredCamZ = targetZ + (screen === 'menu' || screen === 'intro' ? 10.5 : 7.8);

    if (screen === 'playing') {
      for (const gate of level.gates) {
        if (targetZ < gate.z - 0.5 && desiredCamZ > gate.z - 0.8) {
          desiredCamY = 6.6;
          desiredCamZ = Math.min(desiredCamZ, targetZ + 5.2);
        }
      }
    }

    const camAlpha = reducedMotion ? 0.35 : 1 - Math.exp(-6.5 * dt);
    const cam = state.camera;
    cam.position.x += (desiredCamX - cam.position.x) * camAlpha;
    cam.position.y += (desiredCamY - cam.position.y) * camAlpha;
    cam.position.z += (desiredCamZ - cam.position.z) * camAlpha;

    const lookTargetX = targetX;
    const lookTargetY = 1.25 + Math.max(0, playerRef.current.y) * 0.5;
    const lookTargetZ = targetZ - 2.6;
    cameraLookRef.current.x += (lookTargetX - cameraLookRef.current.x) * camAlpha;
    cameraLookRef.current.y += (lookTargetY - cameraLookRef.current.y) * camAlpha;
    cameraLookRef.current.z += (lookTargetZ - cameraLookRef.current.z) * camAlpha;
    cam.lookAt(cameraLookRef.current);
  });

  return (
    <>
      <ambientLight intensity={0.6} color="#bae6fd" />
      <hemisphereLight args={['#38bdf8', '#0f172a', 0.48]} />
      <directionalLight
        castShadow
        position={[18, 28, 16]}
        intensity={1.15}
        color="#e0f2fe"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={5}
        shadow-camera-far={95}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
      />

      {chapterId === 'ch01' && (
        <>
          <color attach="background" args={['#050a18']} />
          <fog attach="fog" args={['#050a18', 22, 76]} />
          <ChronoCity
            activePlates={activePlates}
            openGates={openGates}
            activeBridges={activeBridges}
            reducedMotion={reducedMotion}
          />
        </>
      )}

      {chapterId === 'ch02' && (
        <ForgottenLab
          level={level}
          activePlates={activePlates}
          openGates={openGates}
          reducedMotion={reducedMotion}
        />
      )}

      {chapterId === 'ch03' && (
        <FracturedSky
          level={level}
          activePlates={activePlates}
          activeBridges={activeBridges}
          reducedMotion={reducedMotion}
        />
      )}

      {chapterId === 'ch04' && (
        <FinalLoop
          level={level}
          activePlates={activePlates}
          openGates={openGates}
          reducedMotion={reducedMotion}
        />
      )}

      <PlayerCharacter transformRef={playerRef} isEcho={false} reducedMotion={reducedMotion} />
      <PlayerCharacter transformRef={echoRef0} isEcho={true} reducedMotion={reducedMotion} />
      {level.maxEchoes > 1 && (
        <PlayerCharacter transformRef={echoRef1} isEcho={true} reducedMotion={reducedMotion} />
      )}
    </>
  );
};

export const ThreeScene: React.FC<Props> = (props) => {
  const [webglSupported] = useState(() => checkWebGLAvailable());
  const [contextLost, setContextLost] = useState(false);

  if (!webglSupported || contextLost) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full bg-[#050a18] text-slate-100 p-6 text-center">
        <div className="max-w-md rounded-xl border border-cyan-500/30 bg-slate-900/90 p-6 shadow-2xl">
          <h2 className="text-xl font-bold text-cyan-400 mb-2">
            {contextLost ? 'Graphics Context Interrupted' : 'WebGL Unavailable'}
          </h2>
          <p className="text-sm text-slate-300 mb-4">
            SansSync requires WebGL hardware acceleration to render the 3D world.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm cursor-pointer"
          >
            Reload Game
          </button>
        </div>
      </div>
    );
  }

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 5.4, 31.8], fov: 55, near: 0.2, far: 140 }}
      className="w-full h-full block"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          setContextLost(true);
        });
      }}
    >
      <GameSimulation key={`${props.chapterId}-${props.runId}`} {...props} />
    </Canvas>
  );
};
