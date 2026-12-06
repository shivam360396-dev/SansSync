import React from 'react';

export type Theme = 'chrono' | 'temple' | 'void';

interface Props {
  onSelect: (theme: Theme) => void;
}

export const ThemeSelector: React.FC<Props> = ({ onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#080d19] text-white">
      <h1 className="text-4xl font-bold mb-6">Select a World Theme</h1>
      <div className="grid gap-4">
        <button
          className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded"
          onClick={() => onSelect('chrono')}
        >
          CHRONO CITY
        </button>
        <button
          className="px-6 py-3 bg-orange-600 hover:bg-orange-500 rounded"
          onClick={() => onSelect('temple')}
        >
          LOST TEMPLE
        </button>
        <button
          className="px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded"
          onClick={() => onSelect('void')}
        >
          VOID STATION
        </button>
      </div>
    </div>
  );
};
