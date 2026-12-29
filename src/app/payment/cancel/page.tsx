'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Ban } from 'lucide-react';
import { api } from '@/lib/api';

function CancelContent() {
  const params = useSearchParams();
  const group = params.get('group');

  useEffect(() => {
    if (group) {
      api.post('/api/payments/mark-status', { checkoutGroupId: group, status: 'Cancelled' }).catch(() => {});
    }
  }, [group]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <div className="card-surface w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
          <Ban className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          You cancelled the checkout session. No charge was made and your items remain in your cart.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/customer/cart" className="btn-primary">
            Return to Cart
          </Link>
          <Link href="/shop" className="btn-secondary">
            Keep Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={null}>
      <CancelContent />
    </Suspense>
  );
}
