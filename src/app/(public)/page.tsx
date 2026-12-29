'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgePercent,
  Leaf,
  MapPin,
  PackageSearch,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Tag,
  Truck,
} from 'lucide-react';
import { api } from '@/lib/api';
import { effectivePrice, formatBDT } from '@/lib/utils';
import { HeroSlider } from '@/components/home/HeroSlider';
import { ProductCard } from '@/components/shop/ProductCard';
import { ProductCardSkeleton } from '@/components/shared/Skeletons';
import { EmptyState } from '@/components/shared/EmptyState';
import type { CategoryInfo, Product, StoreInfo } from '@/types';

const BENEFITS = [
  {
    icon: Leaf,
    title: 'Fresh and Quality Products',
    desc: 'Produce, meat, and dairy sourced every morning from verified local farms and markets.',
  },
  {
    icon: Tag,
    title: 'Affordable Prices',
    desc: 'Compare neighborhood stores and grab daily discounts on household essentials.',
  },
  {
    icon: Truck,
    title: 'Fast Home Delivery',
    desc: 'Reliable doorstep delivery with clear order tracking from packing to arrival.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payment System',
    desc: 'Pay safely online with encrypted checkout or choose convenient Cash on Delivery.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Pick your groceries',
    desc: 'Search across categories and partner stores or ask Grocery AI for meal ingredients.',
  },
  {
    step: '02',
    title: 'Confirm checkout',
    desc: 'Enter your delivery address and choose Cash on Delivery or online card payment.',
  },
  {
    step: '03',
    title: 'Packed & delivered',
    desc: 'Your assigned store prepares the basket fresh and updates delivery status step by step.',
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [offers, setOffers] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [featRes, offerRes, catRes, storeRes] = await Promise.all([
          api.get<{ products: Product[] }>('/api/products/featured?limit=8'),
          api.get<{ products: Product[] }>('/api/products/offers?limit=6'),
          api.get<{ categories: CategoryInfo[] }>('/api/categories'),
          api.get<{ stores: StoreInfo[] }>('/api/stores'),
        ]);
        if (!active) return;
        setFeatured(featRes.data.products || []);
        setOffers(offerRes.data.products || []);
        setCategories(catRes.data.categories || []);
        setStores(storeRes.data.stores || []);
      } catch {
        if (active) setLoadError('Could not load store products right now. Please refresh shortly.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-20 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <HeroSlider />

      {/* Featured Products */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
              Picked Daily
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
              Featured Products
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
          >
            View all products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : loadError ? (
          <EmptyState icon={PackageSearch} title="Catalog unavailable" description={loadError} />
        ) : featured.length === 0 ? (
          <EmptyState
            icon={ShoppingBasket}
            title="No products available yet"
            description="Partner stores are stocking fresh items. Please check back soon."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} variant="home" />
            ))}
          </div>
        )}
      </motion.section>

      {/* Special Offers */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)] p-6 sm:p-10"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--offer)]">
              <BadgePercent className="h-4 w-4" /> Limited Time Deals
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
              Special Offers
            </h2>
          </div>
          <Link href="/shop?hasDiscount=true" className="btn-primary">
            Shop Now
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : offers.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No active discount deals right now.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((item) => (
              <div
                key={item._id}
                className="card-surface flex h-full overflow-hidden transition hover:shadow-md"
              >
                <div className="relative h-full w-32 shrink-0 bg-[var(--surface)] sm:w-36">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-[var(--offer)] px-2 py-0.5 text-[11px] font-bold text-white">
                    -{item.discountPercent}%
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-medium text-[var(--text-muted)]">{item.storeName}</p>
                  <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-bold text-[var(--text)]">
                    {item.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-lg font-extrabold text-[var(--brand)] tabular-nums">
                      {formatBDT(effectivePrice(item.price, item.discountPrice))}
                    </span>
                    <span className="text-xs text-[var(--text-muted)] line-through tabular-nums">
                      {formatBDT(item.price)}
                    </span>
                  </div>
                  <div className="mt-auto pt-3">
                    <Link
                      href={`/product/${item._id}`}
                      className="btn-secondary !w-full !py-1.5 !text-xs"
                    >
                      Shop Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.section>

      {/* Why Choose GreenBasket */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
            Built for Everyday Living
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
            Why Choose GreenBasket?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card-surface flex h-full flex-col p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--brand)]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[var(--text)]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{desc}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Extra Section 1: Browse by Category */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
              Explore Aisles
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
          >
            All categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="card-surface group overflow-hidden transition hover:border-[var(--accent)] hover:shadow-md"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--surface-muted)]">
                {cat.imageUrl ? (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[var(--brand)]">
                    <ShoppingBasket className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="p-3.5">
                <p className="truncate font-display text-sm font-bold text-[var(--text)]">
                  {cat.name}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {cat.productCount} items
                </p>
              </div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* Extra Section 2: How GreenBasket Works */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
            Simple Process
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
            How GreenBasket Works
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((item) => (
            <div key={item.step} className="card-surface p-6">
              <span className="font-display text-3xl font-extrabold text-[var(--accent)]/70">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-lg font-bold text-[var(--text)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Extra Section 3: Partner Grocery Stores */}
      {stores.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
                Local Markets
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
                Partner Grocery Stores
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {stores.slice(0, 4).map((st) => (
              <Link
                key={st._id}
                href={`/shop?storeId=${st._id}`}
                className="card-surface flex flex-col overflow-hidden transition hover:border-[var(--accent)] hover:shadow-md sm:flex-row"
              >
                <div className="aspect-[16/10] w-full shrink-0 bg-[var(--surface-muted)] sm:aspect-auto sm:w-44">
                  {st.logoUrl ? (
                    <img
                      src={st.logoUrl}
                      alt={st.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[var(--brand)]">
                      <Store className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold text-[var(--text)]">{st.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--brand)]" />
                    {st.location}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--text-muted)]">
                    {st.description}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-3 text-xs font-semibold text-[var(--brand)]">
                    <span>{st.productCount ?? 0} listed products</span>
                    <span className="inline-flex items-center gap-1">
                      Visit Store <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
}
