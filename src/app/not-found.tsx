import Link from 'next/link';
import { Home, ShoppingBag } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <div className="card-surface max-w-md w-full p-8 text-center">
        <p className="font-display text-6xl font-extrabold text-[var(--brand)]">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-[var(--text)]">Page not found</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            <Home className="h-4 w-4" />
            Go Home
          </Link>
          <Link href="/shop" className="btn-secondary">
            <ShoppingBag className="h-4 w-4" />
            Browse Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
