import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[var(--esp)] text-[var(--gold)]',
        accent: 'bg-[var(--burnt)] text-white',
        surface: 'bg-white text-[var(--keyInk)] shadow-sm',
        outline:
          'border border-[color-mix(in_srgb,var(--ink)_24%,transparent)] text-[var(--ink)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
