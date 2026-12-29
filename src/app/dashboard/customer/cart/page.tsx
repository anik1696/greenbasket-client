'use client';

import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatBDT } from '@/lib/utils';
import { EmptyState } from '@/components/shared/EmptyState';

export default function MyCartPage() {
  const { cart, cartLoading, updateQuantity, removeItem } = useCart();

  if (cartLoading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-8 w-44" />
        <div className="skeleton h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">My Cart</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Review your groceries, adjust quantities, and proceed to checkout.
        </p>
      </div>

      {cart.items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your shopping cart is empty"
          description="Explore fresh produce, pantry essentials, and daily offers to fill your basket."
          actionLabel="Start Shopping"
          actionHref="/shop"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            {cart.items.map((item) => (
              <div
                key={item.productId}
                className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-20 w-24 shrink-0 rounded-xl object-cover bg-[var(--surface-muted)]"
                />

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[var(--brand)]">{item.storeName}</p>
                  <Link
                    href={`/product/${item.productId}`}
                    className="font-display text-base font-bold text-[var(--text)] hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[var(--text-muted)]">
                    {formatBDT(item.price)} / {item.unit}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                    <button
                      type="button"
                      disabled={item.qty <= 1}
                      onClick={() => updateQuantity(item.productId, item.qty - 1)}
                      className="rounded-l-xl p-2 hover:bg-[var(--surface-muted)] disabled:opacity-40 cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-9 text-center text-sm font-bold tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      disabled={item.qty >= item.stock}
                      onClick={() => updateQuantity(item.productId, item.qty + 1)}
                      className="rounded-r-xl p-2 hover:bg-[var(--surface-muted)] disabled:opacity-40 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="min-w-20 text-right font-display text-base font-bold text-[var(--text)] tabular-nums">
                    {formatBDT(item.lineTotal)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary */}
          <div className="card-surface h-fit space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[var(--text)]">Order Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Total Quantity</span>
                <span className="font-semibold tabular-nums">{cart.totalQuantity} items</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Subtotal</span>
                <span className="font-semibold tabular-nums">{formatBDT(cart.subtotal)}</span>
              </div>
              {cart.discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Product Discounts (applied)</span>
                  <span className="font-semibold tabular-nums">Saved {formatBDT(cart.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Delivery Charge</span>
                <span className="font-semibold tabular-nums">
                  {cart.deliveryCharge === 0 ? 'Free' : formatBDT(cart.deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-3 text-base font-extrabold">
                <span>Total</span>
                <span className="text-[var(--brand)] tabular-nums">
                  {formatBDT(cart.totalAmount)}
                </span>
              </div>
            </div>

            {cart.deliveryCharge > 0 && (
              <p className="rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--text-muted)]">
                Add {formatBDT(Math.max(0, (cart.freeDeliveryThreshold || 1500) - cart.subtotal))} more for free delivery.
              </p>
            )}

            <Link href="/dashboard/customer/checkout" className="btn-primary w-full !py-3">
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
