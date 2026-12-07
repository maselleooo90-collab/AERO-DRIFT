import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Minus, Plus, ShoppingBag, Truck, Sparkles } from 'lucide-react';
import { SIZES, SHOES, type ShoeModel } from '@/src/data/shoes';
import { FitShoeImage } from './FitShoeImage';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';

export interface BagItem {
  shoeIdx: number;
  sizeUs: string;
  qty: number;
}

export function SizeGuideDialog({
  open,
  onClose,
  shoe,
  selectedSizeIdx,
  onSelectSize,
}: {
  open: boolean;
  onClose: () => void;
  shoe: ShoeModel;
  selectedSizeIdx: number;
  onSelectSize: (idx: number) => void;
}) {
  const curSize = SIZES[selectedSizeIdx];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-no-smooth-scroll="true"
          className="fixed inset-0 z-50 grid place-items-center p-4 sm:p-5 bg-[color-mix(in_srgb,var(--sh)_52%,transparent)] backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white text-[var(--keyInk)] p-5 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-4 mb-2">
              <div>
                <Badge variant="default" className="mb-1.5">SIZE GUIDE</Badge>
                <h3 className="font-display text-xl sm:text-2xl font-black tracking-tight">
                  {shoe.model} — {shoe.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close size guide"
                className="w-9 h-9 rounded-full bg-[var(--disc)] grid place-items-center hover:scale-105 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[var(--sub)] font-medium mb-4">
              True to size for road and track mileage. Select your US fit:
            </p>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-5">
              {SIZES.map((sz, idx) => {
                const active = idx === selectedSizeIdx;
                return (
                  <button
                    key={sz.us}
                    type="button"
                    onClick={() => onSelectSize(idx)}
                    className={`rounded-xl py-2.5 px-2 text-center transition cursor-pointer ${
                      active
                        ? 'bg-[var(--esp)] text-[var(--gold)] shadow-md'
                        : 'bg-[var(--disc)] text-[var(--keyInk)] hover:brightness-95'
                    }`}
                  >
                    <div className="font-mono-tech text-sm font-bold">US {sz.us}</div>
                    <div className="font-mono-tech text-[11px] opacity-75">
                      EU {sz.eu} · UK {sz.uk}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-black/10 text-xs font-bold">
              <span className="font-mono-tech">
                Selected: US {curSize.us} · EU {curSize.eu} · {curSize.cm} cm
              </span>
              <Button size="sm" onClick={onClose}>
                Confirm Fit
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function BagSheet({
  open,
  onClose,
  items,
  subtotal,
  onUpdateQty,
  onCheckoutComplete,
}: {
  open: boolean;
  onClose: () => void;
  items: BagItem[];
  subtotal: number;
  onUpdateQty: (shoeIdx: number, sizeUs: string, delta: number) => void;
  onCheckoutComplete: () => void;
}) {
  const [orderedSnapshot, setOrderedSnapshot] = useState<{
    items: BagItem[];
    total: number;
    orderId: string;
  } | null>(null);

  const handleCheckout = () => {
    if (items.length === 0) return;
    setOrderedSnapshot({
      items: [...items],
      total: subtotal,
      orderId: `AD-${Math.floor(100000 + Math.random() * 900000)}`,
    });
    onCheckoutComplete();
  };

  const handleClose = () => {
    setOrderedSnapshot(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          data-no-smooth-scroll="true"
          className="fixed inset-0 z-50 flex justify-end bg-[color-mix(in_srgb,var(--sh)_52%,transparent)] backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white text-[var(--keyInk)] p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
          >
            {orderedSnapshot ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 flex flex-col items-center justify-center text-center py-8"
              >
                <div className="relative mb-6">
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1.35, opacity: 0 }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full border-2 border-[var(--tip)]"
                  />
                  <div className="w-20 h-20 rounded-full bg-[var(--esp)] text-[var(--gold)] grid place-items-center shadow-xl">
                    <svg viewBox="0 0 36 36" className="w-10 h-10" fill="none">
                      <motion.path
                        d="M8 18.5 L15 25.5 L28 11.5"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </svg>
                  </div>
                </div>

                <Badge variant="default" className="mb-3">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Order #{orderedSnapshot.orderId}
                </Badge>

                <h3 className="font-display text-3xl font-black tracking-tight">
                  Order Confirmed
                </h3>
                <p className="mt-2 text-sm text-[var(--sub)] font-medium max-w-xs">
                  Your Aero Drift dispatch is queued with complimentary express delivery.
                </p>

                <div className="mt-6 w-full rounded-2xl bg-[var(--disc)] p-4 space-y-2.5 text-left">
                  {orderedSnapshot.items.map((item) => {
                    const s = SHOES[item.shoeIdx];
                    return (
                      <div
                        key={`${item.shoeIdx}-${item.sizeUs}`}
                        className="flex items-center justify-between text-xs font-bold"
                      >
                        <span>
                          {item.qty}× {s.model} ({s.name}) · US {item.sizeUs}
                        </span>
                        <span className="font-mono-tech">${item.qty * 140}</span>
                      </div>
                    );
                  })}
                  <div className="pt-2 border-t border-black/10 flex items-center justify-between text-sm font-black">
                    <span>Total Paid</span>
                    <span className="font-mono-tech">${orderedSnapshot.total}</span>
                  </div>
                </div>

                <Button size="lg" className="mt-8 w-full" onClick={handleClose}>
                  Continue Exploring
                </Button>
              </motion.div>
            ) : (
              <>
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-black/10">
                    <div className="flex items-center gap-2.5">
                      <ShoppingBag className="w-5 h-5" />
                      <h3 className="font-display text-xl font-black">Your Bag</h3>
                    </div>
                    <button
                      type="button"
                      onClick={handleClose}
                      aria-label="Close bag"
                      className="w-9 h-9 rounded-full bg-[var(--disc)] grid place-items-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-4 rounded-2xl bg-[var(--disc)] p-3.5 flex items-center gap-3 text-xs font-bold">
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>
                      {subtotal >= 150
                        ? 'Free Express Shipping unlocked!'
                        : `Add $${150 - subtotal} more for free express shipping`}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                    {items.length === 0 ? (
                      <p className="text-sm text-[var(--sub)] py-8 text-center">
                        Your bag is empty. Drag the hero sneaker onto B or click Add to bag.
                      </p>
                    ) : (
                      items.map((item) => {
                        const s = SHOES[item.shoeIdx];
                        return (
                          <motion.div
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            key={`${item.shoeIdx}-${item.sizeUs}`}
                            className="flex items-center gap-4 rounded-2xl border border-black/10 p-3"
                          >
                            <div
                              className="w-20 p-2 rounded-xl shrink-0"
                              style={{ background: s.theme.disc }}
                            >
                              <FitShoeImage shoe={s} width={s.sheet ? 1600 : 420} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-display font-extrabold text-sm truncate">
                                {s.model}
                              </div>
                              <div className="font-mono-tech text-xs opacity-70">
                                {s.name} · US {item.sizeUs} · $140
                              </div>
                              <div className="mt-2 flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="Decrease quantity"
                                  onClick={() => onUpdateQty(item.shoeIdx, item.sizeUs, -1)}
                                  className="w-6 h-6 rounded-full bg-[var(--disc)] grid place-items-center cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="font-mono-tech text-xs font-bold w-5 text-center">
                                  {item.qty}
                                </span>
                                <button
                                  type="button"
                                  aria-label="Increase quantity"
                                  onClick={() => onUpdateQty(item.shoeIdx, item.sizeUs, 1)}
                                  className="w-6 h-6 rounded-full bg-[var(--disc)] grid place-items-center cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-black/10 space-y-3">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span>Bag Subtotal</span>
                    <span className="font-mono-tech text-lg">${subtotal}</span>
                  </div>
                  <Button
                    size="lg"
                    className="w-full"
                    disabled={items.length === 0}
                    onClick={handleCheckout}
                  >
                    <span>Checkout · ${subtotal}</span>
                  </Button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
