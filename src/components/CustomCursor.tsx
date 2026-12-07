import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.45 });
  const dotX = useSpring(mouseX, { stiffness: 900, damping: 42, mass: 0.15 });
  const dotY = useSpring(mouseY, { stiffness: 900, damping: 42, mass: 0.15 });

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(fine.matches && !reduced.matches);
    update();
    fine.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      fine.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorHost = target?.closest('[data-cursor]') as HTMLElement | null;
      if (cursorHost) {
        setHoverLabel(cursorHost.dataset.cursor || 'SELECT');
      } else if (target?.closest('button, a, [role="button"], input')) {
        setHoverLabel('');
      } else {
        setHoverLabel(null);
      }
    };

    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || !visible) return null;

  const isExpanded = hoverLabel !== null;
  const hasText = Boolean(hoverLabel && hoverLabel.length > 0);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
    >
      {/* Outer spring ring */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: hasText ? 76 : isExpanded ? 46 : 30,
          height: hasText ? 76 : isExpanded ? 46 : 30,
          scale: isPressed ? 0.85 : 1,
          borderColor: isExpanded ? 'var(--tip)' : 'var(--ink)',
          backgroundColor: hasText
            ? 'color-mix(in srgb, var(--esp) 88%, transparent)'
            : isExpanded
              ? 'color-mix(in srgb, var(--gold) 18%, transparent)'
              : 'transparent',
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] flex items-center justify-center shadow-sm"
      >
        {hasText && (
          <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[var(--gold)] uppercase">
            {hoverLabel}
          </span>
        )}
      </motion.div>

      {/* Inner precision dot */}
      {!hasText && (
        <motion.div
          style={{ x: dotX, y: dotY }}
          animate={{ scale: isPressed ? 1.5 : 1 }}
          className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[var(--tip)] shadow-[0_0_8px_var(--tip)]"
        />
      )}
    </div>
  );
}
