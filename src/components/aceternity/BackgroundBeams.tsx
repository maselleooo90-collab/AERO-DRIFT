import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

export function BackgroundBeams({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden',
        className,
      )}
    >
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, color-mix(in srgb, var(--ink) 30%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--ink) 30%, transparent) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage:
            'radial-gradient(ellipse 80% 60% at 50% 45%, #000 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 60% at 50% 45%, #000 35%, transparent 100%)',
        }}
      />

      <motion.div
        animate={{ x: ['-15%', '115%'] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
        className="absolute top-[18%] h-[1px] w-[38%]"
        style={{
          background:
            'linear-gradient(90deg, transparent, var(--gold), var(--tip), transparent)',
          opacity: 0.55,
        }}
      />
      <motion.div
        animate={{ x: ['115%', '-20%'] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear', delay: 2 }}
        className="absolute bottom-[22%] h-[1px] w-[42%]"
        style={{
          background:
            'linear-gradient(90deg, transparent, var(--tip), var(--gold), transparent)',
          opacity: 0.45,
        }}
      />
    </div>
  );
}
