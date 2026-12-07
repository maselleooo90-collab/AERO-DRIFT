import React from 'react';
import { cn } from '@/src/lib/utils';
import { SpotlightCard } from './SpotlightCard';

export function BentoGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 md:grid-cols-6 gap-5 auto-rows-[minmax(190px,auto)]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function BentoGridItem({
  className,
  eyebrow,
  title,
  description,
  metric,
  icon,
  children,
}: {
  className?: string;
  eyebrow: string;
  title: string;
  description: string;
  metric?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <SpotlightCard className={cn('flex flex-col justify-between', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2.5">
          {icon && (
            <div className="grid place-items-center w-10 h-10 rounded-2xl bg-[var(--esp)] text-[var(--gold)] shadow-sm shrink-0">
              {icon}
            </div>
          )}
          <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--sub)]">
            {eyebrow}
          </span>
        </div>
        {metric && (
          <span className="font-mono-tech text-sm font-bold text-[var(--ink)] bg-white/80 px-2.5 py-1 rounded-lg">
            {metric}
          </span>
        )}
      </div>

      {children && <div className="my-4">{children}</div>}

      <div>
        <h3 className="font-display text-xl font-extrabold tracking-tight text-[var(--ink)]">
          {title}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-[var(--sub)] leading-relaxed">
          {description}
        </p>
      </div>
    </SpotlightCard>
  );
}
