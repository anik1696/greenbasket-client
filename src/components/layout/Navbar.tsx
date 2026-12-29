'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Logo } from '@/components/shared/Logo';
import { ThemeToggle } from './ThemeToggle';
import { cn, getDashboardPath, getRoleLabel } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const { cart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const dashboardHref = getDashboardPath(user?.role);
  const cartHref = user ? '/dashboard/customer/cart' : '/login?redirect=/dashboard/customer/cart';

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    router.push('/');
  };

  const navLinkCls = (active: boolean) =>
    cn(
      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      active
        ? 'bg-[var(--accent-soft)] text-[var(--brand)]'
        : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
    );

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className={navLinkCls(pathname === '/')}>
            Home
          </Link>
          <Link href="/shop" className={navLinkCls(pathname.startsWith('/shop'))}>
            Shop
          </Link>
          {user && (
            <Link href={dashboardHref} className={navLinkCls(pathname.startsWith('/dashboard'))}>
              Dashboard
            </Link>
          )}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <Link
            href={cartHref}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:border-[var(--accent)] hover:bg-[var(--surface-muted)]"
            aria-label="Shopping cart"
          >
            <ShoppingCart className="h-4 w-4" />
            {cart.totalQuantity > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--offer)] px-1 text-[11px] font-bold text-white tabular-nums shadow-sm">
                {cart.totalQuantity}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            {loading ? (
              <div className="skeleton h-9 w-24 rounded-xl" />
            ) : !user ? (
              <>
                <Link href="/login" className="btn-secondary !py-2">
                  Login
                </Link>
                <Link href="/register" className="btn-primary !py-2">
                  Register
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-1 pl-1.5 pr-2.5 transition hover:border-[var(--accent)] cursor-pointer"
                >
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name}
                      className="h-7 w-7 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-bold text-[var(--brand)]">
                      {user.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[110px] truncate text-sm font-medium text-[var(--text)]">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                </button>

                {dropdownOpen && (
                  <div className="card-surface absolute right-0 mt-2 w-56 p-2 shadow-lg">
                    <div className="border-b border-[var(--border)] px-3 py-2">
                      <p className="truncate text-sm font-semibold text-[var(--text)]">{user.name}</p>
                      <p className="truncate text-xs text-[var(--text-muted)]">{user.email}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--brand)]">
                        {getRoleLabel(user.role)}
                      </span>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link
                        href={dashboardHref}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface-muted)]"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[var(--text-muted)]" />
                        Dashboard
                      </Link>
                      <Link
                        href={`${dashboardHref}/profile`}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--surface-muted)]"
                      >
                        <User className="h-4 w-4 text-[var(--text-muted)]" />
                        Profile
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            <Link href="/" className={navLinkCls(pathname === '/')}>
              Home
            </Link>
            <Link href="/shop" className={navLinkCls(pathname.startsWith('/shop'))}>
              Shop
            </Link>
            {user ? (
              <>
                <Link href={dashboardHref} className={navLinkCls(pathname.startsWith('/dashboard'))}>
                  Dashboard ({getRoleLabel(user.role)})
                </Link>
                <Link
                  href={`${dashboardHref}/profile`}
                  className={navLinkCls(pathname.endsWith('/profile'))}
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href="/login" className="btn-secondary">
                  Login
                </Link>
                <Link href="/register" className="btn-primary">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
