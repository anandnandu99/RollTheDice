import React from 'react';
import { playChipSound } from '../utils/audio';

interface ChipProps {
  key?: React.Key;
  value: number;
  selected?: boolean;
  disabled?: boolean;
  onClick: (val: number) => void;
}

const CHIP_STYLES: Record<number, { bg: string; border: string; stripe: string; text: string }> = {
  10: {
    bg: 'from-blue-600 to-blue-800',
    border: 'border-blue-300',
    stripe: 'bg-blue-200',
    text: 'text-white',
  },
  25: {
    bg: 'from-emerald-600 to-emerald-800',
    border: 'border-emerald-300',
    stripe: 'bg-emerald-200',
    text: 'text-white',
  },
  50: {
    bg: 'from-amber-600 to-amber-800',
    border: 'border-amber-300',
    stripe: 'bg-amber-200',
    text: 'text-white',
  },
  100: {
    bg: 'from-slate-800 to-black',
    border: 'border-slate-400',
    stripe: 'bg-white',
    text: 'text-amber-300',
  },
  250: {
    bg: 'from-purple-700 to-purple-950',
    border: 'border-purple-300',
    stripe: 'bg-purple-200',
    text: 'text-white',
  },
  500: {
    bg: 'from-rose-600 to-rose-900',
    border: 'border-rose-300',
    stripe: 'bg-rose-200',
    text: 'text-amber-200',
  },
};

export function Chip({ value, selected, disabled, onClick }: ChipProps) {
  const style = CHIP_STYLES[value] || CHIP_STYLES[10];

  return (
    <button
      id={`chip-${value}`}
      type="button"
      disabled={disabled}
      onClick={() => {
        playChipSound();
        onClick(value);
      }}
      className={`relative group cursor-pointer transition-all duration-150 transform hover:-translate-y-1 active:translate-y-0.5 disabled:opacity-40 disabled:pointer-events-none disabled:transform-none ${
        selected ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-slate-900 -translate-y-1' : ''
      }`}
    >
      <div
        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br ${style.bg} border-2 border-dashed ${style.border} shadow-[0_6px_12px_rgba(0,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.4)] flex items-center justify-center relative overflow-hidden`}
      >
        {/* Casino Chip Ring Details */}
        <div className="absolute inset-1 rounded-full border border-white/20 flex items-center justify-center">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-950/80 border border-white/30 flex items-center justify-center shadow-inner">
            <span className={`text-[11px] sm:text-xs font-black font-mono tracking-tight ${style.text}`}>
              ${value}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
