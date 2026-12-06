import './index.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-5 bg-gradient-to-b from-[#050a18] via-[#0b132b] to-[#110c24] text-slate-100 p-6">
      <div className="inline-block rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-[11px] font-bold tracking-widest text-violet-300">
        3D TIME-LOOP ADVENTURE
      </div>

      <h1 className="text-4xl sm:text-5xl font-black tracking-[0.22em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 text-center">
        SANSSYNC
      </h1>

      <p className="max-w-md text-sm text-center text-slate-300 leading-relaxed">
        Welcome{context.username ? `, u/${context.username}` : ''}. Record your timeline, spawn a translucent Echo of your past self, and restore Chrono City.
      </p>

      <button
        type="button"
        className="px-7 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold tracking-wider text-sm cursor-pointer transition shadow-[0_0_24px_rgba(0,240,255,0.3)]"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        PLAY CHAPTER 01
      </button>

      <div className="text-xs text-slate-400">
        WASD / Arrows to Move • [E] Record Echo • [Shift] Sprint
      </div>
    </div>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <Splash />
    </StrictMode>
  );
}
