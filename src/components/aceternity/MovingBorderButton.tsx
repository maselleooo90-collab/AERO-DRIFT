import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface MovingBorderButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

export function MovingBorderButton({
  children,
  className,
  ...props
}: MovingBorderButtonProps) {
  return (
    <button
      className={cn(
        'group relative inline-flex h-12 overflow-hidden rounded-2xl p-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)] cursor-pointer',
        className,
      )}
      {...props}
    >
      <motion.span
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-[-150%]"
        style={{
          background:
            'conic-gradient(from 90deg at 50% 50%, var(--gold) 0%, var(--tip) 25%, transparent 55%, var(--gold) 100%)',
        }}
      />
      <span className="relative z-10 inline-flex h-full w-full items-center justify-center gap-2 rounded-[14px] bg-[var(--esp)] px-6 text-sm font-extrabold tracking-tight text-[var(--gold)] transition-transform duration-200 group-hover:scale-[0.99] whitespace-nowrap">
        {children}
      </span>
    </button>
  );
}
