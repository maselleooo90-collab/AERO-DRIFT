import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BOX_AR,
  SHOES,
  SIZES,
  START_IDX,
  type ShoeModel,
} from '@/src/data/shoes';
import { CustomCursor } from '@/src/components/CustomCursor';
import { HeroStage } from '@/src/components/HeroStage';
import { ThreeShoeLab } from '@/src/components/three/ThreeShoeLab';
import { TechBentoSection } from '@/src/components/TechBentoSection';
import { ColourwayArchiveSection } from '@/src/components/ColourwayArchiveSection';
import {
  BagSheet,
  SizeGuideDialog,
  type BagItem,
} from '@/src/components/BagAndSizeModals';
import {
  PurchaseCelebration,
  type BurstEvent,
} from '@/src/components/PurchaseCelebration';
import { Badge } from '@/src/components/ui/badge';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';

function applyThemeToRoot(shoe: ShoeModel) {

  const root = document.documentElement;
  for (const [k, v] of Object.entries(shoe.theme)) {
    root.style.setProperty(`--${k}`, v);
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', shoe.theme.bgA);
  }
  document.title = `${shoe.model} — Sneakers`;
}

export default function App() {
   const lenisOptions = {
    lerp: 0.07,           // Lower = smoother/slower glide (0.05 to 0.1 is the sweet spot)
    duration: 7,        // Duration of the scroll momentum
    smoothWheel: true,    // Smooths mouse wheel scrolling
    // wheelMultiplier: 0.8, // Slightly reduces distance per wheel tick for control
  };

  const [currentIdx, setCurrentIdx] = useState(START_IDX);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(5);
  const [wishlist, setWishlist] = useState<Set<number>>(() => new Set());
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [displayedSubtotal, setDisplayedSubtotal] = useState(132);
  const [bursts, setBursts] = useState<BurstEvent[]>([]);
  const [latestToast, setLatestToast] = useState<BurstEvent | null>(null);

  const displayedSubtotalRef = useRef(132);
  const burstIdRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const labRef = useRef<HTMLElement>(null);
  const shoe = SHOES[currentIdx];

  // Initial instant theme + boxAr
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--boxAr', BOX_AR.toFixed(6));
    applyThemeToRoot(SHOES[START_IDX]);
    void root.offsetHeight;
    root.classList.remove('notr');
  }, []);

  // Theme transitions on colourway switch
  useEffect(() => {
    applyThemeToRoot(SHOES[currentIdx]);
  }, [currentIdx]);

  // Escape closes dialogs
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSizeGuideOpen(false);
        setBagOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Slow cinematic inertia scroll on desktop (yields to 3D Lab OrbitControls, horizontal swipes, and open dialogs)
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduced.matches) return;

    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let animating = false;
    let rafId = 0;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const step = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.4) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        animating = false;
        return;
      }
      currentY += diff * 0.068;
      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        sizeGuideOpen ||
        bagOpen ||
        target?.closest('[data-no-smooth-scroll="false"]')
      ) {
        return;
      }
      // Let horizontal trackpad gestures step hero shoes
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      e.preventDefault();
      if (!animating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 33;
      else if (e.deltaMode === 2) dy *= window.innerHeight;

      targetY = Math.max(0, Math.min(maxScroll(), targetY + dy * 0.65));
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(step);
      }
    };

    const onNativeScroll = () => {
      if (!animating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
    };
  }, [sizeGuideOpen, bagOpen]);

  const bagCount = bagItems.reduce((sum, item) => sum + item.qty, 0);
  const actualSubtotal = bagItems.length === 0 ? 132 : 132 + bagCount * 140;

  // Fixed smooth count-up for shipping subtotal bar
  useEffect(() => {
    const target = Math.min(150, actualSubtotal);
    const startVal = displayedSubtotalRef.current;
    if (startVal === target) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      displayedSubtotalRef.current = target;
      setDisplayedSubtotal(target);
      return;
    }
    const startTime = performance.now();
    const dur = 900;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (target - startVal) * eased);
      displayedSubtotalRef.current = val;
      setDisplayedSubtotal(val);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [actualSubtotal]);

  const handleSelectShoe = useCallback((idx: number) => {
    setCurrentIdx(idx);
  }, []);

  const handleToggleWishlistAt = useCallback((idx: number) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }, []);

  const handleBagLanded = useCallback(
    (origin?: { x: number; y: number }) => {
      const sizeUs = SIZES[selectedSizeIdx].us;
      const addedShoe = SHOES[currentIdx];

      setBagItems((prev) => {
        const existing = prev.find(
          (i) => i.shoeIdx === currentIdx && i.sizeUs === sizeUs,
        );
        if (existing) {
          return prev.map((i) =>
            i.shoeIdx === currentIdx && i.sizeUs === sizeUs
              ? { ...i, qty: i.qty + 1 }
              : i,
          );
        }
        return [...prev, { shoeIdx: currentIdx, sizeUs, qty: 1 }];
      });

      const id = ++burstIdRef.current;
      const burst: BurstEvent = {
        id,
        x: origin?.x ?? window.innerWidth - 90,
        y: origin?.y ?? window.innerHeight - 70,
        shoe: addedShoe,
        sizeUs,
      };
      setBursts((prev) => [...prev, burst]);
      setLatestToast(burst);

      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 900);

      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setLatestToast(null);
      }, 3400);
    },
    [currentIdx, selectedSizeIdx],
  );

  const handleUpdateQty = useCallback(
    (shoeIdx: number, sizeUs: string, delta: number) => {
      setBagItems((prev) =>
        prev
          .map((item) =>
            item.shoeIdx === shoeIdx && item.sizeUs === sizeUs
              ? { ...item, qty: item.qty + delta }
              : item,
          )
          .filter((item) => item.qty > 0),
      );
    },
    [],
  );

  const scrollToLab = () => {
    if (!labRef.current) return;
    const top = labRef.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <ReactLenis root options={lenisOptions}>
      <div className="stage-bg min-h-screen w-full relative">
        {/* Shared Hexagon SVG symbol */}
        <svg style={{ display: 'none' }} aria-hidden="true">
          <symbol id="hexS" viewBox="0 0 100 112">
            <path
            d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z"
            fill="#fff"
            stroke="var(--hexS)"
            strokeWidth="8"
            strokeLinejoin="round"
          />
        </symbol>
      </svg>

      {/* Custom Fluid Spring Cursor */}
      <CustomCursor />

      {/* 1. Enlarged Hero Showcase + Click/Drag-to-Bag + Magnetic Follow + Three.js Backdrop */}
      <HeroStage
        currentIdx={currentIdx}
        onSelectShoe={handleSelectShoe}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onToggleWishlist={() => handleToggleWishlistAt(currentIdx)}
        isWishlisted={wishlist.has(currentIdx)}
        onOpenBag={() => setBagOpen(true)}
        onBagLanded={handleBagLanded}
        bagCount={bagCount}
        subtotal={displayedSubtotal}
        onScrollToLab={scrollToLab}
      />

      {/* 2. Interactive Three.js 3D Sneaker Engineering Lab */}
      <section
        ref={labRef}
        id="lab-section"
        className="py-16 md:py-24 px-4 sm:px-6 md:px-12"
        aria-label="Interactive 3D Sneaker Anatomy Lab"
      >
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div>
              <Badge variant="default" className="mb-3">
                INTERACTIVE 3D STUDIO
              </Badge>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--ink)]">
                Inspect every structural layer in 3D.
              </h2>
            </div>
            <p className="max-w-md text-sm md:text-base font-medium text-[var(--sub)]">
              Slide the exploded view control to separate the carbon torsion spine,
              Plushfoam midsole, and 3D knit upper in real time.
            </p>
          </motion.div>

          <ThreeShoeLab shoe={shoe} />
        </div>
      </section>

      {/* 3. Aceternity BentoGrid & Spotlight Architecture Section */}
      <TechBentoSection
        shoe={shoe}
        onAddToBag={() => handleBagLanded()}
      />

      {/* 4. 12 Colourway Archive & Marquee */}
      <ColourwayArchiveSection
        currentIdx={currentIdx}
        wishlist={wishlist}
        onSelectShoe={handleSelectShoe}
        onToggleWishlistAt={handleToggleWishlistAt}
      />

      {/* 5. Purchase Burst Particles & Floating Added-to-Bag Toast */}
      <PurchaseCelebration
        bursts={bursts}
        latestToast={latestToast}
        onOpenBag={() => setBagOpen(true)}
        onDismissToast={() => setLatestToast(null)}
      />

      {/* 6. Size Guide & Shopping Bag Modals */}
      <SizeGuideDialog
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        shoe={shoe}
        selectedSizeIdx={selectedSizeIdx}
        onSelectSize={setSelectedSizeIdx}
      />

      <BagSheet
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bagItems}
        subtotal={bagCount * 140}
        onUpdateQty={handleUpdateQty}
        onCheckoutComplete={() => setBagItems([])}
      />
    </div>
    </ReactLenis>
  );
}
