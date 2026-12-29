'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { extractErrorMessage, formatBDT } from '@/lib/utils';
import type { OrderRecord } from '@/types';

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get('session_id');
  const group = params.get('group');
  const method = params.get('method');
  const tranId = params.get('tran_id');
  const { refreshCart } = useCart();

  const [loading, setLoading] = useState(method !== 'cod');
  const [verified, setVerified] = useState(method === 'cod');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (method === 'cod') {
      refreshCart();
      setLoading(false);
      return;
    }

    let active = true;

    if (method === 'sslcommerz' && group) {
      api
        .get<{ verified: boolean; orders?: OrderRecord[] }>(
          `/api/payments/sslc/status/${encodeURIComponent(group)}`
        )
        .then(({ data }) => {
          if (!active) return;
          setVerified(Boolean(data.verified));
          setOrders(data.orders || []);
          if (data.verified) refreshCart();
        })
        .catch((err) => {
          if (active) setError(extractErrorMessage(err, 'Could not verify SSLCommerz payment.'));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    if (!sessionId) {
      setError('Missing payment session reference.');
      setLoading(false);
      return;
    }

    api
      .get<{ verified: boolean; orders?: OrderRecord[] }>(`/api/payments/verify/${sessionId}`)
      .then(({ data }) => {
        if (!active) return;
        setVerified(Boolean(data.verified));
        setOrders(data.orders || []);
        if (data.verified) refreshCart();
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Could not verify payment status.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId, group, method, refreshCart]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--bg)]">
        <Loader2 className="h-9 w-9 animate-spin text-[var(--brand)]" />
        <p className="text-sm text-[var(--text-muted)]">Verifying your payment...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-12">
      <div className="card-surface w-full max-w-lg p-8 text-center">
        {verified ? (
          <>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">
              {method === 'cod' ? 'Order Placed Successfully!' : 'Payment Confirmed!'}
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              {method === 'cod'
                ? `Your order (${group || 'COD'}) has been received. Pay in cash upon delivery.`
                : `Your ${method === 'sslcommerz' ? 'SSLCommerz' : 'online'} payment has been verified and your store manager is preparing your groceries.`}
            </p>
            {tranId && (
              <p className="mt-2 font-mono text-xs text-[var(--text-muted)]">
                Transaction ID: <span className="font-semibold text-[var(--text)]">{tranId}</span>
              </p>
            )}

            {orders.length > 0 && (
              <div className="mt-6 space-y-2 rounded-xl bg-[var(--surface-muted)] p-4 text-left text-sm">
                {orders.map((o) => (
                  <div key={o._id} className="flex items-center justify-between">
                    <span className="font-medium text-[var(--text)]">{o.orderNumber}</span>
                    <span className="font-bold text-[var(--brand)] tabular-nums">
                      {formatBDT(o.totalAmount)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/customer/orders" className="btn-primary">
                Track My Orders
              </Link>
              <Link href="/shop" className="btn-secondary">
                Continue Shopping
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
              <XCircle className="h-9 w-9" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[var(--text)]">
              Payment Not Confirmed
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              {error || 'We could not confirm this payment yet. Please check your orders or retry.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/dashboard/customer/checkout" className="btn-primary">
                Retry Checkout
              </Link>
              <Link href="/dashboard/customer/orders" className="btn-secondary">
                My Orders
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
