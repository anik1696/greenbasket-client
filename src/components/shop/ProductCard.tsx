'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Store } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { effectivePrice, formatBDT } from '@/lib/utils';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  variant?: 'home' | 'shop';
}

export function ProductCard({ product, variant = 'home' }: ProductCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const finalPrice = effectivePrice(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/login?redirect=/product/${product._id}`);
      return;
    }
    await addToCart(product._id, 1);
  };

  const stockBadgeCls =
    product.availability === 'Out of Stock'
      ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
      : product.availability === 'Low Stock'
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.18 }}
      className="card-surface flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-muted)]">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          loading="lazy"
        />
        {product.discountPercent > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-[var(--offer)] px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            {product.discountPercent}% OFF
          </span>
        )}
        <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${stockBadgeCls}`}>
          {product.availability}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span className="truncate font-medium text-[var(--brand)]">{product.category}</span>
          <span className="shrink-0">{product.unit}</span>
        </div>

        <h3 className="mt-1.5 line-clamp-1 font-display text-base font-bold text-[var(--text)]">
          {product.name}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-[var(--text-muted)]">
          <Store className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{product.storeName}</span>
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-extrabold text-[var(--text)] tabular-nums">
              {formatBDT(finalPrice)}
            </span>
            {product.discountPercent > 0 && (
              <span className="text-xs text-[var(--text-muted)] line-through tabular-nums">
                {formatBDT(product.price)}
              </span>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            {variant === 'home' ? (
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="btn-primary w-full !py-2 !text-xs"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
            ) : (
              <Link
                href={`/product/${product._id}`}
                className="btn-primary w-full !py-2 !text-xs"
              >
                View Details
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
