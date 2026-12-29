'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { XCircle } from 'lucide-react';
import { api } from '@/lib/api';

function FailContent() {
  const params = useSearchParams();
  const group = params.get('group');

  useEffect(() => {
    if (group) {
      api.post('/api/payments/mark-status', { checkoutGroupId: group, status: 'Failed' }).catch(() => {});
    }
  }, [group]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <div className="card-surface w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text)]">Payment Failed</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Your online payment could not be completed. Your cart items are still saved so you can try
          again or choose Cash on Delivery.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/customer/checkout" className="btn-primary">
            Try Again
          </Link>
          <Link href="/dashboard/customer/cart" className="btn-secondary">
            Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={null}>
      <FailContent />
    </Suspense>
  );
}
