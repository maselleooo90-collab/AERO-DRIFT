import React from 'react';
import { motion } from 'motion/react';
import { Wind, Zap, ShieldCheck, Leaf, Gauge } from 'lucide-react';
import type { ShoeModel } from '@/src/data/shoes';
import { BentoGrid, BentoGridItem } from '@/src/components/aceternity/BentoGrid';
import { BackgroundBeams } from '@/src/components/aceternity/BackgroundBeams';
import { MovingBorderButton } from '@/src/components/aceternity/MovingBorderButton';
import { Badge } from '@/src/components/ui/badge';

export function TechBentoSection({
  shoe,
  onAddToBag,
}: {
  shoe: ShoeModel;
  onAddToBag: () => void;
}) {
  return (
    <section className="relative py-24 px-6 md:px-12 overflow-hidden">
      <BackgroundBeams />

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <Badge variant="default" className="mb-3">
              ARCHITECTURE · {shoe.model}
            </Badge>
            <h2 className="font-display text-4xl md:text-5xl font-black tracking-tight text-[var(--ink)]">
              Engineered for effortless city miles.
            </h2>
            <p className="mt-3 max-w-2xl text-base md:text-lg font-medium text-[var(--sub)]">
              {shoe.tagline}
            </p>
          </div>

          <MovingBorderButton onClick={onAddToBag}>
            <span>Add {shoe.model} · $140</span>
          </MovingBorderButton>
        </motion.div>

        <BentoGrid>
          <BentoGridItem
            className="md:col-span-3"
            eyebrow="01 · Midsole Stack"
            title="Nitrogen-Infused Plushfoam™"
            description="Dual-density rocker geometry absorbs heel strike while snapping forefoot cadence into forward propulsion."
            metric={`${shoe.energyReturn} Return`}
            icon={<Zap className="w-5 h-5" />}
          >
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-2xl bg-white/75 p-3">
                <div className="font-mono-tech text-xs text-[var(--sub)]">WEIGHT</div>
                <div className="font-mono-tech text-xl font-bold text-[var(--ink)]">
                  {shoe.weightGrams}g
                </div>
              </div>
              <div className="rounded-2xl bg-white/75 p-3">
                <div className="font-mono-tech text-xs text-[var(--sub)]">HEEL DROP</div>
                <div className="font-mono-tech text-xl font-bold text-[var(--ink)]">
                  {shoe.dropMm}mm
                </div>
              </div>
              <div className="rounded-2xl bg-white/75 p-3">
                <div className="font-mono-tech text-xs text-[var(--sub)]">STACK</div>
                <div className="font-mono-tech text-xl font-bold text-[var(--ink)]">
                  36mm
                </div>
              </div>
            </div>
          </BentoGridItem>

          <BentoGridItem
            className="md:col-span-3"
            eyebrow="02 · Upper Matrix"
            title="13-Point Breathable Knit"
            description="Zonal tension yarn locks down the midfoot while opening micro-ventilation channels across the toebox."
            metric="360° Airflow"
            icon={<Wind className="w-5 h-5" />}
          >
            <div className="flex items-center gap-2 pt-2">
              {[88, 94, 76, 98, 84, 92, 80, 95].map((pct, i) => (
                <div key={i} className="flex-1 h-14 rounded-xl bg-white/65 p-1 flex items-end">
                  <motion.div
                    initial={{ height: '15%' }}
                    whileInView={{ height: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full rounded-lg bg-[var(--esp)]"
                  />
                </div>
              ))}
            </div>
          </BentoGridItem>

          <BentoGridItem
            className="md:col-span-2"
            eyebrow="03 · Propulsion"
            title="Carbon Torsion Spine"
            description="Forked carbon-weave shank stabilizes transitions without stiff board feel."
            metric="6.4 Nm/deg"
            icon={<Gauge className="w-5 h-5" />}
          />

          <BentoGridItem
            className="md:col-span-2"
            eyebrow="04 · Lockdown"
            title="Molded TPU Heel Cage"
            description="External sculptural heel counter cradles the Achilles through sharp corners."
            metric="Zero Slip"
            icon={<ShieldCheck className="w-5 h-5" />}
          />

          <BentoGridItem
            className="md:col-span-2"
            eyebrow="05 · Sustainability"
            title="100% Recycled rPET Laces"
            description="Braided flat-lock laces spun from post-consumer ocean-bound textiles."
            metric="0.42 kg CO₂"
            icon={<Leaf className="w-5 h-5" />}
          />
        </BentoGrid>
      </div>
    </section>
  );
}
