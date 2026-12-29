'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const SLIDES = [
  {
    eyebrow: 'Daily Harvest Delivery',
    title: 'Farm-fresh groceries straight to your kitchen.',
    description:
      'Shop crisp vegetables, seasonal fruits, and pantry staples from trusted Dhaka neighborhood markets with same-day delivery.',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=85',
    cta: 'Shop Now',
    href: '/shop',
  },
  {
    eyebrow: 'Weekly Market Savings',
    title: 'Honest prices and fresh discounts every day.',
    description:
      'Save up to 20% on rice, cooking oil, eggs, and farm produce across verified partner grocery stores.',
    image:
      'https://images.unsplash.com/photo-1506617420156-8e4536971650?auto=format&fit=crop&w=1600&q=85',
    cta: 'Shop Now',
    href: '/shop?hasDiscount=true',
  },
  {
    eyebrow: 'Smart Grocery Planning',
    title: 'Everything your family needs in one basket.',
    description:
      'Compare stores, track orders in real time, and ask our built-in Grocery AI helper for meal ingredients or substitutes.',
    image:
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1600&q=85',
    cta: 'Shop Now',
    href: '/shop',
  },
];

export function HeroSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[index];
  const goPrev = () => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#0e2a1a] text-white shadow-sm">
      <div className="relative min-h-[420px] sm:min-h-[480px] w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0.2, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={current.image}
              alt={current.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#091f13]/92 via-[#091f13]/72 to-[#091f13]/25" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 flex min-h-[420px] sm:min-h-[480px] max-w-2xl flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
          <motion.span
            key={`eye-${index}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="inline-flex w-fit items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-200 backdrop-blur-xs"
          >
            {current.eyebrow}
          </motion.span>

          <motion.h1
            key={`title-${index}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl"
          >
            {current.title}
          </motion.h1>

          <motion.p
            key={`desc-${index}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-4 max-w-lg text-sm leading-relaxed text-emerald-50/90 sm:text-base"
          >
            {current.description}
          </motion.p>

          <motion.div
            key={`cta-${index}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Link
              href={current.href}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-[#052e16] transition hover:bg-emerald-400"
            >
              {current.cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              Browse All Products
            </Link>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-xs transition hover:bg-black/50 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-xs transition hover:bg-black/50 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Dots */}
        <div className="absolute bottom-6 left-6 z-10 flex items-center gap-2 sm:left-12 lg:left-16">
          {SLIDES.map((s, i) => (
            <button
              key={s.eyebrow}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === index ? 'w-8 bg-emerald-400' : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
