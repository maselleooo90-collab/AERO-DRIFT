import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import type { ShoeModel } from '@/src/data/shoes';
import { FitShoeImage } from './FitShoeImage';

export interface BurstEvent {
  id: number;
  x: number;
  y: number;
  shoe: ShoeModel;
  sizeUs: string;
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + (i % 2) * 0.18;
  const dist = 64 + (i % 4) * 26;
  return {
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist - 14,
    rot: (i % 2 === 0 ? 1 : -1) * (120 + i * 24),
    size: 7 + (i % 3) * 3,
    tone: i % 3 === 0 ? 'var(--gold)' : i % 3 === 1 ? 'var(--tip)' : 'var(--burnt)',
  };
});

export function PurchaseCelebration({
  bursts,
  latestToast,
  onOpenBag,
  onDismissToast,
}: {
  bursts: BurstEvent[];
  latestToast: BurstEvent | null;
  onOpenBag: () => void;
  onDismissToast: () => void;
}) {
  return (
    <>
      {/* Radial 3D Particle Bursts */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      >
        <AnimatePresence>
          {bursts.map((b) => (
            <div
              key={b.id}
              className="fixed"
              style={{ left: b.x, top: b.y }}
            >
              <motion.div
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 2.3, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-2 border-[var(--gold)]"
              />
              {PARTICLES.map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0.4, rotate: 0, opacity: 1 }}
                  animate={{
                    x: p.dx,
                    y: p.dy,
                    scale: [0.6, 1.15, 0],
                    rotate: p.rot,
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-sm shadow-sm"
                  style={{
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.tone,
                  }}
                />
              ))}
            </div>
          ))}
        </AnimatePresence>
      </div>

      {/* Floating Added-to-Bag Purchase Toast */}
      <div className="pointer-events-none fixed bottom-5 right-5 left-5 sm:left-auto z-[65] flex justify-end">
        <AnimatePresence>
          {latestToast && (
            <motion.div
              key={latestToast.id}
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="pointer-events-auto flex items-center gap-3.5 rounded-2xl bg-white text-[var(--keyInk)] p-3 pr-4 shadow-[0_18px_42px_color-mix(in_srgb,var(--sh)_28%,transparent)] border border-black/5 max-w-sm w-full sm:w-auto"
            >
              <div
                className="w-14 p-1.5 rounded-xl shrink-0"
                style={{ background: latestToast.shoe.theme.disc }}
              >
                <FitShoeImage
                  shoe={latestToast.shoe}
                  width={latestToast.shoe.sheet ? 1600 : 420}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--burnt)]">
                  <ShoppingBag className="w-3 h-3" />
                  <span>Added to Bag</span>
                </div>
                <div className="font-display text-sm font-black truncate">
                  {latestToast.shoe.model} · {latestToast.shoe.name}
                </div>
                <div className="font-mono-tech text-[11px] opacity-70">
                  US {latestToast.sizeUs} · $140
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onDismissToast();
                  onOpenBag();
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[var(--esp)] text-[var(--gold)] px-3 py-2 text-xs font-extrabold whitespace-nowrap cursor-pointer hover:brightness-110 transition"
              >
                <span>Bag</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
