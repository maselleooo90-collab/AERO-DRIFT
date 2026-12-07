import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, ArrowUpRight } from 'lucide-react';
import { SHOES } from '@/src/data/shoes';
import { FitShoeImage } from './FitShoeImage';
import { SpotlightCard } from '@/src/components/aceternity/SpotlightCard';
import { Tabs, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';

interface ColourwayArchiveSectionProps {
  currentIdx: number;
  wishlist: Set<number>;
  onSelectShoe: (idx: number) => void;
  onToggleWishlistAt: (idx: number) => void;
}

export function ColourwayArchiveSection({
  currentIdx,
  wishlist,
  onSelectShoe,
  onToggleWishlistAt,
}: ColourwayArchiveSectionProps) {
  const [filter, setFilter] = useState<'all' | 'new' | 'dark'>('all');

  const filtered = SHOES.map((shoe, idx) => ({ shoe, idx })).filter(({ shoe }) => {
    if (filter === 'new') return shoe.isNew;
    if (filter === 'dark') return Boolean(shoe.isDark);
    return true;
  });

  return (
    <section className="py-24 px-6 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <Badge variant="outline" className="mb-3">
              12 EDITION LINEUP
            </Badge>
            <h2 className="font-display text-4xl md:text-5xl font-black tracking-tight text-[var(--ink)]">
              Every colourway shifts the world.
            </h2>
          </div>

          <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | 'new' | 'dark')}>
            <TabsList>
              <TabsTrigger value="all">All 12</TabsTrigger>
              <TabsTrigger value="new">New Drops</TabsTrigger>
              <TabsTrigger value="dark">Dark Editions</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map(({ shoe, idx }) => {
            const active = idx === currentIdx;
            const wished = wishlist.has(idx);
            return (
              <SpotlightCard
                key={shoe.num}
                className={`p-5 flex flex-col justify-between transition-all ${
                  active ? 'ring-2 ring-[var(--esp)]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs font-bold text-[var(--sub)]">
                    #{shoe.num} · {shoe.name.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {shoe.isNew && <Badge variant="accent">NEW</Badge>}
                    <button
                      type="button"
                      aria-label={`Toggle wishlist for ${shoe.model}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlistAt(idx);
                      }}
                      className="w-8 h-8 rounded-full bg-white/80 grid place-items-center text-[var(--keyInk)] hover:scale-110 transition cursor-pointer"
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={wished ? 'var(--burnt)' : 'none'}
                        stroke={wished ? 'var(--burnt)' : 'currentColor'}
                      />
                    </button>
                  </div>
                </div>

                <div
                  data-cursor="SELECT"
                  onClick={() => {
                    onSelectShoe(idx);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="my-5 cursor-pointer flex items-center justify-center rounded-2xl p-4 transition-transform duration-300 hover:scale-105"
                  style={{ background: shoe.theme.disc }}
                >
                  <div className="w-44">
                    <FitShoeImage shoe={shoe} width={shoe.sheet ? 1600 : 420} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-display text-lg font-extrabold text-[var(--ink)]">
                      {shoe.model}
                    </div>
                    <div className="font-mono-tech text-xs text-[var(--sub)]">
                      {shoe.weightGrams}g · $140
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant={active ? 'default' : 'secondary'}
                    onClick={() => {
                      onSelectShoe(idx);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <span>{active ? 'Active' : 'Equip'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Continuous Aceternity ticker marquee */}
        <div className="mt-14 overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--ink)_14%,transparent)] bg-[color-mix(in_srgb,var(--bgB)_55%,white_45%)] py-3.5">
          <div className="flex w-max animate-marquee gap-8 px-4">
            {[...SHOES, ...SHOES].map((item, k) => (
              <button
                key={`${item.num}-${k}`}
                type="button"
                onClick={() => onSelectShoe(SHOES.findIndex((s) => s.num === item.num))}
                className="inline-flex items-center gap-3 text-sm font-bold text-[var(--ink)] whitespace-nowrap hover:opacity-75 cursor-pointer"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                  style={{ backgroundColor: item.theme.bgA }}
                />
                <span className="font-mono-tech text-xs opacity-65">{item.num}</span>
                <span>{item.model}</span>
                <span className="text-xs uppercase tracking-widest opacity-55">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mx-auto max-w-6xl mt-20 pt-8 border-t border-[color-mix(in_srgb,var(--ink)_15%,transparent)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-[var(--sub)]"
      >
        <span>Aero Drift Running Division · 12 Colourway Archive</span>
        <span className="font-mono-tech">Plushfoam™ · 3D Engineered Knit · Recycled rPET</span>
      </motion.footer>
    </section>
  );
}
