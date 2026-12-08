import React, { useRef, useState } from 'react';
import type { JoystickInput } from '../ThreeScene';
import type { LoopPhase } from '../types';

type Props = {
  joystickRef: React.RefObject<JoystickInput>;
  loopPhase: LoopPhase;
  onRecordToggle: () => void;
  onResetAnchor: () => void;
};

export const TouchControls: React.FC<Props> = ({
  joystickRef,
  loopPhase,
  onRecordToggle,
  onResetAnchor,
}) => {
  const padRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [sprint, setSprint] = useState(false);

  const updateFromTouch = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 14;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    if (joystickRef.current) {
      joystickRef.current.x = dx / maxR;
      joystickRef.current.y = dy / maxR;
    }
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    if (joystickRef.current) {
      joystickRef.current.x = 0;
      joystickRef.current.y = 0;
    }
  };

  const toggleSprint = () => {
    const next = !sprint;
    setSprint(next);
    if (joystickRef.current) {
      joystickRef.current.run = next;
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex items-end justify-between px-4 sm:hidden">
      {/* Virtual Joystick */}
      <div
        ref={padRef}
        className="pointer-events-auto relative h-28 w-28 rounded-full border border-cyan-400/40 bg-slate-900/60 backdrop-blur-sm touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) updateFromTouch(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) updateFromTouch(t.clientX, t.clientY);
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
      >
        <div
          className="absolute left-1/2 top-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/75 shadow-[0_0_14px_rgba(0,240,255,0.7)]"
          style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
        />
      </div>

      {/* Action Buttons */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (joystickRef.current) joystickRef.current.jump = true;
            }}
            className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-900/75 text-cyan-200 border border-cyan-400/40"
          >
            JUMP
          </button>
          <button
            type="button"
            onClick={toggleSprint}
            className={`px-3 py-2 rounded-lg text-xs font-bold border ${
              sprint
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-900/75 text-cyan-300 border-cyan-500/40'
            }`}
          >
            {sprint ? 'RUN ON' : 'WALK'}
          </button>
          <button
            type="button"
            onClick={onResetAnchor}
            className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-900/75 text-slate-200 border border-slate-600"
          >
            RESET
          </button>
        </div>
        <button
          type="button"
          onClick={onRecordToggle}
          className={`px-4 py-3 rounded-xl text-xs font-bold tracking-wide border shadow-lg ${
            loopPhase === 'recording'
              ? 'bg-rose-600 text-white border-rose-400'
              : 'bg-violet-600 text-white border-violet-400'
          }`}
        >
          {loopPhase === 'recording' ? 'STOP & SPAWN ECHO' : 'RECORD ECHO'}
        </button>
      </div>
    </div>
  );
};
