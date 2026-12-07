import * as React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface TabsContextValue {
  value: string;
  onValueChange: (val: string) => void;
  layoutId: string;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

export function Tabs({
  value,
  onValueChange,
  className,
  children,
}: {
  value: string;
  onValueChange: (val: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const layoutId = React.useId();
  return (
    <TabsContext.Provider value={{ value, onValueChange, layoutId }}>
      <div className={cn('w-full', className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center gap-1 rounded-2xl p-1 bg-[color-mix(in_srgb,var(--ink)_10%,transparent)]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error('TabsTrigger must be used inside Tabs');
  const active = ctx.value === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        'relative px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]',
        active ? 'text-[var(--gold)]' : 'text-[var(--ink)] opacity-75 hover:opacity-100',
        className,
      )}
    >
      {active && (
        <motion.span
          layoutId={`tab-pill-${ctx.layoutId}`}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="absolute inset-0 rounded-xl bg-[var(--esp)] shadow-sm"
        />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
