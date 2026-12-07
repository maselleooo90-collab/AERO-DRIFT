import * as React from 'react';
import { cn } from '@/src/lib/utils';

interface SliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  ariaLabel?: string;
  className?: string;
}

export function Slider({
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  ariaLabel = 'Slider',
  className,
}: SliderProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className={cn('relative flex items-center w-full h-7 select-none', className)}>
      <div className="relative w-full h-2.5 rounded-full bg-white/80 shadow-inner overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[var(--esp)]"
          style={{ width: `${pct}%` }}
        >
          <div className="absolute right-0 top-0 bottom-0 w-2.5 bg-[var(--tip)]" />
        </div>
      </div>
      <div
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-[3px] border-[var(--esp)] shadow-md"
        style={{ left: `${pct}%` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
    </div>
  );
}
