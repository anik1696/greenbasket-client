'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Banknote, CreditCard, Loader2, ShieldCheck, ShoppingCart } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { extractErrorMessage, formatBDT } from '@/lib/utils';
import { EmptyState } from '@/components/shared/EmptyState';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'sslcommerz'>('cod');
  const [submitting, setSubmitting] = useState(false);

  if (cart.items.length === 0) {
    return (
      <div className="max-w-2xl space-y-6">
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">Checkout</h1>
        <EmptyState
          icon={ShoppingCart}
          title="No items ready for checkout"
          description="Add grocery products to your cart before proceeding to checkout."
          actionLabel="Browse Shop"
          actionHref="/shop"
        />
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      toast.error('Please fill in your name, contact number, and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === 'cod') {
        const { data } = await api.post<{ checkoutGroupId: string; message: string }>(
          '/api/orders',
          {
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            paymentMethod: 'cod',
          }
        );
        await refreshCart();
        toast.success(data.message);
        router.push(`/payment/success?method=cod&group=${data.checkoutGroupId}`);
      } else {
        const { data } = await api.post<{ url: string }>('/api/payments/sslc/init', {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
        });
        if (data.url) {
          window.location.href = data.url;
        } else {
          throw new Error('Could not start SSLCommerz payment session.');
        }
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Checkout failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">Checkout</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Enter your delivery details and choose your preferred payment method.
        </p>
      </div>

      <form onSubmit={handleCheckout} className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Delivery Information */}
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[var(--text)]">
              Delivery Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Customer Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full recipient name"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Contact Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="input-field"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Delivery Address</label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Block, Area, City"
                className="input-field"
                required
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[var(--text)]">Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" />
                <div>
                  <p className="text-sm font-bold text-[var(--text)]">Cash on Delivery</p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    Pay in cash when groceries arrive
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('sslcommerz')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition cursor-pointer ${
                  paymentMethod === 'sslcommerz'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" />
                <div>
                  <p className="text-sm font-bold text-[var(--text)]">SSLCommerz</p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    bKash, Nagad, Rocket & local cards
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="card-surface h-fit space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text)]">Order Summary</h2>
          <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1 text-sm">
            {cart.items.map((item) => (
              <div key={item.productId} className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--text)]">{item.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {item.qty} × {formatBDT(item.price)}
                  </p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums">
                  {formatBDT(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-[var(--border)] pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Subtotal</span>
              <span className="font-semibold tabular-nums">{formatBDT(cart.subtotal)}</span>
            </div>
            {cart.discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount (applied)</span>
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
              <span>Payable Total</span>
              <span className="text-[var(--brand)] tabular-nums">
                {formatBDT(cart.totalAmount)}
              </span>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : paymentMethod === 'cod' ? (
              `Place Order • ${formatBDT(cart.totalAmount)}`
            ) : (
              `Pay with SSLCommerz • ${formatBDT(cart.totalAmount)}`
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="h-4 w-4 text-[var(--brand)]" />
            Verified server-side order & payment tracking
          </p>
        </div>
      </form>
    </div>
  );
}
