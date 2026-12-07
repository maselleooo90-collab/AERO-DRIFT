import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { ChevronDown, Sparkles } from 'lucide-react';
import {
  BOX_AR,
  SHOES,
  proxyUrl,
  type ShoeModel,
} from '@/src/data/shoes';
import { FitShoeImage } from './FitShoeImage';
import { ThreeHeroBackdrop } from './three/ThreeHeroBackdrop';

interface HeroStageProps {
  currentIdx: number;
  onSelectShoe: (idx: number, dirOverride?: number) => void;
  onOpenSizeGuide: () => void;
  onToggleWishlist: () => void;
  isWishlisted: boolean;
  onOpenBag: () => void;
  onBagLanded: (origin?: { x: number; y: number }) => void;
  bagCount: number;
  subtotal: number;
  onScrollToLab: () => void;
}

export function HeroStage({
  currentIdx,
  onSelectShoe,
  onOpenSizeGuide,
  onToggleWishlist,
  isWishlisted,
  onOpenBag,
  onBagLanded,
  bagCount,
  subtotal,
  onScrollToLab,
}: HeroStageProps) {
  const shoe = SHOES[currentIdx];
  const [introDone, setIntroDone] = useState(false);
  const [displayedModel, setDisplayedModel] = useState(shoe.model);
  const [giantKey, setGiantKey] = useState(0);
  const [prevShoeIdx, setPrevShoeIdx] = useState<number | null>(null);
  const [transitionDir, setTransitionDir] = useState(1);

  // Drag-and-drop state
  const [isDraggingShoe, setIsDraggingShoe] = useState(false);
  const [isNearBagDrop, setIsNearBagDrop] = useState(false);

  const stageRef = useRef<HTMLElement>(null);
  const shoeWrapRef = useRef<HTMLDivElement>(null);
  const shoeFloatRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const giantMeasureRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const bagKeyRef = useRef<HTMLSpanElement>(null);
  const bagDropZoneRef = useRef<HTMLDivElement>(null);
  const bagBadgeRef = useRef<HTMLSpanElement>(null);
  const wishKeyRef = useRef<HTMLSpanElement>(null);

  const refEmRef = useRef<number | null>(null);
  const prevIdxRef = useRef(currentIdx);
  const swapTimersRef = useRef<number[]>([]);
  const mouseTargetRef = useRef({ x: 0, y: 0, clientX: -9999, clientY: -9999 });
  const mouseSmoothedRef = useRef({ x: 0, y: 0 });
  const magRef = useRef({ x: 0, y: 0, rotY: 0, rotX: 0 });
  const floatStartRef = useRef(performance.now());
  const autoTimerRef = useRef<number | null>(null);

  // Dragging refs (zero re-render per pointermove)
  const dragStateRef = useRef<{
    active: boolean;
    dragging: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    vx: number;
    vy: number;
    flyer: HTMLDivElement | null;
    shiftKey: boolean;
  }>({
    active: false,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    vx: 0,
    vy: 0,
    flyer: null,
    shiftKey: false,
  });

  // Scroll-linked subtle depth parallax
  const { scrollY } = useScroll();
  const heroScrollY = useTransform(scrollY, [0, 700], [0, 72]);
  const heroScrollOpacity = useTransform(scrollY, [0, 680], [1, 0.28]);

  const isMobile = () =>
    window.matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)').matches;

  const isReduced = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getU = () => {
    if (isMobile()) {
      return Math.min(window.innerWidth / 430, window.innerHeight / 860);
    }
    return Math.min(window.innerWidth / 1440, window.innerHeight / 900);
  };

  const getSelMetrics = () =>
    isMobile() ? { tw: 46, tg: 8, vis: 5 } : { tw: 82, tg: 22, vis: 7 };

  const computeGiantScale = useCallback((modelName: string) => {
    const measurer = giantMeasureRef.current;
    if (!measurer) return;
    const measureWord = (text: string) => {
      measurer.innerHTML = '';
      text.split(' ').forEach((word, wi) => {
        if (wi > 0) {
          const sp = document.createElement('span');
          sp.className = 'sp';
          measurer.appendChild(sp);
        }
        const w = document.createElement('span');
        w.className = 'w';
        w.textContent = word;
        measurer.appendChild(w);
      });
      return measurer.getBoundingClientRect().width / 100;
    };

    if (!refEmRef.current) {
      refEmRef.current = measureWord('Aero Drift');
    }
    const curEm = measureWord(modelName);
    const gk = curEm > 0 ? Math.min(1, refEmRef.current / curEm) : 1;
    document.documentElement.style.setProperty('--gk', gk.toFixed(5));
  }, []);

  const stopAutoplay = useCallback(() => {
    if (autoTimerRef.current) {
      clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const updateSelectorPositions = useCallback((fromIdx: number, toIdx: number, instant: boolean) => {
    const { tw, tg, vis } = getSelMetrics();
    const viewW = vis * tw + (vis - 1) * tg;
    const trackW = SHOES.length * tw + (SHOES.length - 1) * tg;
    const center = toIdx * (tw + tg) + tw / 2;
    const shift = Math.max(0, Math.min(center - viewW / 2, trackW - viewW));

    if (trackRef.current) {
      if (instant) {
        const prevTr = trackRef.current.style.transition;
        trackRef.current.style.transition = 'none';
        trackRef.current.style.transform = `translateX(calc(${-shift} * var(--u)))`;
        void trackRef.current.offsetWidth;
        trackRef.current.style.transition = prevTr;
      } else {
        trackRef.current.style.transform = `translateX(calc(${-shift} * var(--u)))`;
      }
    }

    const pillEl = pillRef.current;
    if (pillEl) {
      const toU = toIdx * (tw + tg);
      pillEl.getAnimations().forEach((a) => a.cancel());
      if (instant || isReduced()) {
        pillEl.style.transform = `translateX(calc(${toU} * var(--u)))`;
      } else {
        const u = getU();
        const fromPx = fromIdx * (tw + tg) * u;
        const toPx = toU * u;
        const anim = pillEl.animate(
          [
            { transform: `translateX(${fromPx}px)` },
            { transform: `translateX(${toPx}px)` },
          ],
          { duration: 750, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' },
        );
        anim.finished
          .then(() => {
            anim.cancel();
            pillEl.style.transform = `translateX(calc(${toU} * var(--u)))`;
          })
          .catch(() => {});
      }
    }
  }, []);

  useEffect(() => {
    const prev = prevIdxRef.current;
    if (prev !== currentIdx) {
      swapTimersRef.current.forEach((t) => clearTimeout(t));
      swapTimersRef.current = [];

      const dir = currentIdx > prev ? 1 : -1;
      setTransitionDir(dir);
      setPrevShoeIdx(prev);
      updateSelectorPositions(prev, currentIdx, false);

      if (shadowRef.current && !isReduced()) {
        shadowRef.current.getAnimations().forEach((a) => a.cancel());
        shadowRef.current.animate(
          [{ opacity: 1 }, { opacity: 0.35, offset: 0.35 }, { opacity: 1 }],
          { duration: 1100, easing: 'ease-in-out' },
        );
      }

      const timer = window.setTimeout(
        () => {
          computeGiantScale(SHOES[currentIdx].model);
          setDisplayedModel(SHOES[currentIdx].model);
          setGiantKey((k) => k + 1);
        },
        isReduced() ? 0 : 240,
      );

      const clearPrev = window.setTimeout(() => {
        setPrevShoeIdx(null);
      }, 420);

      swapTimersRef.current.push(timer, clearPrev);
      prevIdxRef.current = currentIdx;
    }
  }, [currentIdx, computeGiantScale, updateSelectorPositions]);

  useEffect(() => {
    let done = false;
    const finishIntro = () => {
      if (done) return;
      done = true;
      computeGiantScale(SHOES[currentIdx].model);
      updateSelectorPositions(currentIdx, currentIdx, true);
      setIntroDone(true);
      floatStartRef.current = performance.now();
    };

    const imgs = [
      proxyUrl(SHOES[currentIdx].url, 3504),
      proxyUrl(SHOES[3].url, 1600),
    ];
    const waitImg = (src: string) =>
      new Promise<void>((res) => {
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        img.onload = () => res();
        img.onerror = () => res();
        img.src = src;
      });

    const ready = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      ...imgs.map(waitImg),
    ]);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        refEmRef.current = null;
        computeGiantScale(SHOES[prevIdxRef.current].model);
      });
    }
    Promise.race([ready, new Promise((r) => setTimeout(r, 1800))]).then(finishIntro);
    const fail = setTimeout(finishIntro, 3000);
    return () => clearTimeout(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!introDone || isReduced()) return;
    autoTimerRef.current = window.setInterval(() => {
      if (dragStateRef.current.active) return;
      onSelectShoe((prevIdxRef.current + 1) % SHOES.length, 1);
    }, 4800);
    return () => stopAutoplay();
  }, [introDone, onSelectShoe, stopAutoplay]);

  useEffect(() => {
    const onResize = () => {
      refEmRef.current = null;
      computeGiantScale(SHOES[prevIdxRef.current].model);
      updateSelectorPositions(prevIdxRef.current, prevIdxRef.current, true);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [computeGiantScale, updateSelectorPositions]);

  // Single rAF loop: hover parallax + magnetic proximity cursor follow + idle float
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onMove = (e: PointerEvent) => {
      if (!fine.matches || isMobile() || isReduced()) return;
      mouseTargetRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseTargetRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      mouseTargetRef.current.clientX = e.clientX;
      mouseTargetRef.current.clientY = e.clientY;
    };
    const onLeave = () => {
      mouseTargetRef.current.x = 0;
      mouseTargetRef.current.y = 0;
      mouseTargetRef.current.clientX = -9999;
      mouseTargetRef.current.clientY = -9999;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let rafId = 0;
    const tick = (now: number) => {
      const stage = stageRef.current;
      const pxEls = stage ? Array.from(stage.querySelectorAll<HTMLElement>('.px')) : [];
      if (isReduced() || isMobile()) {
        pxEls.forEach((el) => {
          el.style.translate = '';
        });
        if (shoeFloatRef.current) shoeFloatRef.current.style.transform = '';
        if (shadowRef.current) {
          shadowRef.current.style.scale = '';
          shadowRef.current.style.translate = '';
        }
      } else {
        const sm = mouseSmoothedRef.current;
        const tg = mouseTargetRef.current;
        sm.x += (tg.x - sm.x) * 0.07;
        sm.y += (tg.y - sm.y) * 0.07;
        const u = getU();

        pxEls.forEach((el) => {
          const d = Number(el.dataset.d || 0);
          el.style.translate = `${(-sm.x * d * u).toFixed(2)}px ${(-sm.y * d * 0.6 * u).toFixed(2)}px`;
        });

        // Magnetic proximity follow when cursor is near the hero sneaker
        let targetMagX = 0;
        let targetMagY = 0;
        let targetRotY = sm.x * 11;
        let targetRotX = -sm.y * 6;

        if (shoeWrapRef.current && tg.clientX > -1000 && !dragStateRef.current.dragging) {
          const rect = shoeWrapRef.current.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = tg.clientX - cx;
          const dy = tg.clientY - cy;
          const dist = Math.hypot(dx, dy);
          const radius = Math.max(rect.width * 0.85, 340);

          if (dist < radius) {
            const strength = Math.pow(1 - dist / radius, 0.75);
            // Pull sneaker smoothly toward cursor and hold position near cursor
            targetMagX = Math.max(-90, Math.min(90, dx * 0.38 * (0.4 + strength * 0.6)));
            targetMagY = Math.max(-60, Math.min(60, dy * 0.34 * (0.4 + strength * 0.6)));
            targetRotY = Math.max(-22, Math.min(22, (dx / radius) * 26));
            targetRotX = Math.max(-14, Math.min(14, (-dy / radius) * 18));
          }
        }

        const mag = magRef.current;
        mag.x += (targetMagX - mag.x) * 0.1;
        mag.y += (targetMagY - mag.y) * 0.1;
        mag.rotY += (targetRotY - mag.rotY) * 0.1;
        mag.rotX += (targetRotX - mag.rotX) * 0.1;

        const bob = introDone
          ? Math.sin(((now - floatStartRef.current) * Math.PI * 2) / 4200)
          : 0;

        if (shoeFloatRef.current) {
          shoeFloatRef.current.style.transform = `translate3d(${(mag.x + sm.x * 8 * u).toFixed(2)}px, ${(mag.y + bob * -8 * u).toFixed(2)}px, 0) rotateY(${mag.rotY.toFixed(3)}deg) rotateX(${mag.rotX.toFixed(3)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.scale = `${(1 + bob * 0.05).toFixed(4)} 1`;
          shadowRef.current.style.translate = `${(mag.x * 0.65).toFixed(2)}px 0px`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [introDone]);

  // Horizontal trackpad swipe & touch swipe on hero stage (vertical scroll stays smooth)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let lastStep = 0;
    const onWheel = (e: WheelEvent) => {
      if (isMobile()) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
        e.preventDefault();
        const now = performance.now();
        if (now - lastStep < 900) return;
        lastStep = now;
        stopAutoplay();
        const dir = e.deltaX > 0 ? 1 : -1;
        const next = Math.max(0, Math.min(SHOES.length - 1, prevIdxRef.current + dir));
        if (next !== prevIdxRef.current) onSelectShoe(next, dir);
      }
    };

    let tx = 0;
    let ty = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || dragStateRef.current.active) return;
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length !== 1 || dragStateRef.current.active) return;
      const dx = e.changedTouches[0].clientX - tx;
      const dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        stopAutoplay();
        const dir = dx < 0 ? 1 : -1;
        const next = Math.max(0, Math.min(SHOES.length - 1, prevIdxRef.current + dir));
        if (next !== prevIdxRef.current) onSelectShoe(next, dir);
      }
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchend', onTouchEnd);
    };
  }, [onSelectShoe, stopAutoplay]);

  // Helper: create a cropped flyer DOM node matching shoeWrap dimensions
  const createFlyerElement = useCallback((s: ShoeModel, rect: DOMRect) => {
    const flyer = document.createElement('div');
    flyer.className = 'flyer';
    flyer.style.left = `${rect.left}px`;
    flyer.style.top = `${rect.top}px`;
    flyer.style.width = `${rect.width}px`;
    flyer.style.height = `${rect.height}px`;

    const [x0, y0, x1, y1] = s.bbox;
    const bw = x1 - x0;
    const bh = y1 - y0;
    const ar = (bw * s.w) / (bh * s.h);
    const fit = document.createElement('div');
    fit.className = 'fit';
    if (ar >= BOX_AR) {
      const hPct = (BOX_AR / ar) * 100;
      fit.style.width = '100%';
      fit.style.height = `${hPct}%`;
      fit.style.left = '0%';
      fit.style.top = `${100 - hPct}%`;
    } else {
      const wPct = (ar / BOX_AR) * 100;
      fit.style.height = '100%';
      fit.style.width = `${wPct}%`;
      fit.style.left = `${(100 - wPct) / 2}%`;
      fit.style.top = '0%';
    }
    const img = document.createElement('img');
    img.src = proxyUrl(s.url, s.sheet ? 3504 : 1600);
    img.alt = s.model;
    img.referrerPolicy = 'no-referrer';
    img.style.width = `${(100 / bw).toFixed(4)}%`;
    img.style.height = `${(100 / bh).toFixed(4)}%`;
    img.style.left = `${((-x0 / bw) * 100).toFixed(4)}%`;
    img.style.top = `${((-y0 / bh) * 100).toFixed(4)}%`;
    fit.appendChild(img);
    flyer.appendChild(fit);
    return flyer;
  }, []);

  const triggerBagSquishAndNotify = useCallback(
    (origin?: { x: number; y: number }) => {
      onBagLanded(origin);
      if (bagBadgeRef.current) {
        bagBadgeRef.current.animate(
          [
            { transform: 'scale(0.6)' },
            { transform: 'scale(1.42)', offset: 0.52 },
            { transform: 'scale(1)' },
          ],
          { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' },
        );
      }
      if (bagKeyRef.current) {
        bagKeyRef.current.animate(
          [
            { transform: 'scale(1, 1)' },
            { transform: 'scale(1.3, 0.78)', offset: 0.3 },
            { transform: 'scale(0.88, 1.12)', offset: 0.65 },
            { transform: 'scale(1, 1)' },
          ],
          { duration: 540, easing: 'ease-out' },
        );
      }
    },
    [onBagLanded],
  );

  // Bezier add-to-bag flyer animation (for button click / B key)
  const handleAddToBag = useCallback(() => {
    stopAutoplay();
    const shoeWrap = shoeWrapRef.current;
    const bagKey = bagKeyRef.current;
    if (!shoeWrap || !bagKey || isReduced()) {
      const rect = bagKey?.getBoundingClientRect();
      triggerBagSquishAndNotify(
        rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined,
      );
      return;
    }

    const shoeRect = shoeWrap.getBoundingClientRect();
    const keyRect = bagKey.getBoundingClientRect();
    const flyer = createFlyerElement(shoe, shoeRect);
    document.body.appendChild(flyer);

    const startX = shoeRect.left;
    const startY = shoeRect.top;
    const endX = keyRect.left + keyRect.width / 2 - shoeRect.width / 2;
    const endY = keyRect.top + keyRect.height / 2 - shoeRect.height / 2;
    const dx = endX - startX;
    const ctrlX = startX + dx * 0.6;
    const ctrlY = Math.min(startY, endY) - 160;

    const frames: Keyframe[] = [];
    for (let s = 0; s <= 16; s++) {
      const t = s / 16;
      const mt = 1 - t;
      const bx = mt * mt * startX + 2 * mt * t * ctrlX + t * t * endX;
      const by = mt * mt * startY + 2 * mt * t * ctrlY + t * t * endY;
      const sc = 1 - 0.9 * t;
      const rot = -18 * t;
      const op = t > 0.92 ? Math.max(0, 1 - (t - 0.92) / 0.08) : 1;
      frames.push({
        transform: `translate3d(${(bx - startX).toFixed(2)}px, ${(by - startY).toFixed(2)}px, 0) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        opacity: op,
      });
    }

    const anim = flyer.animate(frames, {
      duration: 950,
      easing: 'cubic-bezier(.45,0,.35,1)',
      fill: 'forwards',
    });

    anim.finished
      .then(() => {
        flyer.remove();
        triggerBagSquishAndNotify({
          x: keyRect.left + keyRect.width / 2,
          y: keyRect.top + keyRect.height / 2,
        });
      })
      .catch(() => {
        flyer.remove();
      });
  }, [shoe, createFlyerElement, triggerBagSquishAndNotify, stopAutoplay]);

  // Interactive Sneaker Click (to switch) & 3D Drag-and-Drop (to Add to Cart)
  const handleShoePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    stopAutoplay();
    const ds = dragStateRef.current;
    ds.active = true;
    ds.dragging = false;
    ds.pointerId = e.pointerId;
    ds.startX = e.clientX;
    ds.startY = e.clientY;
    ds.lastX = e.clientX;
    ds.vx = 0;
    ds.shiftKey = e.shiftKey;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleShoePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    if (!ds.active || ds.pointerId !== e.pointerId) return;

    const dxFromStart = e.clientX - ds.startX;
    const dyFromStart = e.clientY - ds.startY;
    const dist = Math.hypot(dxFromStart, dyFromStart);

    if (!ds.dragging && dist > 10) {
      ds.dragging = true;
      setIsDraggingShoe(true);

      const shoeWrap = shoeWrapRef.current;
      if (shoeWrap) {
        const rect = shoeWrap.getBoundingClientRect();
        const flyer = createFlyerElement(shoe, rect);
        flyer.style.perspective = '1100px';
        flyer.style.filter = 'drop-shadow(0 28px 34px color-mix(in srgb, var(--sh) 36%, transparent))';
        document.body.appendChild(flyer);
        ds.flyer = flyer;
      }
    }

    if (ds.dragging && ds.flyer && shoeWrapRef.current) {
      const rect = shoeWrapRef.current.getBoundingClientRect();
      ds.vx = e.clientX - ds.lastX;
      ds.lastX = e.clientX;

      const tx = e.clientX - (rect.left + rect.width / 2);
      const ty = e.clientY - (rect.top + rect.height / 2);
      const tiltZ = Math.max(-24, Math.min(24, ds.vx * 1.15));
      const tiltY = Math.max(-32, Math.min(32, ds.vx * 1.6));

      ds.flyer.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(0.68) rotateZ(${tiltZ.toFixed(1)}deg) rotateY(${tiltY.toFixed(1)}deg)`;

      // Check distance to bag drop zone
      if (bagDropZoneRef.current) {
        const bRect = bagDropZoneRef.current.getBoundingClientRect();
        const bx = bRect.left + bRect.width / 2;
        const by = bRect.top + bRect.height / 2;
        const near = Math.hypot(e.clientX - bx, e.clientY - by) < 165;
        setIsNearBagDrop(near);
      }
    }
  };

  const finishShoePointer = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const ds = dragStateRef.current;
    if (!ds.active || ds.pointerId !== e.pointerId) return;
    ds.active = false;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    if (!ds.dragging) {
      // It was a clean click/tap -> change sneaker to next (or prev with Shift)
      if (!cancelled) {
        const dir = ds.shiftKey ? -1 : 1;
        const next = (currentIdx + dir + SHOES.length) % SHOES.length;
        onSelectShoe(next, dir);
      }
      return;
    }

    // End drag
    const flyer = ds.flyer;
    ds.flyer = null;
    ds.dragging = false;
    setIsDraggingShoe(false);
    setIsNearBagDrop(false);

    if (!flyer) return;

    const bagKey = bagKeyRef.current;
    const bagZone = bagDropZoneRef.current;
    const shoeWrap = shoeWrapRef.current;

    let droppedInBag = false;
    if (!cancelled && bagZone) {
      const bRect = bagZone.getBoundingClientRect();
      const bx = bRect.left + bRect.width / 2;
      const by = bRect.top + bRect.height / 2;
      droppedInBag = Math.hypot(e.clientX - bx, e.clientY - by) < 165;
    }

    if (droppedInBag && bagKey && shoeWrap) {
      const sRect = shoeWrap.getBoundingClientRect();
      const kRect = bagKey.getBoundingClientRect();
      const curTransform = flyer.style.transform || 'translate3d(0,0,0) scale(0.68)';
      const endTx = kRect.left + kRect.width / 2 - (sRect.left + sRect.width / 2);
      const endTy = kRect.top + kRect.height / 2 - (sRect.top + sRect.height / 2);

      const anim = flyer.animate(
        [
          { transform: curTransform, opacity: 1 },
          {
            transform: `translate3d(${endTx.toFixed(1)}px, ${endTy.toFixed(1)}px, 0) scale(0.08) rotateZ(-28deg) rotateY(180deg)`,
            opacity: 0,
          },
        ],
        { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' },
      );
      anim.finished
        .then(() => {
          flyer.remove();
          triggerBagSquishAndNotify({
            x: kRect.left + kRect.width / 2,
            y: kRect.top + kRect.height / 2,
          });
        })
        .catch(() => flyer.remove());
    } else {
      // Snap back smoothly to hero pedestal
      const curTransform = flyer.style.transform || 'translate3d(0,0,0) scale(0.68)';
      const anim = flyer.animate(
        [
          { transform: curTransform, opacity: 1 },
          { transform: 'translate3d(0px, 0px, 0) scale(1) rotateZ(0deg) rotateY(0deg)', opacity: 1 },
        ],
        { duration: 440, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' },
      );
      anim.finished.then(() => flyer.remove()).catch(() => flyer.remove());
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopAutoplay();
        const next = Math.max(0, currentIdx - 1);
        if (next !== currentIdx) onSelectShoe(next, -1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopAutoplay();
        const next = Math.min(SHOES.length - 1, currentIdx + 1);
        if (next !== currentIdx) onSelectShoe(next, 1);
      } else if (e.key === 'b' || e.key === 'B') {
        handleAddToBag();
      } else if (e.key === 'x' || e.key === 'X') {
        stopAutoplay();
        onOpenSizeGuide();
      } else if (e.key === 'y' || e.key === 'Y') {
        stopAutoplay();
        onToggleWishlist();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentIdx, onSelectShoe, handleAddToBag, onOpenSizeGuide, onToggleWishlist, stopAutoplay]);

  const prevShoe: ShoeModel | null = prevShoeIdx !== null ? SHOES[prevShoeIdx] : null;
  const words = displayedModel.split(' ');
  let letterIdx = 0;

  return (
    <section
      ref={stageRef}
      className="stage-hero"
      aria-label="Aero Drift Sneaker Showcase"
    >
      {/* Three.js 3D Sculpted Aerodynamic Ring & Foam Particles */}
      <ThreeHeroBackdrop
        theme={shoe.theme}
        shoeIndex={currentIdx}
        mouseRef={mouseSmoothedRef}
      />

      {/* 1. Account block */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="acct-block tl px flex items-start z-[5]"
        style={{ '--x': 55, '--y': 24, gap: 'calc(16 * var(--u))' } as React.CSSProperties}
        data-d="8"
      >
        <div
          className="hex"
          style={{ width: 'calc(70 * var(--u))', height: 'calc(78 * var(--u))' }}
        >
          <svg className="hx" viewBox="0 0 100 112" aria-hidden="true">
            <use href="#hexS" />
          </svg>
          <div style={{ width: '62%', transform: 'translateY(calc(2 * var(--u)))' }}>
            <FitShoeImage shoe={shoe} width={shoe.sheet ? 1600 : 420} />
          </div>
        </div>
        <div style={{ marginTop: 'calc(14 * var(--u))' }}>
          <div
            style={{
              fontSize: 'calc(16.5 * var(--u))',
              fontWeight: 600,
              lineHeight: 1.1,
              letterSpacing: '-0.01em',
              color: 'var(--ink)',
            }}
          >
            Member points
          </div>
          <div
            className="font-mono-tech"
            style={{
              fontSize: 'calc(23 * var(--u))',
              fontWeight: 800,
              lineHeight: 1.1,
              color: 'var(--ink)',
              marginTop: 'calc(2 * var(--u))',
            }}
          >
            2,230
          </div>
        </div>
        <div
          style={{
            marginLeft: 'calc(16 * var(--u))',
            marginTop: 'calc(16 * var(--u))',
            background: 'var(--esp)',
            color: 'var(--gold)',
            fontSize: 'calc(14.5 * var(--u))',
            fontWeight: 800,
            letterSpacing: '0.02em',
            lineHeight: 1,
            padding: 'calc(5 * var(--u)) calc(13 * var(--u))',
            borderRadius: 'calc(9 * var(--u))',
            boxShadow: '0 calc(2.5 * var(--u)) 0 color-mix(in srgb, var(--tip) 60%, transparent)',
          }}
        >
          GOLD
        </div>
      </motion.div>

      {/* 2. Product panel */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="prod-block tr px flex flex-col items-end z-[5]"
        style={{ '--x': 1388, '--y': 26 } as React.CSSProperties}
        data-d="8"
      >
        <div
          className="font-display"
          style={{
            fontSize: 'calc(38 * var(--u))',
            fontWeight: 900,
            letterSpacing: '-0.005em',
            lineHeight: 1,
            color: 'var(--pale)',
          }}
        >
          SNEAKERS
        </div>

        <div
          className="prod-list-mobile flex flex-col"
          style={{ marginTop: 'calc(26 * var(--u))', width: 'calc(240 * var(--u))', gap: 0 }}
        >
          <div
            className="prod-head-mobile flex items-center"
            style={{ gap: 'calc(14 * var(--u))' }}
          >
            <div
              className="hex"
              style={{ width: 'calc(64 * var(--u))', height: 'calc(71 * var(--u))' }}
            >
              <svg className="hx" viewBox="0 0 100 112" aria-hidden="true">
                <use href="#hexS" />
              </svg>
              <span
                className="mask font-mono-tech"
                style={{ fontSize: 'calc(19 * var(--u))', fontWeight: 800, lineHeight: 1 }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={shoe.num}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {shoe.num}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>

            <div className="flex flex-col min-w-0">
              <span
                className="mask font-display whitespace-nowrap"
                style={{
                  fontSize: 'calc(25 * var(--u))',
                  fontWeight: 700,
                  letterSpacing: '-0.01em',
                  lineHeight: 1.08,
                  color: 'var(--ink)',
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={shoe.model}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {shoe.model}
                  </motion.span>
                </AnimatePresence>
              </span>

              <div
                className="flex items-center whitespace-nowrap uppercase"
                style={{
                  marginTop: 'calc(3 * var(--u))',
                  gap: 'calc(5 * var(--u))',
                  fontSize: 'calc(12 * var(--u))',
                  fontWeight: 600,
                  letterSpacing: '0.16em',
                  lineHeight: 1,
                  color: 'var(--sub)',
                }}
              >
                <span>RUNNING ·</span>
                <span className="mask">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={shoe.name}
                      initial={{ y: '100%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      exit={{ y: '-100%', opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {shoe.name.toUpperCase()}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </div>
            </div>
          </div>

          <div
            className="prod-row-mobile flex items-center"
            style={{ marginLeft: 'calc(42 * var(--u))', gap: 'calc(14 * var(--u))' }}
          >
            <div
              className="hex"
              style={{ width: 'calc(58 * var(--u))', height: 'calc(64 * var(--u))' }}
            >
              <svg className="hx" viewBox="0 0 100 112" aria-hidden="true">
                <use href="#hexS" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: '42%', height: '42%' }}
                aria-hidden="true"
              >
                <path d="M17.5 19H7a4.5 4.5 0 0 1-.4-8.98A5.5 5.5 0 0 1 17.2 8.7 4 4 0 0 1 17.5 19Z" />
              </svg>
            </div>
            <div>
              <div
                className="whitespace-nowrap"
                style={{ fontSize: 'calc(17.5 * var(--u))', fontWeight: 700, lineHeight: 1.1, color: 'var(--ink)' }}
              >
                Plushfoam sole
              </div>
              <div
                className="whitespace-nowrap uppercase"
                style={{ marginTop: 'calc(3 * var(--u))', fontSize: 'calc(12 * var(--u))', fontWeight: 600, letterSpacing: '0.16em', lineHeight: 1, color: 'var(--sub)' }}
              >
                CUSHION
              </div>
            </div>
          </div>

          <div
            className="prod-row-mobile flex items-center"
            style={{ marginLeft: 'calc(42 * var(--u))', gap: 'calc(14 * var(--u))' }}
          >
            <div
              className="hex"
              style={{ width: 'calc(58 * var(--u))', height: 'calc(64 * var(--u))' }}
            >
              <svg className="hx" viewBox="0 0 100 112" aria-hidden="true">
                <use href="#hexS" />
              </svg>
              <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: '42%', height: '42%' }} aria-hidden="true">
                <circle cx="7" cy="6" r="1.45" />
                <circle cx="12" cy="6" r="1.45" />
                <circle cx="17" cy="6" r="1.45" />
                <circle cx="9.5" cy="9" r="1.45" />
                <circle cx="14.5" cy="9" r="1.45" />
                <circle cx="7" cy="12" r="1.45" />
                <circle cx="12" cy="12" r="1.45" />
                <circle cx="17" cy="12" r="1.45" />
                <circle cx="9.5" cy="15" r="1.45" />
                <circle cx="14.5" cy="15" r="1.45" />
                <circle cx="7" cy="18" r="1.45" />
                <circle cx="12" cy="18" r="1.45" />
                <circle cx="17" cy="18" r="1.45" />
              </svg>
            </div>
            <div>
              <div
                className="whitespace-nowrap"
                style={{ fontSize: 'calc(17.5 * var(--u))', fontWeight: 700, lineHeight: 1.1, color: 'var(--ink)' }}
              >
                Breathable knit
              </div>
              <div
                className="whitespace-nowrap uppercase"
                style={{ marginTop: 'calc(3 * var(--u))', fontSize: 'calc(12 * var(--u))', fontWeight: 600, letterSpacing: '0.16em', lineHeight: 1, color: 'var(--sub)' }}
              >
                UPPER
              </div>
            </div>
          </div>

          <div
            className="prod-row-mobile flex items-center"
            style={{ marginLeft: 'calc(42 * var(--u))', gap: 'calc(14 * var(--u))' }}
          >
            <div
              className="hex"
              style={{ width: 'calc(58 * var(--u))', height: 'calc(64 * var(--u))' }}
            >
              <svg className="hx" viewBox="0 0 100 112" aria-hidden="true">
                <use href="#hexS" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: '42%', height: '42%' }}
                aria-hidden="true"
              >
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
            <div>
              <div
                className="whitespace-nowrap"
                style={{ fontSize: 'calc(17.5 * var(--u))', fontWeight: 700, lineHeight: 1.1, color: 'var(--ink)' }}
              >
                Recycled laces
              </div>
              <div
                className="whitespace-nowrap uppercase"
                style={{ marginTop: 'calc(3 * var(--u))', fontSize: 'calc(12 * var(--u))', fontWeight: 600, letterSpacing: '0.16em', lineHeight: 1, color: 'var(--sub)' }}
              >
                ECO
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 3, 4, 5. Hero display (Giant Name + Shadow + Enlarged Interactive Sneaker) */}
      <motion.div
        style={{ y: heroScrollY, opacity: heroScrollOpacity }}
        className="hero-layer-wrap"
      >
        <h1 className="giant-title c px" data-d="14" aria-label={displayedModel}>
          {words.map((word, wi) => (
            <React.Fragment key={`${giantKey}-${wi}`}>
              {wi > 0 && <span className="sp" />}
              <span className="w">
                {Array.from(word).map((ch, ci) => {
                  const k = letterIdx++;
                  return (
                    <motion.span
                      key={`${giantKey}-${wi}-${ci}`}
                      className="ch"
                      initial={{ y: '105%' }}
                      animate={{ y: '0%' }}
                      transition={{
                        duration: 0.85,
                        delay: 0.08 + k * 0.032,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {ch}
                    </motion.span>
                  );
                })}
              </span>
            </React.Fragment>
          ))}
        </h1>

        <div
          ref={shadowRef}
          className="shoe-shadow c transition-opacity duration-200"
          style={{ opacity: isDraggingShoe ? 0.2 : 1 }}
          aria-hidden="true"
        />

        {/* Interactive Click-to-Switch & Drag-to-Bag Hero Sneaker */}
        <div
          ref={shoeWrapRef}
          data-cursor={isDraggingShoe ? 'DROP' : 'NEXT / DRAG'}
          role="button"
          tabIndex={0}
          aria-label={`${shoe.model} (${shoe.name}). Click for next colourway, or drag onto Add to bag.`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              stopAutoplay();
              onSelectShoe((currentIdx + 1) % SHOES.length, 1);
            }
          }}
          onPointerDown={handleShoePointerDown}
          onPointerMove={handleShoePointerMove}
          onPointerUp={(e) => finishShoePointer(e, false)}
          onPointerCancel={(e) => finishShoePointer(e, true)}
          className="shoe-wrap c cursor-grab active:cursor-grabbing touch-pan-y select-none focus-visible:outline-none"
          style={{ pointerEvents: 'auto' }}
        >
          <div
            ref={shoeFloatRef}
            className="shoe-float transition-opacity duration-200"
            style={{ opacity: isDraggingShoe ? 0.18 : 1 }}
          >
            {prevShoe && (
              <motion.div
                key={`out-${prevShoe.num}-${currentIdx}`}
                initial={{ x: '0%', rotate: 0, opacity: 1 }}
                animate={{
                  x: `${-transitionDir * 34}%`,
                  rotate: -transitionDir * 7,
                  opacity: 0,
                }}
                transition={{ duration: 0.36, ease: [0.45, 0, 0.55, 1] }}
                className="absolute inset-0 pointer-events-none"
              >
                <FitShoeImage
                  shoe={prevShoe}
                  width={prevShoe.sheet ? 3504 : 1600}
                  boxAr={BOX_AR}
                />
              </motion.div>
            )}

            <motion.div
              key={`in-${shoe.num}`}
              initial={
                prevShoe
                  ? { x: `${transitionDir * 34}%`, rotate: transitionDir * 7, opacity: 0 }
                  : { y: '-14%', scale: 0.94, rotate: -4, opacity: 0 }
              }
              animate={{ x: '0%', y: '0%', scale: 1, rotate: 0, opacity: 1 }}
              transition={
                prevShoe
                  ? { duration: 0.82, delay: 0.32, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 1.2, delay: 0.22, ease: [0.33, 1, 0.68, 1] }
              }
              className="absolute inset-0 pointer-events-none"
            >
              <FitShoeImage
                shoe={shoe}
                width={shoe.sheet ? 3504 : 1600}
                boxAr={BOX_AR}
              />
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* 6. Colourway Selector */}
      <nav className="sel-wrap c px" data-d="5" aria-label="Colourway selector">
        <button
          type="button"
          onClick={() => {
            stopAutoplay();
            const next = Math.max(0, currentIdx - 1);
            if (next !== currentIdx) onSelectShoe(next, -1);
          }}
          aria-label="Previous colourway"
          className="grid place-items-center rounded-full bg-white text-[var(--keyInk)] shrink-0 transition-transform duration-300 hover:scale-110 active:scale-95 cursor-pointer"
          style={{
            width: 'calc(38 * var(--u))',
            height: 'calc(38 * var(--u))',
            boxShadow: '0 calc(4 * var(--u)) calc(14 * var(--u)) color-mix(in srgb, var(--sh) 16%, transparent)',
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ width: '42%', height: '42%' }}
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <div className="rail">
          <div ref={trackRef} className="track">
            <div ref={pillRef} className="pill" aria-hidden="true">
              <div
                className="grid place-items-center rounded-full bg-[var(--esp)]"
                style={{ width: 'calc(30 * var(--u))', height: 'calc(30 * var(--u))' }}
              >
                <div
                  className="rounded-full"
                  style={{
                    width: 'calc(12 * var(--u))',
                    height: 'calc(12 * var(--u))',
                    border: 'calc(3.4 * var(--u)) solid var(--gold)',
                  }}
                />
              </div>
              <span
                className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-bold leading-none text-[var(--ink)]"
                style={{ top: 'calc(100% + 7 * var(--u))', fontSize: 'calc(18 * var(--u))' }}
              >
                Select
              </span>
            </div>

            {SHOES.map((item, idx) => (
              <button
                key={item.num}
                type="button"
                data-cursor="PICK"
                aria-label={`${item.num} ${item.model} — ${item.name}`}
                aria-pressed={idx === currentIdx}
                onClick={() => {
                  stopAutoplay();
                  onSelectShoe(idx);
                }}
                className={`th cursor-pointer ${idx === currentIdx ? 'on' : ''}`}
              >
                <div className="disc">
                  <FitShoeImage shoe={item} width={item.sheet ? 1600 : 420} />
                </div>
                {item.isNew && <span className="dot" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopAutoplay();
            const next = Math.min(SHOES.length - 1, currentIdx + 1);
            if (next !== currentIdx) onSelectShoe(next, 1);
          }}
          aria-label="Next colourway"
          className="grid place-items-center rounded-full bg-white text-[var(--keyInk)] shrink-0 transition-transform duration-300 hover:scale-110 active:scale-95 cursor-pointer"
          style={{
            width: 'calc(38 * var(--u))',
            height: 'calc(38 * var(--u))',
            boxShadow: '0 calc(4 * var(--u)) calc(14 * var(--u)) color-mix(in srgb, var(--sh) 16%, transparent)',
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ width: '42%', height: '42%' }}
            aria-hidden="true"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </nav>

      {/* 7. Description */}
      <p
        className="desc-block bl px z-[5]"
        style={{
          '--x': 56,
          '--y': 750,
          fontSize: 'calc(16.5 * var(--u))',
          lineHeight: 1.36,
          fontWeight: 500,
          color: 'var(--ink)',
        } as React.CSSProperties}
        data-d="6"
      >
        Featherlight knit upper on a sculpted foam sole.
        <br />
        Built for long runs and everyday city miles.
      </p>

      {/* 8. Shipping */}
      <div
        className="ship-block bc px flex items-center z-[5]"
        style={{ '--x': 513, '--y': 836, gap: 'calc(12 * var(--u))', color: 'var(--ink)' } as React.CSSProperties}
        data-d="6"
        aria-label="Shipping progress"
      >
        <div
          className="relative shrink-0"
          style={{ width: 'calc(46 * var(--u))', height: 'calc(48 * var(--u))' }}
        >
          <div className="hex w-full h-full">
            <svg className="hx" viewBox="0 0 100 112" aria-hidden="true">
              <use href="#hexS" />
            </svg>
            <svg viewBox="0 0 40 40" style={{ width: '56%', height: '56%' }} aria-hidden="true">
              <polygon
                points="20,4 35,12 35,28 20,36 5,28 5,12"
                fill="var(--esp)"
                stroke="var(--gold)"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M5 12 L20 20 L35 12 M20 20 L20 36"
                fill="none"
                stroke="var(--gold)"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <svg
            viewBox="0 0 6 10"
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 z-[2]"
            style={{ right: 'calc(-4 * var(--u))', width: 'calc(6 * var(--u))', height: 'calc(10 * var(--u))' }}
            aria-hidden="true"
          >
            <polygon points="0,0 6,5 0,10" fill="#fff" />
          </svg>
        </div>

        <div
          className="ship-bar-box relative overflow-hidden bg-white shrink-0"
          style={{
            width: 'calc(228 * var(--u))',
            height: 'calc(38 * var(--u))',
            borderRadius: 'calc(19 * var(--u))',
            padding: 'calc(3 * var(--u))',
            boxShadow: '0 calc(4 * var(--u)) calc(12 * var(--u)) color-mix(in srgb, var(--sh) 14%, transparent)',
          }}
        >
          <div
            className="relative w-full h-full overflow-hidden"
            style={{ borderRadius: 'calc(16 * var(--u))' }}
          >
            <div
              className="relative h-full bg-[var(--esp)] overflow-hidden transition-[width] duration-1000 ease-[cubic-bezier(.22,1,.36,1)]"
              style={{
                width: subtotal >= 150 ? '100%' : '92.8%',
                borderRadius: 'calc(16 * var(--u))',
              }}
            >
              <div
                className="absolute top-0 right-0 bottom-0 bg-[var(--tip)]"
                style={{ width: 'calc(18 * var(--u))' }}
              />
            </div>
          </div>
          <div
            className="ship-bar-amt font-mono-tech absolute top-1/2 -translate-y-1/2 text-white font-extrabold leading-none whitespace-nowrap z-[2]"
            style={{ right: 'calc(44 * var(--u))', fontSize: 'calc(17 * var(--u))' }}
          >
            ${subtotal} / <span style={{ color: 'var(--tip)' }}>$150</span>
          </div>
        </div>

        <div
          className="flex items-center whitespace-nowrap font-semibold leading-none"
          style={{ gap: 'calc(8 * var(--u))', fontSize: 'calc(16 * var(--u))' }}
        >
          <svg
            viewBox="0 0 24 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ width: 'calc(24 * var(--u))', height: 'calc(20 * var(--u))' }}
            aria-hidden="true"
          >
            <rect x="1" y="3" width="14" height="11" rx="1.5" />
            <path d="M15 7h4l3 3v4h-7V7z" />
            <circle cx="5.5" cy="16.5" r="2" />
            <circle cx="18.5" cy="16.5" r="2" />
          </svg>
          <span>{subtotal >= 150 ? 'you ship free' : 'free shipping'}</span>
        </div>
      </div>

      {/* 9. Console Actions + 3D Drop Target */}
      <div className="acts-wrap contents">
        <button
          type="button"
          onClick={() => {
            stopAutoplay();
            onOpenSizeGuide();
          }}
          className="bl px z-[5] inline-flex items-center font-semibold leading-none whitespace-nowrap text-[var(--ink)] cursor-pointer group"
          style={{ '--x': 56, '--y': 832, gap: 'calc(11 * var(--u))', fontSize: 'calc(17 * var(--u))' } as React.CSSProperties}
          data-d="6"
        >
          <span
            className="grid place-items-center rounded-full bg-white text-[var(--keyInk)] font-extrabold shrink-0 transition-transform duration-300 group-hover:scale-110"
            style={{
              width: 'calc(36 * var(--u))',
              height: 'calc(36 * var(--u))',
              fontSize: 'calc(18 * var(--u))',
              boxShadow: '0 calc(3 * var(--u)) calc(10 * var(--u)) color-mix(in srgb, var(--sh) 14%, transparent)',
            }}
          >
            X
          </span>
          <span>Size guide</span>
        </button>

        <button
          type="button"
          aria-pressed={isWishlisted}
          onClick={() => {
            stopAutoplay();
            onToggleWishlist();
            if (wishKeyRef.current && !isReduced()) {
              wishKeyRef.current.animate(
                [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
                { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' },
              );
            }
          }}
          className="bc px z-[5] inline-flex items-center font-semibold leading-none whitespace-nowrap text-[var(--ink)] cursor-pointer group"
          style={{ '--x': 1022, '--y': 832, gap: 'calc(11 * var(--u))', fontSize: 'calc(17 * var(--u))' } as React.CSSProperties}
          data-d="6"
        >
          <span
            ref={wishKeyRef}
            className="grid place-items-center rounded-full bg-white text-[var(--keyInk)] font-extrabold shrink-0 transition-transform duration-300 group-hover:scale-110"
            style={{
              width: 'calc(36 * var(--u))',
              height: 'calc(36 * var(--u))',
              fontSize: 'calc(18 * var(--u))',
              boxShadow: '0 calc(3 * var(--u)) calc(10 * var(--u)) color-mix(in srgb, var(--sh) 14%, transparent)',
            }}
          >
            Y
          </span>
          <span>Wishlist</span>
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center transition-all duration-300"
            style={{
              width: 'calc(15 * var(--u))',
              height: 'calc(15 * var(--u))',
              color: 'var(--burnt)',
              opacity: isWishlisted ? 1 : 0,
              transform: isWishlisted ? 'scale(1)' : 'scale(0.5)',
            }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </span>
        </button>

        <div
          ref={bagDropZoneRef}
          className="br px z-[5] inline-flex items-center gap-3"
          style={{ '--x': 1388, '--y': 832 } as React.CSSProperties}
          data-d="6"
        >
          {bagCount > 0 && !isDraggingShoe && (
            <button
              type="button"
              onClick={onOpenBag}
              className="rounded-full bg-[var(--esp)] text-[var(--gold)] px-3 py-1.5 text-xs font-extrabold tracking-wide cursor-pointer hover:brightness-110 transition whitespace-nowrap"
            >
              Bag ({bagCount})
            </button>
          )}
          <motion.button
            type="button"
            data-cursor="ADD"
            onClick={handleAddToBag}
            animate={
              isDraggingShoe
                ? {
                    scale: isNearBagDrop ? 1.18 : 1.08,
                    boxShadow: isNearBagDrop
                      ? '0 0 0 8px color-mix(in srgb, var(--gold) 45%, transparent)'
                      : '0 0 0 4px color-mix(in srgb, var(--tip) 35%, transparent)',
                  }
                : { scale: 1, boxShadow: '0 0 0 0px transparent' }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="inline-flex items-center font-semibold leading-none whitespace-nowrap text-[var(--ink)] cursor-pointer group rounded-full px-2 py-1"
            style={{
              gap: 'calc(11 * var(--u))',
              fontSize: 'calc(17 * var(--u))',
              background: isDraggingShoe ? 'rgba(255,255,255,0.85)' : 'transparent',
              color: isDraggingShoe ? 'var(--keyInk)' : 'var(--ink)',
            }}
          >
            <span
              ref={bagKeyRef}
              className="relative grid place-items-center rounded-full bg-white text-[var(--keyInk)] font-extrabold shrink-0 transition-transform duration-300 group-hover:scale-110"
              style={{
                width: 'calc(36 * var(--u))',
                height: 'calc(36 * var(--u))',
                fontSize: 'calc(18 * var(--u))',
                boxShadow: '0 calc(3 * var(--u)) calc(10 * var(--u)) color-mix(in srgb, var(--sh) 14%, transparent)',
              }}
            >
              B
              <span
                ref={bagBadgeRef}
                className="font-mono-tech absolute grid place-items-center rounded-full bg-[var(--burnt)] text-white font-extrabold pointer-events-none transition-transform duration-300"
                style={{
                  top: 'calc(-6 * var(--u))',
                  right: 'calc(-6 * var(--u))',
                  minWidth: 'calc(18 * var(--u))',
                  height: 'calc(18 * var(--u))',
                  padding: '0 calc(4 * var(--u))',
                  fontSize: 'calc(11 * var(--u))',
                  transform: bagCount > 0 ? 'scale(1)' : 'scale(0)',
                }}
              >
                {bagCount}
              </span>
            </span>
            <span>
              {isNearBagDrop
                ? 'Release to Add!'
                : isDraggingShoe
                  ? 'Drop here · $140'
                  : 'Add to bag\u00a0\u00a0$140'}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Floating Drag Prompt */}
      <AnimatePresence>
        {isDraggingShoe && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-none fixed bottom-24 left-1/2 -translate-x-1/2 z-[45] inline-flex items-center gap-2 rounded-full bg-[var(--esp)] text-[var(--gold)] px-5 py-2 text-xs font-extrabold tracking-wider uppercase shadow-xl"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isNearBagDrop ? 'Release to Equip in Bag' : 'Drag Sneaker to B · Add to Bag'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll cue to Three.js Lab & below-fold sections */}
      <button
        type="button"
        onClick={onScrollToLab}
        className="scroll-cue-wrap bc z-[5] inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs font-extrabold tracking-wider uppercase text-[var(--keyInk)] shadow-md hover:bg-white transition cursor-pointer"
        style={{ '--x': 720, '--y': 884 } as React.CSSProperties}
      >
        <span>3D Lab &amp; Specs</span>
        <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
      </button>

      {/* Hidden measurer for giant word scaling */}
      <div
        ref={giantMeasureRef}
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] invisible font-display text-[100px] font-black tracking-[-0.05em] leading-none whitespace-nowrap flex items-center"
      />
    </section>
  );
}
