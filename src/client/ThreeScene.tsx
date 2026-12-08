import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChronoCity } from './world/ChronoCity';
import { PlayerCharacter, type CharacterTransformRef } from './game/PlayerCharacter';
import {
  BRIDGES,
  EXIT_PORTAL,
  GATES,
  LEVEL_BOUNDS,
  PLATES,
  PLAYER_SPAWN,
  STATIC_COLLIDERS,
  getObjectiveForZ,
} from './game/levelData';
import { isPointInCircle, movePlayerWithCollision } from './game/collision';
import { soundManager } from './audio/soundManager';
import type {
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
const ECHO_LINGER_SEC = 4.5;
const SAMPLE_INTERVAL = 1 / 30;

const checkWebGLAvailable = (): boolean => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
};

type SimulationProps = {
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

const GameSimulation: React.FC<SimulationProps> = ({
  screen,
  reducedMotion,
  attempts,
  joystickRef,
  recordTriggerRef,
  resetCheckpointTriggerRef,
  onHudUpdate,
  onWin,
}) => {
  const { camera } = useThree();

  const playerRef = useRef<CharacterTransformRef>({
    x: PLAYER_SPAWN.x,
    y: 0,
    z: PLAYER_SPAWN.z,
    rotY: Math.PI,
    anim: 'idle',
    visible: true,
  });

  const echoRef = useRef<CharacterTransformRef>({
    x: PLAYER_SPAWN.x,
    y: 0,
    z: PLAYER_SPAWN.z,
    rotY: Math.PI,
    anim: 'idle',
    visible: false,
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const velocityRef = useRef({ vx: 0, vy: 0, vz: 0 });
  const loopPhaseRef = useRef<LoopPhase>('idle');
  const recordedFramesRef = useRef<RecordedFrame[]>([]);
  const recordStartAnchorRef = useRef({ x: PLAYER_SPAWN.x, y: 0, z: PLAYER_SPAWN.z });
  const recordElapsedRef = useRef(0);
  const sampleAccumRef = useRef(0);

  const echoPlaybackRef = useRef<EchoPlaybackState | null>(null);
  const echoTimeRef = useRef(0);

  const activePlatesRef = useRef<Set<string>>(new Set());
  const openGatesRef = useRef<Set<string>>(new Set());
  const latchedGatesRef = useRef<Set<string>>(new Set());
  const activeBridgesRef = useRef<Set<string>>(new Set());

  const [activePlates, setActivePlates] = useState<Set<string>>(new Set());
  const [openGates, setOpenGates] = useState<Set<string>>(new Set());
  const [activeBridges, setActiveBridges] = useState<Set<string>>(new Set());

  const elapsedMsRef = useRef(0);
  const echoCountRef = useRef(0);
  const wonRef = useRef(false);
  const hudAccumRef = useRef(0);

  const cameraLookRef = useRef(new THREE.Vector3(PLAYER_SPAWN.x, 1.2, PLAYER_SPAWN.z - 2.5));

  // Initialize camera on mount (each runId remounts GameSimulation cleanly via key={runId})
  useEffect(() => {
    camera.position.set(PLAYER_SPAWN.x, 5.4, PLAYER_SPAWN.z + 7.8);
    cameraLookRef.current.set(PLAYER_SPAWN.x, 1.2, PLAYER_SPAWN.z - 2.5);
    camera.lookAt(cameraLookRef.current);
  }, [camera]);

  const finishRecording = () => {
    const frames = recordedFramesRef.current;
    if (frames.length < 2) {
      loopPhaseRef.current = echoPlaybackRef.current ? 'replaying' : 'idle';
      recordElapsedRef.current = 0;
      return;
    }

    const duration = recordElapsedRef.current;
    const anchor = { ...recordStartAnchorRef.current };

    echoPlaybackRef.current = {
      frames: [...frames],
      startAnchor: anchor,
      duration,
      lingerDuration: ECHO_LINGER_SEC,
    };
    echoTimeRef.current = 0;
    echoCountRef.current += 1;

    // Reset player to where recording started so Echo can assist from there
    playerRef.current.x = anchor.x;
    playerRef.current.y = 0;
    playerRef.current.z = anchor.z;
    velocityRef.current = { vx: 0, vy: 0, vz: 0 };

    echoRef.current.x = frames[0]!.x;
    echoRef.current.y = frames[0]!.y;
    echoRef.current.z = frames[0]!.z;
    echoRef.current.rotY = frames[0]!.rotY;
    echoRef.current.anim = frames[0]!.anim;
    echoRef.current.visible = true;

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
      // Start new recording from current player position
      const p = playerRef.current;
      recordStartAnchorRef.current = { x: p.x, y: 0, z: p.z };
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
    playerRef.current.y = 0;
    playerRef.current.z = anchor.z;
    velocityRef.current = { vx: 0, vy: 0, vz: 0 };
    if (echoPlaybackRef.current) {
      echoTimeRef.current = 0;
      loopPhaseRef.current = 'replaying';
    } else {
      loopPhaseRef.current = 'idle';
    }
    soundManager.playUiClick();
  };

  useEffect(() => {
    recordTriggerRef.current = toggleRecording;
    resetCheckpointTriggerRef.current = resetToLastAnchor;
  });

  // Keyboard listeners (prevent Reddit shortcuts for game keys)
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

    if (screen === 'playing' && !wonRef.current) {
      elapsedMsRef.current += dt * 1000;

      // 1. Gather movement input (keyboard + mobile joystick)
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

      // Gravity & Jumping
      const isGrounded = playerRef.current.y <= 0.001;
      if ((k.Space || joy?.jump) && isGrounded) {
        velocityRef.current.vy = 8.2;
        playerRef.current.y = 0.01;
        if (joy) joy.jump = false;
      }
      if (!isGrounded || velocityRef.current.vy > 0) {
        velocityRef.current.vy -= 22 * dt;
        playerRef.current.y += velocityRef.current.vy * dt;
        if (playerRef.current.y <= 0) {
          playerRef.current.y = 0;
          velocityRef.current.vy = 0;
        }
      }

      const speed = Math.hypot(velocityRef.current.vx, velocityRef.current.vz);
      if (speed > 0.08) {
        const nextPos = movePlayerWithCollision(
          { x: playerRef.current.x, y: playerRef.current.y, z: playerRef.current.z },
          velocityRef.current.vx * dt,
          velocityRef.current.vz * dt,
          STATIC_COLLIDERS,
          openGatesRef.current,
          activeBridgesRef.current
        );
        playerRef.current.x = nextPos.x;
        playerRef.current.z = nextPos.z;
        playerRef.current.rotY = Math.atan2(velocityRef.current.vx, velocityRef.current.vz);
        if (playerRef.current.y > 0.05) {
          playerRef.current.anim = 'jump';
        } else {
          playerRef.current.anim = isRunning && speed > 5.8 ? 'run' : 'walk';
          soundManager.playFootstep(isRunning && speed > 5.8);
        }
      } else {
        playerRef.current.anim = playerRef.current.y > 0.05 ? 'jump' : 'idle';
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

      // 3. Echo playback (smooth interpolation + linger + loop)
      const playback = echoPlaybackRef.current;
      if (playback && playback.frames.length > 0) {
        const totalCycle = playback.duration + playback.lingerDuration;
        echoTimeRef.current += dt;
        if (echoTimeRef.current > totalCycle) {
          echoTimeRef.current = echoTimeRef.current % totalCycle;
        }

        const t = echoTimeRef.current;
        const frames = playback.frames;

        if (t >= playback.duration) {
          // Linger at final recorded pose
          const last = frames[frames.length - 1]!;
          echoRef.current.x = last.x;
          echoRef.current.y = last.y;
          echoRef.current.z = last.z;
          echoRef.current.rotY = last.rotY;
          echoRef.current.anim = 'idle';
          echoRef.current.visible = true;
        } else {
          // Find surrounding frames
          let idx = 0;
          while (idx < frames.length - 2 && frames[idx + 1]!.t < t) {
            idx++;
          }
          const f0 = frames[idx]!;
          const f1 = frames[Math.min(idx + 1, frames.length - 1)]!;
          const span = Math.max(0.0001, f1.t - f0.t);
          const alpha = Math.max(0, Math.min(1, (t - f0.t) / span));

          echoRef.current.x = f0.x + (f1.x - f0.x) * alpha;
          echoRef.current.y = f0.y + (f1.y - f0.y) * alpha;
          echoRef.current.z = f0.z + (f1.z - f0.z) * alpha;
          echoRef.current.rotY = f1.rotY;
          echoRef.current.anim = f0.anim;
          echoRef.current.visible = true;
        }
      } else {
        echoRef.current.visible = false;
      }

      // 4. Evaluate pressure plates, gates, and bridges
      const nextPlates = new Set<string>();
      for (const plate of PLATES) {
        const playerOn = isPointInCircle(
          playerRef.current.x,
          playerRef.current.z,
          plate.x,
          plate.z,
          plate.radius
        );
        const echoOn =
          echoRef.current.visible &&
          isPointInCircle(
            echoRef.current.x,
            echoRef.current.z,
            plate.x,
            plate.z,
            plate.radius
          );
        if (playerOn || echoOn) {
          nextPlates.add(plate.id);
        }
      }

      // Plate audio & React sync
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

      // Gates
      const nextGates = new Set<string>();
      for (const gate of GATES) {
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

      // Bridges
      const nextBridges = new Set<string>();
      for (const bridge of BRIDGES) {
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

      // 5. Win condition (Central Gateway Portal)
      if (
        isPointInCircle(
          playerRef.current.x,
          playerRef.current.z,
          EXIT_PORTAL.x,
          EXIT_PORTAL.z,
          EXIT_PORTAL.radius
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
        const pb = echoPlaybackRef.current;
        const echoRem = pb
          ? Math.max(0, pb.duration + pb.lingerDuration - echoTimeRef.current)
          : 0;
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
          hasEcho: Boolean(pb),
          echoRemainingSec: echoRem,
          objective: getObjectiveForZ(playerRef.current.z),
          activePlatesCount: nextPlates.size,
          gate1Open: nextGates.has('gate1'),
          bridge1Active: nextBridges.has('bridge1'),
          gate2Open: nextGates.has('gate2'),
          elapsedMs: elapsedMsRef.current,
          echoCount: echoCountRef.current,
          projectedScore,
        });
      }
    }

    // 7. Smooth Third-Person Follow Camera with anti-wall-clipping
    const targetX = Math.max(
      LEVEL_BOUNDS.minX + 3,
      Math.min(LEVEL_BOUNDS.maxX - 3, playerRef.current.x)
    );
    const targetZ = playerRef.current.z;

    const desiredCamX = Math.max(-10.2, Math.min(10.2, targetX * 0.85));
    let desiredCamY = screen === 'menu' ? 6.5 : 5.4 + playerRef.current.y * 0.45;
    let desiredCamZ = targetZ + (screen === 'menu' ? 10.5 : 7.8);

    // Prevent camera from sitting behind security walls at Z=4 or Z=-34 when player just crossed
    if (screen === 'playing') {
      if (targetZ < 3.5 && desiredCamZ > 3.2) {
        desiredCamY = 6.6;
        desiredCamZ = Math.min(desiredCamZ, targetZ + 5.2);
      }
      if (targetZ < -34.5 && desiredCamZ > -34.8) {
        desiredCamY = 6.6;
        desiredCamZ = Math.min(desiredCamZ, targetZ + 5.2);
      }
    }

    const camAlpha = reducedMotion ? 0.35 : 1 - Math.exp(-6.5 * dt);
    const cam = state.camera;
    cam.position.x += (desiredCamX - cam.position.x) * camAlpha;
    cam.position.y += (desiredCamY - cam.position.y) * camAlpha;
    cam.position.z += (desiredCamZ - cam.position.z) * camAlpha;

    const lookTargetX = targetX;
    const lookTargetY = 1.25 + playerRef.current.y * 0.5;
    const lookTargetZ = targetZ - 2.6;
    cameraLookRef.current.x += (lookTargetX - cameraLookRef.current.x) * camAlpha;
    cameraLookRef.current.y += (lookTargetY - cameraLookRef.current.y) * camAlpha;
    cameraLookRef.current.z += (lookTargetZ - cameraLookRef.current.z) * camAlpha;
    cam.lookAt(cameraLookRef.current);
  });

  return (
    <>
      <color attach="background" args={['#050a18']} />
      <fog attach="fog" args={['#050a18', 22, 76]} />

      <ambientLight intensity={0.55} color="#7dd3fc" />
      <hemisphereLight args={['#38bdf8', '#0f172a', 0.45]} />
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

      <ChronoCity
        activePlates={activePlates}
        openGates={openGates}
        activeBridges={activeBridges}
        reducedMotion={reducedMotion}
      />

      <PlayerCharacter transformRef={playerRef} isEcho={false} reducedMotion={reducedMotion} />
      <PlayerCharacter transformRef={echoRef} isEcho={true} reducedMotion={reducedMotion} />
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
            SansSync requires WebGL hardware acceleration to render the 3D Chrono City world.
            {contextLost
              ? ' Please reload the game modal to restore the 3D view.'
              : ' Please enable WebGL or try a supported browser.'}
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
      <GameSimulation key={props.runId} {...props} />
    </Canvas>
  );
};
