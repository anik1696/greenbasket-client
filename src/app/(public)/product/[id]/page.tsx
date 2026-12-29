'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Store,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { effectivePrice, formatBDT } from '@/lib/utils';
import { ProductCard } from '@/components/shop/ProductCard';
import { EmptyState } from '@/components/shared/EmptyState';
import type { Product, StoreInfo } from '@/types';

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Requirement: redirect logged-out users to Login, then return to this product page
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(`/product/${id}`)}`);
    }
  }, [authLoading, user, id, router]);

  useEffect(() => {
    if (!user || !id) return;
    let active = true;
    setLoading(true);
    api
      .get<{ product: Product; store: StoreInfo; relatedProducts: Product[] }>(
        `/api/products/${id}`
      )
      .then(({ data }) => {
        if (!active) return;
        setProduct(data.product);
        setStore(data.store);
        setRelated(data.relatedProducts || []);
      })
      .catch(() => {
        if (active) setError('Product could not be found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, id]);

  if (authLoading || !user || loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--brand)]" />
        <p className="text-sm text-[var(--text-muted)]">Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={Store}
          title="Product not found"
          description={error || 'This grocery item may have been removed.'}
          actionLabel="Back to Shop"
          actionHref="/shop"
        />
      </div>
    );
  }

  const finalPrice = effectivePrice(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;

  const handleAdd = async () => {
    setAdding(true);
    await addToCart(product._id, qty);
    setAdding(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--brand)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="card-surface grid gap-8 p-6 lg:grid-cols-2 lg:p-8">
        <div className="relative overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="aspect-[4/3] h-full w-full object-cover"
          />
          {product.discountPercent > 0 && (
            <span className="absolute left-4 top-4 rounded-full bg-[var(--offer)] px-3 py-1 text-xs font-bold text-white shadow-sm">
              {product.discountPercent}% OFF
            </span>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--brand)]">
              {product.category}
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                outOfStock
                  ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              }`}
            >
              {product.availability} ({product.stock} {product.unit})
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-extrabold text-[var(--text)] sm:text-3xl">
            {product.name}
          </h1>

          <p className="mt-1 text-sm text-[var(--text-muted)]">Unit: {product.unit}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-3xl font-extrabold text-[var(--brand)] tabular-nums">
              {formatBDT(finalPrice)}
            </span>
            {product.discountPercent > 0 && (
              <>
                <span className="text-lg text-[var(--text-muted)] line-through tabular-nums">
                  {formatBDT(product.price)}
                </span>
                <span className="text-xs font-semibold text-[var(--offer)]">
                  Save {formatBDT(product.price - finalPrice)}
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[var(--text-muted)]">
            {product.description || 'Fresh grocery item sourced daily from trusted local partners.'}
          </p>

          {/* Store Card */}
          <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <p className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text)]">
              <Store className="h-4 w-4 text-[var(--brand)]" />
              {store?.name || product.storeName}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <MapPin className="h-3.5 w-3.5" />
              {store?.location || 'Dhaka, Bangladesh'}
            </p>
          </div>

          {/* Qty & Add to Cart */}
          <div className="mt-auto pt-7">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-l-xl cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="p-2.5 text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-r-xl cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock || adding}
                onClick={handleAdd}
                className="btn-primary flex-1 !py-3"
              >
                {adding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingCart className="h-4 w-4" />
                )}
                {outOfStock ? 'Out of Stock' : `Add to Cart • ${formatBDT(finalPrice * qty)}`}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--brand)]" />
                Freshness checked before dispatch
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--brand)]" />
                Free delivery over ৳1,500
              </span>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-extrabold text-[var(--text)]">
            More from {product.category}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} variant="shop" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
